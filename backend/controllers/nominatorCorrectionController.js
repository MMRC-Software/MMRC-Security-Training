import Employee from '../models/Employee.js';
import { sendResponse } from '../utils/responseHandler.js';

export const getSecurityFeedback = async (req, res) => {
    try {
        const employees = await Employee.find({
            nominator: req.user._id,
            "trainingHistory.status": "Rejected by Security"
        }, {
            firstName: 1, lastName: 1, documents: 1, trainingHistory: 1
        });

        return sendResponse(res, 200, true, employees);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const resubmitForCard = async (req, res) => {
    try {
        const { employeeId, scheduleId } = req.body;

        const employee = await Employee.findOneAndUpdate(
            { _id: employeeId, nominator: req.user._id, "trainingHistory.scheduleId": scheduleId },
            {
                $set: {
                    "trainingHistory.$.status": 'Correction Submitted',
                    "trainingHistory.$.securityFeedback": null
                }
            },
            { new: true }
        );

        return sendResponse(res, 200, true, employee);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};