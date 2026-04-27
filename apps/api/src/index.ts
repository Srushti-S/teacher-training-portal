import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth';
import { teacherRouter } from './routes/teachers';
import { batchRouter } from './routes/batches';
import { registrationRouter } from './routes/registrations';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/api/auth', authRouter);
app.use('/api/teachers', teacherRouter);
app.use('/api/batches', batchRouter);
app.use('/api/registrations', registrationRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✓ API running on http://localhost:${PORT}`);
});
