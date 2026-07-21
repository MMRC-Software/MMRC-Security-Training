import Employee from '../models/Employee.js';
import Schedule from '../models/Schedule.js';
import { sendResponse } from '../utils/responseHandler.js';

/**
 * @desc    Initiate a Validity Renewal for an Employee
 * @route   POST /api/renewals/initiate
 * @access  Private (Internal Trainer Only)
 */
export const renewValidity = async (req, res) => {
    try {
        const { employeeId, trainingType } = req.body;

        if (!['COA', 'PIC', 'Others'].includes(trainingType)) {
            return sendResponse(res, 400, false, [], ['Invalid training type requested for renewal.']);
        }

        // Fetch employee belonging to the same department as the Internal Trainer
        const employee = await Employee.findOne({
            _id: employeeId,
            department: req.user.department
        });

        if (!employee) {
            return sendResponse(res, 404, false, [], ['Employee profile not found or unauthorized department boundary.']);
        }

        // Enforce state machine logic: ensure the employee isn't already trapped in a pending execution phase
        const activeHistoryObj = employee.trainingHistory?.[employee.trainingHistory.length - 1];
        if (activeHistoryObj && ['Nominated', 'Approved', 'Card Requested', 'Correction Submitted'].includes(activeHistoryObj.status)) {
            return sendResponse(res, 400, false, [], [`Cannot renew validity while employee card lifecycle status is active: ${activeHistoryObj.status}`]);
        }

        // Push a fresh state descriptor onto the operational array history mapping a "Renewed" request
        employee.trainingHistory.push({
            status: 'Renewed', // Serves as the pending state waiting for Department Head Approval
            attendance: 'Present', // Implicitly present since the renewal is evaluated and verified directly
            passed: true,
            securityFeedback: `Renewal initiated by Internal Trainer (${req.user.email})`
        });

        await employee.save();
        return sendResponse(res, 200, true, { message: 'Renewal request dispatched successfully to the Department Head.', employee });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

/**
 * @desc    Approve Renewal Request & Formulate Validity Metrics
 * @route   PUT /api/renewals/approve
 * @access  Private (Department Head Only)
 */
export const approveRenewal = async (req, res) => {
    try {
        const { employeeId, validityMonths } = req.body;
        const numMonths = Number(validityMonths);

        if (!numMonths || numMonths <= 0) {
            return sendResponse(res, 400, false, [], ['Validity duration configuration must be a positive integer mapping months.']);
        }

        const employee = await Employee.findOne({
            _id: employeeId,
            department: req.user.department
        });

        if (!employee) {
            return sendResponse(res, 404, false, [], ['Trainee matching metrics not found or unauthorized access block.']);
        }

        // Pinpoint the active pending renewal record within the historical log
        const renewalHistoryIndex = employee.trainingHistory.findIndex(th => th.status === 'Renewed');
        if (renewalHistoryIndex === -1) {
            return sendResponse(res, 400, false, [], ['No active or pending renewal executions found for this employee profile.']);
        }

        // Inspect and match structural caps defined within the business logic parameters
        const targetedType = employee.validity?.[employee.validity.length - 1]?.trainingType || 'COA';

        if (targetedType === 'COA' && numMonths > 6) {
            return sendResponse(res, 400, false, [], ['Strict Cap Exception: COA renewal parameters cannot exceed 6 months.']);
        }
        if (targetedType === 'PIC' && numMonths > 24) {
            return sendResponse(res, 400, false, [], ['Strict Cap Exception: PIC renewal parameters cannot exceed 2 years (24 months).']);
        }

        // Shift staging array state explicitly to hand execution off straight to Security
        employee.trainingHistory[renewalHistoryIndex].status = 'Card Requested';
        employee.trainingHistory[renewalHistoryIndex].securityFeedback = `Renewal approved by Department Head. Configured for ${numMonths} months.`;

        // Update the master structural array tracking valid configurations safely matching past historical entries
        employee.validity.push({
            trainingType: targetedType,
            validityMonths: numMonths,
            // Precise date stamps and authorization signature metadata will be injected automatically
            // by the Security Controller when they click "Issue Card" based on this schema specification.
            trainingDate: null,
            validUpto: null,
            authorityName: null
        });

        await employee.save();
        return sendResponse(res, 200, true, { message: 'Renewal approved and routed directly to Security for card processing metrics.', employee });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};