// controllers/securityController.js

import Employee from '../models/Employee.js';
import { sendResponse } from '../utils/responseHandler.js';

// Existing single audit (keep as is)
export const auditEmployeeData = async (req, res) => {
    try {
        const { employeeId, scheduleId, status, comment } = req.body;

        if (!['Card Issued', 'Rejected by Security'].includes(status)) {
            return sendResponse(res, 400, false, [], ['Invalid status for security audit']);
        }

        const employee = await Employee.findOne({
            _id: employeeId,
            "trainingHistory.scheduleId": scheduleId
        });

        if (!employee) return sendResponse(res, 404, false, [], ['Employee profile record not found']);

        const historyItem = employee.trainingHistory.find(th => th.scheduleId.toString() === scheduleId.toString());
        historyItem.status = status;
        historyItem.securityFeedback = comment || null;

        if (status === 'Card Issued' && employee.validity && employee.validity.length > 0) {
            const currentValidity = employee.validity[employee.validity.length - 1];
            if (currentValidity.validityMonths && !currentValidity.validUpto) {
                const issueDate = new Date();
                const expiryDate = new Date();
                expiryDate.setMonth(issueDate.getMonth() + currentValidity.validityMonths);
                currentValidity.trainingDate = issueDate;
                currentValidity.validUpto = expiryDate;
                currentValidity.authorityName = req.user.email;
            }
        }

        await employee.save();
        return sendResponse(res, 200, true, employee);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

// NEW: Bulk audit
export const bulkAuditEmployees = async (req, res) => {
    try {
        const { employeeIds, scheduleId, status, comment } = req.body;

        if (!employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
            return sendResponse(res, 400, false, [], ['Please provide an array of employee IDs']);
        }
        if (!['Card Issued', 'Rejected by Security'].includes(status)) {
            return sendResponse(res, 400, false, [], ['Invalid status for security audit']);
        }

        const results = [];
        const errors = [];

        // Process each employee sequentially (or use bulkWrite for performance)
        for (const employeeId of employeeIds) {
            try {
                const employee = await Employee.findOne({
                    _id: employeeId,
                    "trainingHistory.scheduleId": scheduleId
                });

                if (!employee) {
                    errors.push({ employeeId, error: 'Employee not found or not in this schedule' });
                    continue;
                }

                const historyItem = employee.trainingHistory.find(
                    th => th.scheduleId.toString() === scheduleId.toString()
                );
                historyItem.status = status;
                historyItem.securityFeedback = comment || null;

                if (status === 'Card Issued' && employee.validity && employee.validity.length > 0) {
                    const currentValidity = employee.validity[employee.validity.length - 1];
                    if (currentValidity.validityMonths && !currentValidity.validUpto) {
                        const issueDate = new Date();
                        const expiryDate = new Date();
                        expiryDate.setMonth(issueDate.getMonth() + currentValidity.validityMonths);
                        currentValidity.trainingDate = issueDate;
                        currentValidity.validUpto = expiryDate;
                        currentValidity.authorityName = req.user.email;
                    }
                }

                await employee.save();
                results.push({ employeeId, status: 'success' });
            } catch (err) {
                errors.push({ employeeId, error: err.message });
            }
        }

        if (results.length === 0) {
            return sendResponse(res, 400, false, [], ['No employees were processed successfully', errors]);
        }

        return sendResponse(res, 200, true, {
            processed: results.length,
            errors,
            results
        });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

// Keep existing getCardRequests
export const getCardRequests = async (req, res) => {
    try {
        const { scheduleId } = req.query;
        const employees = await Employee.find({
            "trainingHistory.scheduleId": scheduleId,
            "trainingHistory.status": { $in: ['Card Requested', 'Correction Submitted'] }
        }).populate('nominator', 'email department');

        return sendResponse(res, 200, true, employees);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};