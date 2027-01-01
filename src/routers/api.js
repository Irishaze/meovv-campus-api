import {Router} from 'express';
import {adminOnly, requireUser} from '../middleware/auth.js';
import {listUsers,listProfiles,saveUser,deleteUser,listPosts,createPost,deletePost} from '../controllers/directory.js';

export const router = Router();
router.use(requireUser);
router.get('/users',listUsers);
router.get('/users/profiles',listProfiles);
router.post('/users',saveUser);
router.put('/users/:id',saveUser);
router.delete('/users/:id',deleteUser);
router.get('/posts',listPosts);
router.post('/posts',createPost);
router.delete('/posts/:id',deletePost);
router.delete('/admin/posts/:id',adminOnly,deletePost);
