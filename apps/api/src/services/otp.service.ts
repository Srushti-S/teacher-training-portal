import { prisma } from '../lib/prisma';

const OTP_EXPIRY_SECONDS = parseInt(process.env.OTP_EXPIRY_SECONDS ?? '300');
const OTP_LENGTH = parseInt(process.env.OTP_LENGTH ?? '6');

function generateCode(): string {
  return Math.floor(10 ** (OTP_LENGTH - 1) + Math.random() * 9 * 10 ** (OTP_LENGTH - 1))
    .toString()
    .slice(0, OTP_LENGTH);
}

export async function createOtp(target: string, type: 'EMAIL' | 'PHONE'): Promise<string> {
  const code = generateCode();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);

  await prisma.otp.updateMany({
    where: { target, type, used: false },
    data: { used: true },
  });

  await prisma.otp.create({ data: { target, code, type, expiresAt } });
  return code;
}

export async function verifyOtp(
  target: string,
  type: 'EMAIL' | 'PHONE',
  code: string
): Promise<boolean> {
  const otp = await prisma.otp.findFirst({
    where: { target, type, code, used: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) return false;

  await prisma.otp.update({ where: { id: otp.id }, data: { used: true } });
  return true;
}
