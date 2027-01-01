import express from 'express';
import cors from 'cors';
import pg from 'pg';

const pool = new pg.Pool({connectionString: process.env.DATABASE_URL});
const app = express();
app.use(cors({origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}));
app.use(express.json());
app.get('/users', async (_req,res) => {
  const {rows} = await pool.query('select * from public.users order by last_name, first_name, id');
  res.json(rows);
});
function validate(req,res,next) {
  const {first_name,last_name,email} = req.body || {};
  if (![first_name,last_name,email].every(v => typeof v === 'string' && v.trim()) || !email.includes('@')) {
    return res.status(400).json({error:'Provide first name, last name and email.'});
  }
  req.fields = [first_name.trim(),last_name.trim(),email.trim().toLowerCase()];
  next();
}
app.post('/users',validate, async (req,res) => {
  const {rows} = await pool.query('insert into public.users(first_name,last_name,email) values($1,$2,$3) returning *',req.fields);
  res.status(201).json(rows[0]);
});
app.put('/users/:id',validate, async (req,res) => {
  const {rows} = await pool.query('update public.users set first_name=$1,last_name=$2,email=$3 where id=$4 returning *',[...req.fields,req.params.id]);
  res.status(rows.length ? 200 : 404).json(rows[0] || {error:'User not found'});
});
app.delete('/users/:id',async (req,res) => {
  const result = await pool.query('delete from public.users where id=$1',[req.params.id]);
  res.sendStatus(result.rowCount ? 204 : 404);
});
app.use((error,req,res,next) => {
  const status = error.code === '23505' ? 409 : ['22P02','23514'].includes(error.code) ? 400 : 500;
  res.status(status).json({error:'Could not complete user request.'});
});
app.listen(process.env.PORT || 3001);
