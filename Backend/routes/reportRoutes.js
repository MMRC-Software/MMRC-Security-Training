import express from 'express';
import {
    downloadAttendanceReport,
    downloadCardsZip,
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/attendance-excel', protect, authorize('dept_head', 'nominator'), downloadAttendanceReport);
router.get('/cards-zip', protect, authorize('dept_head', 'nominator'), downloadCardsZip);

export default router;