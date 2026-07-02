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
    getPassFailNominations,   // NEW
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// ========== SPECIFIC ROUTES ==========
router.post('/nominators', protect, authorize('dept_head'), createNominator);
router.get('/nominators', protect, authorize('dept_head'), getNominators);

router.post('/internal-trainers', protect, authorize('dept_head'), createInternalTrainer);
router.get('/internal-trainers', protect, authorize('dept_head'), getInternalTrainers);

router.put('/approve-nominations', protect, authorize('dept_head'), approveNominations);
router.put('/send-to-security', protect, authorize('dept_head'), sendToSecurity);
router.get('/nominations', protect, authorize('dept_head'), getDepartmentNominations);

// NEW: pass/fail view
router.get('/nominations/pass-fail', protect, authorize('dept_head'), getPassFailNominations);

// ========== DEPARTMENT CRUD ==========
router.post('/', protect, authorize('dept_head'), createDepartment);
router.get('/', protect, authorize('dept_head'), getDepartments);
router.get('/:id', protect, authorize('dept_head'), getDepartmentById);
router.put('/:id', protect, authorize('dept_head'), updateDepartment);
router.delete('/:id', protect, authorize('dept_head'), deleteDepartment);

export default router;