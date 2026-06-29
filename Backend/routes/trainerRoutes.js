import express from 'express';
import {
    createSchedule,
    getSchedules,
    getScheduleById,
    updateSchedule,
    deleteSchedule,
    bulkUploadSchedules,          // <-- import the new function
} from '../controllers/trainerController.js';
import { protect, authorize } from '../middleware/auth.js';
import uploadExcel from "../middleware/Uploads/uploadExcel.js";

const router = express.Router();

// Existing CRUD
router.post('/schedules', protect, authorize('trainer'), createSchedule);
router.get('/schedules', protect, authorize('trainer', 'nominator'), getSchedules);
router.get('/schedules/:id', protect, authorize('trainer'), getScheduleById);
router.put('/schedules/:id', protect, authorize('trainer'), updateSchedule);
router.delete('/schedules/:id', protect, authorize('trainer'), deleteSchedule);

// Bulk upload – expects a file field named "file"
router.post(
    '/schedules/bulk-upload',
    protect,
    authorize('trainer'),
    uploadExcel.single('file'),
    bulkUploadSchedules
);

export default router;