import express from 'express';
import {
    getPendingCards,
    requestCorrection,
    issueCard,
} from '../controllers/securityController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/pending', protect, authorize('security'), getPendingCards);
router.put('/correction/:nominationId', protect, authorize('security'), requestCorrection);
router.post('/issue/:nominationId', protect, authorize('security'), issueCard);

export default router;