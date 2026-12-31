import express from 'express';
import cors from 'cors';
import {createClient} from '@supabase/supabase-js';

const app = express();
app.use(cors({origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}));
app.use(express.json({limit:'16kb'}));
app.get('/health', (_req,res) => res.json({status:'ok'}));

function clientFor(token) {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, {
    global: {headers:{Authorization:'Bearer ' + token}},
    auth:{persistSession:false,autoRefreshToken:false}
  });
}
async function requireUser(req,res,next) {
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({error:'Sign in required.'});
  const db = clientFor(token);
  const {data,error} = await db.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({error:'Invalid session.'});
  req.db = db;
  req.user = data.user;
  next();
}
app.use(requireUser);
const columns = 'id,first_name,last_name,major,profile_picture_url';
function respond(res,result,status=200) {
  if (result.error) {
    const code = result.error.code;
    const http = ({'23505':409,'23503':409,'42501':403,'22P02':400,'23514':400,PGRST116:404})[code] || 500;
    return res.status(http).json({error:'Database request could not be completed.'});
  }
  res.status(status).json(result.data);
}
async function listUsers(req,res) {
  return respond(res,await req.db.from('users').select(columns).order('last_name').order('id'));
}
async function listProfiles(req,res) {
  return respond(res,await req.db.from('users').select(columns + ',user_profiles(bio)').order('last_name').order('id'));
}
async function saveUser(req,res) {
  const {first_name,last_name,major=''} = req.body || {};
  if (![first_name,last_name].every(v => typeof v === 'string' && v.trim()) || typeof major !== 'string')
    return res.status(400).json({error:'First and last name are required.'});
  const fields = {first_name:first_name.trim(),last_name:last_name.trim(),major:major.trim()};
  const creating = req.method === 'POST';
  const query = creating
    ? req.db.from('users').insert({...fields,id:req.user.id,email:req.user.email})
    : req.db.from('users').update(fields).eq('id',req.params.id);
  return respond(res,await query.select(columns).single(),creating ? 201 : 200);
}
async function deleteUser(req,res) {
  return respond(res,await req.db.from('users').delete().eq('id',req.params.id).select('id').single());
}
async function listPosts(req,res) {
  return respond(res,await req.db.from('posts').select('id,body,created_at,users(id,first_name,last_name)').order('created_at',{ascending:false}));
}
async function createPost(req,res) {
  const body = req.body?.body;
  if (typeof body !== 'string' || !body.trim() || body.length>2000) return res.status(400).json({error:'Write 1–2000 characters.'});
  return respond(res,await req.db.from('posts').insert({author_id:req.user.id,body:body.trim()}).select().single(),201);
}
async function deletePost(req,res) {
  return respond(res,await req.db.from('posts').delete().eq('id',req.params.id).select('id').single());
}
function adminOnly(req,res,next) {
  if (req.user.app_metadata?.role !== 'admin') return res.status(403).json({error:'Admin access required.'});
  next();
}
app.get('/users',listUsers);
app.get('/users/profiles',listProfiles);
app.post('/users',saveUser);
app.put('/users/:id',saveUser);
app.delete('/users/:id',deleteUser);
app.get('/posts',listPosts);
app.post('/posts',createPost);
app.delete('/posts/:id',deletePost);
app.delete('/admin/posts/:id',adminOnly,deletePost);
app.use((error,req,res,next) => res.status(error.status || 500).json({error:'Request failed.'}));
app.listen(process.env.PORT || 3001);
