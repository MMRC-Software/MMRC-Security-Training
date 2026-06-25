import express from 'express';
import {
    createSchedule,
    getSchedules,
    getScheduleById,
    updateSchedule,
    deleteSchedule,
} from '../controllers/trainerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/schedules', protect, authorize('trainer'), createSchedule);
router.get('/schedules', protect, authorize('trainer','nominator'), getSchedules);
router.get('/schedules/:id', protect, authorize('trainer'), getScheduleById);
router.put('/schedules/:id', protect, authorize('trainer'), updateSchedule);
router.delete('/schedules/:id', protect, authorize('trainer'), deleteSchedule);

export default router;