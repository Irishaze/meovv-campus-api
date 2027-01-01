import express from 'express';
import cors from 'cors';
import {router} from './routers/api.js';

const app = express();
app.use(cors({origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}));
app.use(express.json({limit:'16kb'}));
app.get('/health', (_req,res) => res.json({status:'ok'}));
app.use(router);
app.use((error,req,res,next) => res.status(error.status || 500).json({error:'Request failed.'}));
app.listen(process.env.PORT || 3001);
