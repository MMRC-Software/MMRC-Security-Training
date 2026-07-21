import Employee from '../models/Employee.js';
import Schedule from '../models/Schedule.js';
import { sendResponse } from '../utils/responseHandler.js';
import xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';

export const uploadTempFile = async (req, res) => {
    try {
        if (!req.files || (!req.files.photo && !req.files.aadhar)) {
            return sendResponse(res, 400, false, [], ['No file uploaded']);
        }
        const file = req.files.photo ? req.files.photo[0] : req.files.aadhar[0];
        // Convert absolute path to relative path from project root
        const relativePath = path.relative(process.cwd(), file.path);
        return sendResponse(res, 200, true, { filePath: relativePath });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

// Helper: safely convert any value to trimmed string
const safeString = (val) => {
    if (val === undefined || val === null) return '';
    return String(val).trim();
};

// Helper: parse Excel date into YYYY-MM-DD string
const parseExcelDate = (value) => {
    if (!value && value !== 0) return '';
    const str = safeString(value);
    // If it's already a YYYY-MM-DD string, just return it after trimming
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

    // If it's a number (Excel serial date)
    if (!isNaN(str) && str.length > 0) {
        const excelSerial = parseInt(str, 10);
        // Excel serial date: 1 = 1900-01-01, but Excel has a leap-year bug for 1900
        // We'll use a safe conversion: subtract 25569 days to get Unix timestamp
        const date = new Date((excelSerial - 25569) * 86400 * 1000);
        if (!isNaN(date)) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
    }

    // If it's a Date object (JavaScript)
    if (value instanceof Date && !isNaN(value)) {
        const year = value.getFullYear();
        const month = String(value.getMonth() + 1).padStart(2, '0');
        const day = String(value.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Fallback: try to parse using Date constructor
    const d = new Date(str);
    if (!isNaN(d)) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    return str; // return as is, but validation will fail later
};

export const parseExcelNominations = async (req, res) => {
    try {
        if (!req.file) {
            return sendResponse(res, 400, false, [], ['No Excel file uploaded']);
        }

        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' });

        const expectedHeaders = [
            'Sr no',
            'First Name',
            'Last Name',
            'Contractor Name',
            'Designation',
            'Work Location',
            'Date of Birth (YYYY-MM-DD)',
            'Contact No',
            'Blood Grp',
            'Employee Type',
            'Work Activity',
            'Photo (File Path and Image Only)',
            'Aadhar (File Path and Pdf Only)'
        ];

        const headers = Object.keys(rows[0] || {});
        const missing = expectedHeaders.filter(h => !headers.includes(h));
        if (missing.length) {
            return sendResponse(res, 400, false, [], [`Missing columns: ${missing.join(', ')}`]);
        }

        const employees = [];
        const errors = [];
        const extraHeaders = headers.filter(h => !expectedHeaders.includes(h));

        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];

            const dobStr = parseExcelDate(row['Date of Birth (YYYY-MM-DD)']);

            const emp = {
                firstName: safeString(row['First Name']),
                lastName: safeString(row['Last Name']),
                contractorName: safeString(row['Contractor Name']),
                designation: safeString(row['Designation']),
                workLocation: safeString(row['Work Location']),
                dob: dobStr,
                contactNumber: safeString(row['Contact No']),
                bloodGroup: safeString(row['Blood Grp']),
                employeeType: safeString(row['Employee Type']) || 'Employee',
                workActivity: safeString(row['Work Activity']) || null,
                photoPath: safeString(row['Photo (File Path and Image Only)']) || null,
                aadharPath: safeString(row['Aadhar (File Path and Pdf Only)']) || null,
                extraFields: {}
            };

            // Validate required fields
            if (!emp.firstName) errors.push(`Row ${i+2}: First Name missing`);
            if (!emp.lastName) errors.push(`Row ${i+2}: Last Name missing`);
            if (!emp.contractorName) errors.push(`Row ${i+2}: Contractor Name missing`);
            if (!emp.designation) errors.push(`Row ${i+2}: Designation missing`);
            if (!emp.workLocation) errors.push(`Row ${i+2}: Work Location missing`);
            if (!emp.dob) errors.push(`Row ${i+2}: Date of Birth missing or invalid`);
            else if (!/^\d{4}-\d{2}-\d{2}$/.test(emp.dob)) {
                errors.push(`Row ${i+2}: Date of Birth must be in YYYY-MM-DD format (got "${emp.dob}")`);
            }
            if (!emp.contactNumber) errors.push(`Row ${i+2}: Contact No missing`);
            if (!['Employee', 'Contractor', 'Other'].includes(emp.employeeType)) {
                errors.push(`Row ${i+2}: Employee Type must be Employee, Contractor, or Other`);
            }

            // File existence checks
            const fileStatus = { photoExists: false, aadharExists: false };
            if (emp.photoPath && fs.existsSync(emp.photoPath)) {
                fileStatus.photoExists = true;
            } else if (emp.photoPath) {
                errors.push(`Row ${i+2}: Photo file not found at ${emp.photoPath}`);
            }

            if (emp.aadharPath && fs.existsSync(emp.aadharPath)) {
                fileStatus.aadharExists = true;
            } else if (emp.aadharPath) {
                errors.push(`Row ${i+2}: Aadhar file not found at ${emp.aadharPath}`);
            }

            // Collect extra columns
            extraHeaders.forEach(h => {
                const val = safeString(row[h]);
                if (val) emp.extraFields[h] = val;
            });

            employees.push({ ...emp, fileStatus });
        }

        if (errors.length) {
            return sendResponse(res, 400, false, [], errors);
        }

        // Clean up uploaded Excel file
        fs.unlink(req.file.path, () => {});

        return sendResponse(res, 200, true, { employees });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

// Get Nominations Status (For Nominator and Dept Head)
export const getNominationsStatus = async (req, res) => {
    try {
        const { scheduleId } = req.query;
        let query = { department: req.user.department };

        // If Nominator, only see their own. If Dept Head, see all in dept.
        if (req.user.role === 'Nominator') {
            query.nominator = req.user._id;
        }
        if (scheduleId) {
            query['trainingHistory.scheduleId'] = scheduleId;
        }

        const employees = await Employee.find(query).populate('nominator', 'email role');
        return sendResponse(res, 200, true, employees);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

// Department Head approves Nominations
export const approveNominations = async (req, res) => {
    try {
        const { scheduleId, employeeIds, validityMonths } = req.body;
        const schedule = await Schedule.findById(scheduleId);

        // Validation for Max Limits
        if (schedule.type === 'COA' && validityMonths > 6) return sendResponse(res, 400, false, [], ['COA validity cannot exceed 6 months']);
        if (schedule.type === 'PIC' && validityMonths > 24) return sendResponse(res, 400, false, [], ['PIC validity cannot exceed 2 years (24 months)']);

        // Update status and push validity config
        await Employee.updateMany(
            { _id: { $in: employeeIds }, department: req.user.department, "trainingHistory.scheduleId": scheduleId },
            {
                $set: { "trainingHistory.$.status": 'Approved' },
                $push: { validity: { trainingType: schedule.type, validityMonths: Number(validityMonths) } }
            }
        );
        return sendResponse(res, 200, true, { message: 'Nominations approved and validity set.' });
    } catch (error) { return sendResponse(res, 500, false, [], [error.message]); }
};

// Nominator Uploads Documents
export const uploadDocument = async (req, res) => {
    try {
        const { employeeId, name, fileUrl } = req.body;

        const employee = await Employee.findOneAndUpdate(
            { _id: employeeId, nominator: req.user._id },
            { $push: { documents: { name, fileUrl } } },
            { new: true }
        );

        if (!employee) return sendResponse(res, 404, false, [], ['Employee not found or unauthorized']);
        return sendResponse(res, 200, true, employee);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const bulkNominate = async (req, res) => {
    try {
        const { scheduleId, employees } = req.body;
        const schedule = await Schedule.findById(scheduleId);
        if (!schedule) return sendResponse(res, 404, false, [], ['Schedule not found']);

        if (schedule.enrolledCount + employees.length > schedule.capacity) {
            const exceededBy = (schedule.enrolledCount + employees.length) - schedule.capacity;
            return sendResponse(res, 400, false, [], [`Cannot nominate. Capacity full or exceeded by ${exceededBy}`]);
        }

        // Optional: enforce workActivity for PIC schedules
        if (schedule.type === 'PIC') {
            const missingActivity = employees.some(emp => !emp.workActivity?.trim());
            if (missingActivity) {
                return sendResponse(res, 400, false, [], ['Work Activity is required for PIC schedules']);
            }
        }

        // ✅ Validate employeeType for every employee
        const missingType = employees.some(emp => !emp.employeeType || !['Employee', 'Contractor', 'Other'].includes(emp.employeeType));
        if (missingType) {
            return sendResponse(res, 400, false, [], ['Each employee must have a valid employeeType: Employee, Contractor, or Other']);
        }

        const lastEmp = await Employee.findOne().sort('-coaNumber');
        let currentCoa = lastEmp && lastEmp.coaNumber ? lastEmp.coaNumber : 0;

        const employeesToInsert = employees.map(emp => {
            currentCoa += 1;
            return {
                ...emp,
                photo: emp.photoPath || null,
                aadhar: emp.aadharPath || null,
                coaNumber: currentCoa,
                nominator: req.user._id,
                department: req.user.department,
                workActivity: emp.workActivity || null,
                employeeType: emp.employeeType, // now required and validated
                validity: [{
                    trainingType: schedule.type,
                    validityMonths: emp.validityMonths || null,
                }],
                trainingHistory: [{ scheduleId: schedule._id, status: 'Nominated' }],
                documents: [] // we can push extra fields as documents
            };
        });

        const createdEmployees = await Employee.insertMany(employeesToInsert);
        schedule.enrolledCount += employeesToInsert.length;
        await schedule.save();
        return sendResponse(res, 201, true, createdEmployees);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

/**
 * @desc    Get employees whose validities are expiring within 30 days or already expired
 * @route   GET /api/nominations/expiring
 * @access  Private (Internal Trainer, Nominator, Department Head)
 */
export const getExpiringValidities = async (req, res) => {
    try {
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);

        // Find employees in the same department where the LATEST validity entry
        // has a validUpto date that is less than or equal to 30 days from now
        const employees = await Employee.find({
            department: req.user.department,
            validity: { $exists: true, $not: { $size: 0 } } // Must have at least one validity record
        });

        // Filter in-memory to strictly check the LATEST validity block entry
        // (handles multiple historic renewals safely)
        const expiringEmployees = employees.filter(emp => {
            if (!emp.validity || emp.validity.length === 0) return false;

            const latestValidity = emp.validity[emp.validity.length - 1];

            // If it hasn't been issued yet (dates are null), skip it
            if (!latestValidity.validUpto) return false;

            const expiryDate = new Date(latestValidity.validUpto);

            // It qualifies if the card is already expired OR expires within the 30-day window
            return expiryDate <= thirtyDaysFromNow;
        });

        return res.status(200).json({
            success: true,
            data: expiringEmployees,
            errors: []
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            data: [],
            errors: [error.message]
        });
    }
};