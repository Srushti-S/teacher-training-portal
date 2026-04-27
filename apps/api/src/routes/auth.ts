import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { fetchTeacherFromDte, deriveTrainingType } from '../services/dte.service';
import { createOtp, verifyOtp } from '../services/otp.service';
import { dispatchOtp } from '../queues/otp.queue';
import { AuthRequest, ok, fail } from '../types';
import { requireAuth } from '../middleware/auth';
import { Group, TrainingType } from '@prisma/client';

export const authRouter = Router();

const lookupSchema = z.object({ dteId: z.string().min(1) });

const verifyOtpSchema = z.object({
  target: z.string(),
  type: z.enum(['EMAIL', 'PHONE']),
  code: z.string().length(6),
});

const registerSchema = z.object({
  dteId: z.string(),
  password: z.string().min(8),
  group: z.nativeEnum(Group),
});

authRouter.post('/lookup', async (req, res: Response) => {
  const { dteId } = lookupSchema.parse(req.body);

  const dteTeacher = await fetchTeacherFromDte(dteId);
  if (!dteTeacher) return res.status(404).json(fail('Teacher not found in DTE records'));

  const trainingType = deriveTrainingType(dteTeacher.serviceYears);
  if (!trainingType) {
    return res.status(400).json(fail('Not eligible: requires 12 or 24 years of service'));
  }

  const emailCode = await createOtp(dteTeacher.email, 'EMAIL');
  const phoneCode = await createOtp(dteTeacher.phone, 'PHONE');

  await dispatchOtp({ type: 'EMAIL', target: dteTeacher.email, code: emailCode, recipientName: dteTeacher.name });
  await dispatchOtp({ type: 'SMS', target: dteTeacher.phone, code: phoneCode, recipientName: dteTeacher.name });

  return res.json(ok({
    name: dteTeacher.name,
    email: dteTeacher.email,           
    phone: dteTeacher.phone,           
    emailMasked: dteTeacher.email.replace(/(.{2}).+(@.+)/, '$1***$2'),
    phoneMasked: dteTeacher.phone.replace(/(\d{2})\d{6}(\d{2})/, '$1******$2'),
    serviceYears: dteTeacher.serviceYears,
    trainingType,
    district: dteTeacher.district,
  }, 'OTPs sent to registered email and phone'));
});

authRouter.post('/verify-otp', async (req, res: Response) => {
  const { target, type, code } = verifyOtpSchema.parse(req.body);
  const valid = await verifyOtp(target, type, code);
  if (!valid) return res.status(400).json(fail('Invalid or expired OTP'));
  return res.json(ok({ verified: true }));
});

authRouter.post('/register', async (req, res: Response) => {
  const { dteId, password, group } = registerSchema.parse(req.body);

  const dteTeacher = await fetchTeacherFromDte(dteId);
  if (!dteTeacher) return res.status(404).json(fail('DTE record not found'));

  const existing = await prisma.teacher.findUnique({ where: { dteId } });
  if (existing) return res.status(409).json(fail('Teacher already registered'));

  const trainingType = deriveTrainingType(dteTeacher.serviceYears);
  if (!trainingType) return res.status(400).json(fail('Not eligible for training'));

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email: dteTeacher.email,
      phone: dteTeacher.phone,
      passwordHash,
      role: 'TEACHER',
      teacher: {
        create: {
          dteId,
          name: dteTeacher.name,
          district: dteTeacher.district,
          school: dteTeacher.school,
          joiningDate: dteTeacher.joiningDate,
          serviceYears: dteTeacher.serviceYears,
          group: group as Group,
          trainingType: trainingType === '12' ? TrainingType.YEARS_12 : TrainingType.YEARS_24,
          emailVerified: true,
          phoneVerified: true,
        },
      },
    },
    include: { teacher: true },
  });

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  });

  return res.status(201).json(ok({ token, teacher: user.teacher }));
});

authRouter.post('/login', async (req, res: Response) => {
  const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    return res.status(401).json(fail('Invalid credentials'));
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  });

  return res.json(ok({ token, role: user.role }));
});

authRouter.get('/me', requireAuth(), async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    include: { teacher: true, officer: true, trainer: true, coordinator: true },
  });
  if (!user) return res.status(404).json(fail('User not found'));
  const { passwordHash: _, ...safeUser } = user;
  return res.json(ok(safeUser));
});
