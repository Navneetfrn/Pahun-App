import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from './env.js';
import { db, type User } from './db.js';

export type Authed = { user: User };
/** The signed-in user on a request that passed requireUser. */
export const userOf = (req: object) => (req as Authed).user;

export function sign(u: User) {
  return jwt.sign({ sub: u.id, role: u.role }, env.jwtSecret, { expiresIn: '90d' });
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  const h = req.header('authorization') ?? '';
  try {
    const { sub } = jwt.verify(h.replace(/^Bearer /, ''), env.jwtSecret) as { sub: string };
    const u = db.users.get(sub);
    if (!u || u.deletedAt) return res.status(401).json({ error: 'Signed out' });
    (req as unknown as Authed).user = u;
    next();
  } catch {
    res.status(401).json({ error: 'Signed out' });
  }
}

/** Sends the OTP. Wire a real SMS provider (MSG91, Twilio Verify, Gupshup…) here. DLT registration is needed for SMS in India. */
export async function sendOtp(phone: string, code: string) {
  if (env.otpProvider === 'console') {
    console.log(`[otp] +91${phone}: ${code}`);
    return;
  }
  throw new Error(`OTP provider "${env.otpProvider}" is not wired up yet`);
}
