import express from 'express';
import { protect, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

// Import Controllers
import { login, createAnyUser } from '../controllers/authController.js';
import { getDeptUsers, createDeptUser, updateDeptUser, deleteDeptUser } from '../controllers/userController.js';
import { getAllSchedules, getScheduleById, createSchedule, bulkCreateSchedule, updateSchedule, deleteSchedule } from '../controllers/scheduleController.js';
import {
    getNominationsStatus,
    approveNominations,
    uploadDocument,
    bulkNominate,
    getExpiringValidities, parseExcelNominations, uploadTempFile
} from '../controllers/nominationController.js';
import {
    getTrainingEmployees,
    bulkMarkAttendance,
    bulkMarkScores,
    requestCards,
    downloadTraineesExcel
} from '../controllers/trainingProcessController.js';
import { getCardRequests, auditEmployeeData ,bulkAuditEmployees} from '../controllers/securityController.js';
import { getSecurityFeedback, resubmitForCard } from '../controllers/nominatorCorrectionController.js';
import { downloadCOACard, getCardByCOA, downloadScheduleCardsZip } from '../controllers/cardController.js';
import { renewValidity, approveRenewal } from '../controllers/renewalController.js'; // Ensure this exists for Internal Trainers

const router = express.Router();

// ==========================================
// 🔓 PUBLIC ROUTES (No Auth Token Required)
// ==========================================
router.post('/auth/login', login);
router.post('/auth/create-bootstrap-user', createAnyUser); // TODO: Comment this out in production
router.get('/public/card/:coa', getCardByCOA);

// ==========================================
// 🔒 PROTECTED ROUTES (Requires Verification)
// ==========================================
// Apply Authentication Middleware globally for all routes below
router.use(protect);

// --- User Management (Department Head) ---
router.get('/users/dept', requireRole(['Department Head']), getDeptUsers);
router.post('/users/dept', requireRole(['Department Head']), createDeptUser);
router.put('/users/dept/:id', requireRole(['Department Head']), updateDeptUser);
router.delete('/users/dept/:id', requireRole(['Department Head']), deleteDeptUser);

// --- Schedule Management ---
router.get('/schedules', getAllSchedules); // Open to all logged-in roles
router.get('/schedules/:id', getScheduleById);
router.post('/schedules', requireRole(['Trainer']), createSchedule);
router.post('/schedules/bulk', requireRole(['Trainer']), bulkCreateSchedule);
router.put('/schedules/:id', requireRole(['Trainer']), updateSchedule);
router.delete('/schedules/:id', requireRole(['Trainer']), deleteSchedule);

// --- Nominations & Documents ---
router.get('/nominations/status', requireRole(['Nominator', 'Department Head']), getNominationsStatus);
router.post('/nominations/bulk', requireRole(['Nominator']), bulkNominate);
router.put('/nominations/approve', requireRole(['Department Head']), approveNominations);
router.post('/nominations/documents', requireRole(['Nominator']), uploadDocument);
router.get('/nominations/expiring', requireRole(['Internal Trainer', 'Nominator']), getExpiringValidities);
router.post(
    '/nominations/upload-excel',
    requireRole(['Nominator']),
    upload.single('excelFile'),   // field name for the Excel file
    parseExcelNominations
);
router.post(
    '/nominations/upload-temp',
    requireRole(['Nominator']),
    upload.fields([{ name: 'photo', maxCount: 1 }, { name: 'aadhar', maxCount: 1 }]),
    uploadTempFile
);


// --- Training Execution & Reporting ---
router.get('/training/employees', requireRole(['Trainer', 'Safety']), getTrainingEmployees);
router.put('/training/attendance', requireRole(['Trainer']), bulkMarkAttendance);
router.put('/training/scores', requireRole(['Safety']), bulkMarkScores);
router.get('/training/export-excel/:scheduleId', requireRole(['Trainer', 'Safety']), downloadTraineesExcel);

// --- ID Card Verification & Audits (Security / Dept Head) ---
router.get('/security/requests', requireRole(['Security']), getCardRequests);
router.put('/security/audit', requireRole(['Security']), auditEmployeeData);
router.post('/security/bulk-audit', bulkAuditEmployees);  // new bulk endpoint
router.put('/cards/request', requireRole(['Department Head']), requestCards);

// --- Card Delivery & Exports (Single / Archive) ---
router.get('/nominations/download-card/:employeeId', requireRole(['Nominator', 'Department Head']), downloadCOACard);
router.get('/nominations/download-zip/:scheduleId', requireRole(['Nominator']), downloadScheduleCardsZip);

// --- Feedback Correction Lifecycle ---
router.get('/corrections/feedback', requireRole(['Nominator']), getSecurityFeedback);
router.put('/corrections/resubmit', requireRole(['Nominator']), resubmitForCard);

// --- Renewal Lifecycle (Internal Trainer / Department Head) ---

router.post('/renewals/initiate', requireRole(['Internal Trainer']), renewValidity);
router.put('/renewals/approve', requireRole(['Department Head']), approveRenewal);

export default router;