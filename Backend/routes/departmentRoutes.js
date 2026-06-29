import express from 'express';
import {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment,
    createNominator,
    getNominators,
    approveNominations,
    getDepartmentNominations,
    sendToSecurity,
    createInternalTrainer,
    getInternalTrainers,
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// ========== SPECIFIC ROUTES (must come before /:id) ==========

// Nominator management
router.post('/nominators', protect, authorize('dept_head'), createNominator);
router.get('/nominators', protect, authorize('dept_head'), getNominators);

// Internal Trainer management
router.post('/internal-trainers', protect, authorize('dept_head'), createInternalTrainer);
router.get('/internal-trainers', protect, authorize('dept_head'), getInternalTrainers);

// Approve nominations (bulk)
router.put('/approve-nominations', protect, authorize('dept_head'), approveNominations);

// Send to security (second approval)
router.put('/send-to-security', protect, authorize('dept_head'), sendToSecurity);

// Get department nominations
router.get('/nominations', protect, authorize('dept_head'), getDepartmentNominations);

// ========== DEPARTMENT CRUD (with :id) ==========
router.post('/', protect, authorize('dept_head'), createDepartment);
router.get('/', protect, authorize('dept_head'), getDepartments);
router.get('/:id', protect, authorize('dept_head'), getDepartmentById);
router.put('/:id', protect, authorize('dept_head'), updateDepartment);
router.delete('/:id', protect, authorize('dept_head'), deleteDepartment);

export default router;