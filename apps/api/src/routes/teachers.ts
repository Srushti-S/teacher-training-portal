import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AuthRequest, ok, fail } from '../types';

export const teacherRouter = Router();

teacherRouter.get('/me', requireAuth('TEACHER'), async (req: AuthRequest, res: Response) => {
  const teacher = await prisma.teacher.findFirst({
    where: { userId: req.user!.userId },
    include: {
      registration: {
        include: { batch: { include: { trainer: true, center: true } } },
      },
    },
  });
  if (!teacher) return res.status(404).json(fail('Teacher profile not found'));
  return res.json(ok(teacher));
});

teacherRouter.get('/', requireAuth('DISTRICT_OFFICER'), async (req: AuthRequest, res: Response) => {
  const officer = await prisma.districtOfficer.findFirst({ where: { userId: req.user!.userId } });
  if (!officer) return res.status(403).json(fail('Officer profile not found'));

  const { trainingType, group, registered } = req.query;
  const teachers = await prisma.teacher.findMany({
    where: {
      district: officer.district,
      ...(trainingType ? { trainingType: trainingType as any } : {}),
      ...(group ? { group: group as any } : {}),
      ...(registered === 'true' ? { registration: { isNot: null } } : {}),
    },
    include: { registration: true },
    orderBy: { name: 'asc' },
  });
  return res.json(ok(teachers));
});
