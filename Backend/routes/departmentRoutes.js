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
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Department CRUD
router.post('/', protect, authorize('dept_head'), createDepartment);
router.get('/', protect, authorize('dept_head'), getDepartments);

// Nominator management
router.post('/nominators', protect, authorize('dept_head'), createNominator);
router.get('/nominators', protect, authorize('dept_head'), getNominators);

// Approve nominations
router.put('/approve-nominations', protect, authorize('dept_head'), approveNominations);

// Get department nominations
router.get('/nominations', protect, authorize('dept_head'), getDepartmentNominations);

// Send to security
router.put('/send-to-security', protect, authorize('dept_head'), sendToSecurity);

// Department CRUD with :id (must be last)
router.get('/:id', protect, authorize('dept_head'), getDepartmentById);
router.put('/:id', protect, authorize('dept_head'), updateDepartment);
router.delete('/:id', protect, authorize('dept_head'), deleteDepartment);

export default router;