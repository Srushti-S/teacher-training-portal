import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AuthRequest, ok, fail } from '../types';

export const batchRouter = Router();

const createBatchSchema = z.object({
  name: z.string().min(1),
  district: z.string().min(1),
  group: z.enum(['SECONDARY', 'HIGHER_SECONDARY']),
  trainingType: z.enum(['YEARS_12', 'YEARS_24']),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  maxCapacity: z.number().int().min(1).max(200),
  trainerId: z.string().optional(),
  coordinatorId: z.string().optional(),
  centerId: z.string().optional(),
});

batchRouter.post('/', requireAuth('DISTRICT_OFFICER'), async (req: AuthRequest, res: Response) => {
  const data = createBatchSchema.parse(req.body);
  const batch = await prisma.batch.create({
    data: { ...data, startDate: new Date(data.startDate), endDate: new Date(data.endDate), createdById: req.user!.userId },
  });
  return res.status(201).json(ok(batch));
});

batchRouter.get('/', requireAuth(), async (req: AuthRequest, res: Response) => {
  const { role, userId } = req.user!;

  let where = {};
  if (role === 'DISTRICT_OFFICER') {
    const officer = await prisma.districtOfficer.findFirst({ where: { userId } });
    where = { district: officer?.district };
  } else if (role === 'TRAINER') {
    const trainer = await prisma.trainer.findFirst({ where: { userId } });
    where = { trainerId: trainer?.id };
  } else if (role === 'COORDINATOR') {
    const coordinator = await prisma.coordinator.findFirst({ where: { userId } });
    where = { coordinatorId: coordinator?.id };
  }

  const batches = await prisma.batch.findMany({
    where,
    include: { trainer: true, coordinator: true, center: true, _count: { select: { registrations: true } } },
    orderBy: { startDate: 'asc' },
  });
  return res.json(ok(batches));
});

batchRouter.patch('/:id/confirm', requireAuth('DISTRICT_OFFICER'), async (req, res: Response) => {
  const batch = await prisma.batch.update({
    where: { id: req.params.id },
    data: { status: 'CONFIRMED' },
    include: { registrations: { include: { teacher: { include: { user: true } } } } },
  });

  return res.json(ok(batch, 'Batch confirmed. Emails will be sent to participants.'));
});
