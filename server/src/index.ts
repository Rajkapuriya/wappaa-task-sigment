import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import dotenv from 'dotenv';
import articlesRouter from './routes/articles';
import authRouter from './routes/auth';
import { Request, Response, NextFunction } from 'express';
import { initDb } from './config/db';

dotenv.config();

const PORT = process.env.PORT || 4000;
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// sessions stored in MongoDB
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI || 'mongodb://mongo:27017/sigment_app',
    }),
  })
);

// routes
app.use('/api/articles', articlesRouter);
app.use('/api/auth', authRouter);

// error handler
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res
		.status(500)
		.json({ message: err instanceof Error ? err.message : 'Internal Server Error' });
});

(async function start() {
  await initDb(process.env.MONGO_URI || 'mongodb://mongo:27017/sigment_app');
  app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
})();
