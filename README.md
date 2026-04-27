# Maharashtra Teacher Training Portal

## Tech Stack
- **Frontend**: Next.js 14 (App Router) · TypeScript · Tailwind CSS · React Query
- **Backend**: Node.js · Express · TypeScript · Zod · BullMQ
- **Database**: PostgreSQL · Prisma ORM · Redis

## Quick Start

```bash
./setup.sh
pnpm dev
```

## Project Structure

```
apps/
├── api/                        Backend (Express + TypeScript)
│   ├── prisma/
│   │   ├── schema.prisma       All DB models (User, Teacher, Batch, etc.)
│   │   └── seed.ts             Mock district officer + training center
│   └── src/
│       ├── index.ts            App entry point
│       ├── lib/prisma.ts       Prisma singleton
│       ├── middleware/
│       │   ├── auth.ts         JWT guard + RBAC (requireAuth)
│       │   └── errorHandler.ts Global error + Zod error handler
│       ├── queues/
│       │   └── otp.queue.ts    BullMQ worker for email/SMS OTP delivery
│       ├── routes/
│       │   ├── auth.ts         /lookup → /verify-otp → /register → /login
│       │   ├── teachers.ts     Teacher profile, officer list view
│       │   ├── batches.ts      Create, list, confirm batches
│       │   └── registrations.ts Teacher self-registration + receipt
│       ├── services/
│       │   ├── dte.service.ts  DTE server integration (mock toggle)
│       │   └── otp.service.ts  Generate + verify OTPs via DB
│       └── types/index.ts      Shared types + response helpers
└── web/                        Frontend (Next.js 14)
    └── src/
        ├── app/
        │   ├── (auth)/login/   Multi-step login flow
        │   └── (dashboard)/    Teacher / Officer / Trainer / Coordinator views
        ├── lib/
        │   ├── api.ts          Axios client with JWT interceptors
        │   └── utils.ts        cn(), maskEmail(), maskPhone()
        └── providers.tsx       React Query provider

## Roles
| Role | Access |
|------|--------|
| TEACHER | Register, view batch, attendance |
| DISTRICT_OFFICER | View registrations, create/confirm batches |
| TRAINER | View assigned batches, mark attendance |
| COORDINATOR | View assigned batches |

## Mock DTE IDs
| ID | Name | District | Service Years | Type |
|----|------|----------|---------------|------|
| DTE001 | Priya Sharma | Pune | 24 | YEARS_24 |
| DTE002 | Rajesh Patil | Nashik | 12 | YEARS_12 |
| DTE003 | Sunita Deshmukh | Mumbai | 24 | YEARS_24 |
