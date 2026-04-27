import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import nodemailer from 'nodemailer';

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const otpQueue = new Queue('otp-delivery', { connection });

interface OtpJobData {
  type: 'EMAIL' | 'SMS';
  target: string;
  code: string;
  recipientName: string;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT ?? '587'),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

export const otpWorker = new Worker<OtpJobData>(
  'otp-delivery',
  async (job: Job<OtpJobData>) => {
    const { type, target, code, recipientName } = job.data;

    // if (type === 'EMAIL') {
    //   await transporter.sendMail({
    //     from: process.env.EMAIL_FROM,
    //     to: target,
    //     subject: 'Your OTP – Maharashtra Teacher Training Portal',
    //     html: `
    //       <p>Dear ${recipientName},</p>
    //       <p>Your OTP for verification is: <strong style="font-size:24px">${code}</strong></p>
    //       <p>This OTP is valid for 5 minutes. Do not share it with anyone.</p>
    //       <p>— Maharashtra Teacher Training Portal</p>
    //     `,
    //   });
    //   console.log(`[OTP] Email sent to ${target}`);
    // } else {
    //   // SMS stub — integrate MSG91 or 2Factor here
    //   console.log(`[OTP] SMS to ${target}: Your OTP is ${code}`);
    // }

    if (type === 'EMAIL') {
      console.log(`[OTP] EMAIL to ${target}: Your OTP is ${code}`);
  
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: target,
        subject: 'Your OTP – Maharashtra Teacher Training Portal',
        html: `
          <p>Dear ${recipientName},</p>
          <p>Your OTP for verification is: <strong style="font-size:24px">${code}</strong></p>
          <p>This OTP is valid for 5 minutes. Do not share it with anyone.</p>
          <p>— Maharashtra Teacher Training Portal</p>
        `,
      });
    }
  } else {
    console.log(`[OTP] SMS to ${target}: Your OTP is ${code}`);
  } },
  { connection }
);

export async function dispatchOtp(data: OtpJobData) {
  await otpQueue.add('send-otp', data, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  });
}
