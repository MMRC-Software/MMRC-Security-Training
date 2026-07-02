import express from 'express';
import {
    requestRenewal,
    getPendingRenewalsForHead,
    approveRenewal,
    getApprovedRenewals,
    issueRenewedCard,
    getMyRenewalRequests,
    getEmployeesWithCOACards,   // new endpoint
} from '../controllers/internalTrainerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// ============================================
// Internal Trainer routes
// ============================================

// @desc    Request renewal for employees (only COA cards)
// @route   POST /api/internal-trainer/renewal-request
// @access  Internal Trainer
router.post('/renewal-request', protect, authorize('internal_trainer'), requestRenewal);

// @desc    Get all renewal requests made by this internal trainer
// @route   GET /api/internal-trainer/my-requests
// @access  Internal Trainer
router.get('/my-requests', protect, authorize('internal_trainer'), getMyRenewalRequests);

// @desc    Get employees in the trainer's department that have COA cards
// @route   GET /api/internal-trainer/employees-with-cards
// @access  Internal Trainer
router.get('/employees-with-cards', protect, authorize('internal_trainer'), getEmployeesWithCOACards);

// ============================================
// Department Head routes
// ============================================

// @desc    Get pending renewal requests for the head's department
// @route   GET /api/internal-trainer/pending-head
// @access  Department Head
router.get('/pending-head', protect, authorize('dept_head'), getPendingRenewalsForHead);

// @desc    Approve or reject a renewal request
// @route   PUT /api/internal-trainer/approve/:renewalId
// @access  Department Head
router.put('/approve/:renewalId', protect, authorize('dept_head'), approveRenewal);

// ============================================
// Security routes
// ============================================

// @desc    Get renewal requests approved by head (ready for issuance)
// @route   GET /api/internal-trainer/approved
// @access  Security
router.get('/approved', protect, authorize('security'), getApprovedRenewals);

// @desc    Issue the renewed card (updates card validity)
// @route   PUT /api/internal-trainer/issue-renewed-card/:renewalId
// @access  Security
router.put('/issue-renewed-card/:renewalId', protect, authorize('security'), issueRenewedCard);

export default router;