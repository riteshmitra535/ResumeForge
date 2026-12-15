import { Router } from 'express';
import { getProfile, updateProfile, changePassword } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { updateProfileRules, changePasswordRules } from '../validators/userValidators.js';

const router = Router();

router.use(protect); // every route below requires a valid token

router.get('/profile', getProfile);
router.put('/profile', updateProfileRules, validate, updateProfile);
router.put('/password', changePasswordRules, validate, changePassword);

export default router;