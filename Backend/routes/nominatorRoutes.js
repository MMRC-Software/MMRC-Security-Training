import express from 'express';
import {
    nominateEmployees,
    getMyNominations,
    getNominationStatus,
    bulkNominateEmployees,          // new import
} from '../controllers/nominatorController.js';
import { protect, authorize } from '../middleware/auth.js';
import uploadExcel from '../middleware/Uploads/uploadExcel.js';   // Excel middleware

const router = express.Router();

// Existing routes
router.post('/nominate', protect, authorize('nominator'), nominateEmployees);
router.get('/my-nominations', protect, authorize('nominator'), getMyNominations);
router.get('/my-nominations/:id', protect, authorize('nominator'), getNominationStatus);

// New bulk upload route – expects file field "file" and body field "scheduleId"
router.post(
    '/bulk-nominate',
    protect,
    authorize('nominator'),
    uploadExcel.single('file'),
    bulkNominateEmployees
);

export default router;