import express from 'express';
import {
    createOrganization,
    getOrganizations,
    getOrganizationById,
    updateOrganization,
    deleteOrganization,
} from '../controllers/organizationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Only 'dept_head' or 'admin' (if you add) can manage organizations; we'll allow all roles that have access?
// I'll restrict to 'dept_head' for simplicity; but you can change.
//router.post('/', protect, authorize('dept_head'), createOrganization);
router.post('/', createOrganization);
//router.get('/', protect, authorize('dept_head', 'training', 'safety', 'security'), getOrganizations);
router.get('/', getOrganizations);
router.get('/:id', protect, authorize('dept_head', 'training', 'safety', 'security'), getOrganizationById);
router.put('/:id', protect, authorize('dept_head'), updateOrganization);
router.delete('/:id', protect, authorize('dept_head'), deleteOrganization);

export default router;