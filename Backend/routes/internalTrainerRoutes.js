import express from 'express';
import {
    requestRenewal,
    getPendingRenewals,
    verifyRenewal,
    issueRenewedCard,
    getMyRenewalRequests
} from '../controllers/internalTrainerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Internal Trainer routes
router.post('/renewal-request', protect, authorize('internal_trainer'), requestRenewal);
router.get('/pending-renewals', protect, authorize('safety'), getPendingRenewals);
router.put('/verify-renewal/:renewalId', protect, authorize('safety'), verifyRenewal);
router.put('/issue-renewed-card/:renewalId', protect, authorize('security'), issueRenewedCard);
router.get('/my-requests', protect, authorize('internal_trainer'), getMyRenewalRequests);

export default router;