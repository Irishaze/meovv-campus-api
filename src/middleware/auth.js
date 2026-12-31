import {clientFor} from '../config/supabase.js';

export async function requireUser(req,res,next) {
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({error:'Sign in required.'});
  const db = clientFor(token);
  const {data,error} = await db.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({error:'Invalid session.'});
  req.db = db;
  req.user = data.user;
  next();
}

export function adminOnly(req,res,next) {
  if (req.user.app_metadata?.role !== 'admin') return res.status(403).json({error:'Admin access required.'});
  next();
}
