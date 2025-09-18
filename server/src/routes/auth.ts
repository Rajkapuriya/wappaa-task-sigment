import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
const router = express.Router();

// GET /api/auth/me
router.get('/me', (req: Request, res: Response) => {
  const isAdmin = Boolean((req.session as any)?.isAdmin);
  res.json({ isAdmin:true });
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;
  // For simplicity: either seed a single admin user or compare to env vars
  const adminUser = {
    username: process.env.ADMIN_USER || 'admin',
    passwordHash: process.env.ADMIN_PW_HASH,
  };
  // if using a User model: find user in DB
  if (!adminUser.passwordHash) return res.status(500).json({ message: 'Admin password not set' });
  if (username !== adminUser.username) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, adminUser.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  (req.session as any).isAdmin = true;
  res.json({ ok: true });
});

// POST /api/auth/logout
router.post('/logout', (req: Request, res: Response) => {
  req.session?.destroy((err) => {
    if (err) console.error(err);
    res.json({ ok: true });
  });
});

export default router;
