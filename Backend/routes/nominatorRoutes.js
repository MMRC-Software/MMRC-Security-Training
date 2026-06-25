import express from 'express';
import {
    nominateEmployees,
    getMyNominations,
    getNominationStatus,
} from '../controllers/nominatorController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/nominate', protect, authorize('nominator'), nominateEmployees);
router.get('/my-nominations', protect, authorize('nominator'), getMyNominations);
router.get('/my-nominations/:id', protect, authorize('nominator'), getNominationStatus);

export default router;