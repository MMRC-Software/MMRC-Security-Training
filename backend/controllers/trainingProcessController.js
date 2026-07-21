import Employee from '../models/Employee.js';
import { sendResponse } from '../utils/responseHandler.js';
import ExcelJS from 'exceljs';
import Schedule from "../models/Schedule.js";

export const getTrainingEmployees = async (req, res) => {
    try {
        const { scheduleId } = req.query;
        // Hides entries that haven't cleared the Dept Head Approval lifecycle stage yet
        const employees = await Employee.find({
            "trainingHistory.scheduleId": scheduleId,
            "trainingHistory.status": { $ne: 'Nominated' }
        });
        return sendResponse(res, 200, true, employees);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

const evaluateScheduleLifecycle = async (scheduleId) => {
    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) return;

    const trainees = await Employee.find({
        "trainingHistory.scheduleId": scheduleId,
        "trainingHistory.status": { $ne: 'Nominated' }
    });

    if (trainees.length === 0) return;

    let totalRosterProcessed = true;
    for (const emp of trainees) {
        const targetHist = emp.trainingHistory.find(th => th.scheduleId.toString() === scheduleId.toString());

        // Attendance evaluation block
        if (targetHist.attendance === 'Pending') {
            totalRosterProcessed = false;
            break;
        }
        // Strict PIC verification scoring parameters evaluation
        if (schedule.type === 'PIC' && targetHist.attendance === 'Present' && targetHist.marks === null) {
            totalRosterProcessed = false;
            break;
        }
    }

    if (totalRosterProcessed) {
        schedule.status = 'Completed';
        await schedule.save();
    }
};

export const bulkMarkAttendance = async (req, res) => {
    try {
        const { scheduleId, records } = req.body;

        for (const record of records) {
            await Employee.updateOne(
                { _id: record.employeeId, "trainingHistory.scheduleId": scheduleId },
                {
                    $set: {
                        "trainingHistory.$.attendance": record.attendance,
                        "workActivity": record.workActivity // Direct edit processing by Trainer
                    }
                }
            );
        }

        await evaluateScheduleLifecycle(scheduleId);
        return sendResponse(res, 200, true, { message: 'Attendance matrices updated successfully' });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const bulkMarkScores = async (req, res) => {
    try {
        // Destructure 'scores' (sent from frontend) instead of 'records'
        const { scheduleId, scores, passingPercentage = 50 } = req.body;

        // Validate that scores is an array
        if (!Array.isArray(scores)) {
            return sendResponse(res, 400, false, [], ['scores must be an array']);
        }

        for (const rec of scores) {
            const passed = rec.marks >= passingPercentage;  // use dynamic threshold
            await Employee.updateOne(
                { _id: rec.employeeId, "trainingHistory.scheduleId": scheduleId },
                { $set: { "trainingHistory.$.marks": rec.marks, "trainingHistory.$.passed": passed } }
            );
        }

        await evaluateScheduleLifecycle(scheduleId);
        return sendResponse(res, 200, true, { message: 'Scores processed successfully' });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const requestCards = async (req, res) => {
    try {
        const { scheduleId, employeeIds } = req.body; // <--- Accepts bulk array
        await Employee.updateMany(
            {
                _id: { $in: employeeIds },
                department: req.user.department,
                "trainingHistory.scheduleId": scheduleId,
                "trainingHistory.attendance": "Present",
                $or: [ { "trainingHistory.passed": true }, { "trainingHistory.passed": null } ]
            },
            { $set: { "trainingHistory.$.status": 'Card Requested' } }
        );
        return sendResponse(res, 200, true, { message: 'Card requests sent to security' });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const downloadTraineesExcel = async (req, res) => {
    try {
        const { scheduleId } = req.params;
        const schedule = await Schedule.findById(scheduleId);
        if (!schedule) return sendResponse(res, 404, false, [], ['Schedule not found']);

        // 🔥 Fetch only employees whose status is NOT 'Nominated'
        const employees = await Employee.find({
            "trainingHistory.scheduleId": scheduleId,
            "trainingHistory.status": { $ne: 'Nominated' }
        }).populate('nominator', 'email department');

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Trainees');

        // Define Excel Headers (optionally add Photo & Aadhar columns if needed)
        worksheet.columns = [
            { header: 'COA Number', key: 'coaNumber', width: 15 },
            { header: 'First Name', key: 'firstName', width: 20 },
            { header: 'Last Name', key: 'lastName', width: 20 },
            { header: 'Designation', key: 'designation', width: 25 },
            { header: 'Contractor', key: 'contractorName', width: 25 },
            { header: 'Work Location', key: 'workLocation', width: 20 },
            { header: 'Contact Number', key: 'contactNumber', width: 15 },
            { header: 'Department', key: 'department', width: 20 },
            { header: 'Nominated By', key: 'nominatorEmail', width: 30 },
            { header: 'Attendance Status', key: 'attendance', width: 20 },
            { header: 'Approval Status', key: 'status', width: 20 }
        ];

        // Header styling
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };

        // Add data rows
        employees.forEach(emp => {
            const history = emp.trainingHistory.find(th => th.scheduleId.toString() === scheduleId);
            worksheet.addRow({
                coaNumber: emp.coaNumber || 'N/A',
                firstName: emp.firstName,
                lastName: emp.lastName,
                designation: emp.designation,
                contractorName: emp.contractorName,
                workLocation: emp.workLocation,
                contactNumber: emp.contactNumber,
                department: emp.department,
                nominatorEmail: emp.nominator ? emp.nominator.email : 'Unknown',
                attendance: history ? history.attendance : 'Pending',
                status: history ? history.status : 'Unknown'
            });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="Trainees_${schedule.trainingName.replace(/\s+/g, '_')}.xlsx"`);

        await workbook.xlsx.write(res);
        return res.end();
    } catch (error) {
        return res.status(500).json({ success: false, data: [], errors: [error.message] });
    }
};