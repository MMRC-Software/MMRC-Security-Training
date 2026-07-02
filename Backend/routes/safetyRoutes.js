import express from 'express';
import {
    markAttendance,
    enterPICMarks,           // new
    uploadEmployeePhoto,
    getAllNominations,
} from '../controllers/safetyController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.put('/attendance/:nominationId', protect, authorize('safety'), markAttendance);
router.put('/marks/:nominationId', protect, authorize('safety'), enterPICMarks);   // new
router.post('/employees/:employeeId/photo', protect, authorize('safety'), upload.single('photo'), uploadEmployeePhoto);
router.get('/nominations', protect, authorize('safety'), getAllNominations);

export default router;