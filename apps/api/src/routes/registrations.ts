import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AuthRequest, ok, fail } from '../types';

export const registrationRouter = Router();

registrationRouter.post('/', requireAuth('TEACHER'), async (req: AuthRequest, res: Response) => {
  const teacher = await prisma.teacher.findFirst({ where: { userId: req.user!.userId } });
  if (!teacher) return res.status(404).json(fail('Teacher profile not found'));

  const existing = await prisma.registration.findUnique({ where: { teacherId: teacher.id } });
  if (existing) return res.status(409).json(fail('Already registered'));

  const batch = await prisma.batch.findFirst({
    where: {
      district: teacher.district,
      group: teacher.group,
      trainingType: teacher.trainingType,
      status: 'OPEN',
    },
    include: { _count: { select: { registrations: true } } },
  });

  const receiptNo = `RCP-${Date.now()}-${teacher.dteId}`;

  const registration = await prisma.registration.create({
    data: {
      teacherId: teacher.id,
      batchId: batch?.id,
      receiptNo,
      paymentStatus: 'PENDING', 
    },
  });

  return res.status(201).json(ok({ registration, batch }, 'Registration successful'));
});

registrationRouter.get('/receipt/:id', requireAuth('TEACHER'), async (req: AuthRequest, res: Response) => {
  const registration = await prisma.registration.findUnique({
    where: { id: req.params.id },
    include: { teacher: true, batch: { include: { trainer: true, center: true } } },
  });
  if (!registration) return res.status(404).json(fail('Registration not found'));
  return res.json(ok(registration));
});
