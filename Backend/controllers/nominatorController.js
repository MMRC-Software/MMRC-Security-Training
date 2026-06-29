import XLSX from 'xlsx';
import Employee from '../models/Employee.js';
import Nomination from '../models/Nomination.js';
import TrainingSchedule from '../models/TrainingSchedule.js';

export const bulkNominateEmployees = async (req, res) => {
    try {
        // 1. Validate file
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // 2. Get scheduleId from body
        const { scheduleId } = req.body;
        if (!scheduleId) {
            return res.status(400).json({ message: 'scheduleId is required' });
        }

        // 3. Check schedule and nomination window
        const schedule = await TrainingSchedule.findById(scheduleId);
        if (!schedule) {
            return res.status(404).json({ message: 'Schedule not found' });
        }
        const now = new Date();
        if (now < new Date(schedule.nominationStartDate) || now > new Date(schedule.nominationEndDate)) {
            return res.status(400).json({ message: 'Nomination window is closed' });
        }

        // 4. Parse Excel
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (rows.length < 3) {
            return res.status(400).json({ message: 'File must contain header row and at least one data row' });
        }

        const nominator = req.user;
        const deptId = nominator.department;

        const results = {
            total: 0,
            succeeded: 0,
            failed: 0,
            errors: [],
            nominations: [],
        };

        // 5. Process rows (start at index 2 -> Excel row 3)
        for (let i = 2; i < rows.length; i++) {
            const row = rows[i];
            const srno = row[0] ? row[0].toString().trim() : '';
            if (!srno) break;

            results.total++;

            // Extract columns: A=Srno, B=Email, C=Employee Name, D=Employee ID,
            // E=Training Type, F=Designation, G=Contact (phone)
            const email = row[1] ? row[1].toString().trim() : '';
            const fullName = row[2] ? row[2].toString().trim() : '';
            const employeeId = row[3] ? row[3].toString().trim() : '';
            const trainingType = row[4] ? row[4].toString().trim() : '';
            const designation = row[5] ? row[5].toString().trim() : '';
            const phone = row[6] ? row[6].toString().trim() : '';  // map to phone

            // ---- Validations ----
            if (!email) {
                results.errors.push({ row: i + 1, email, reason: 'Email is required' });
                results.failed++;
                continue;
            }
            if (!fullName) {
                results.errors.push({ row: i + 1, email, reason: 'Employee name is required' });
                results.failed++;
                continue;
            }
            if (!['COA', 'PIC', 'Others'].includes(trainingType)) {
                results.errors.push({ row: i + 1, email, reason: 'Training type must be COA, PIC, or Others' });
                results.failed++;
                continue;
            }

            // Split full name
            const nameParts = fullName.trim().split(/\s+/);
            const firstName = nameParts[0] || 'Unknown';
            const lastName = nameParts.slice(1).join(' ') || 'Unknown';

            // ---- Find or create employee ----
            let employee = await Employee.findOne({ email });
            if (!employee) {
                try {
                    employee = await Employee.create({
                        email,
                        firstName,
                        lastName,
                        employeeId: employeeId || undefined,
                        department: deptId,
                        designation: designation || 'Staff',
                        phone: phone || '0000000000',          // ✅ use `phone` field, not `contact`
                        dateOfBirth: new Date('2000-01-01'),
                        jobTitle: designation || 'Staff',       // reuse designation as job title
                        workLocation: 'Headquarters',
                    });
                } catch (err) {
                    results.errors.push({ row: i + 1, email, reason: `Employee creation failed: ${err.message}` });
                    results.failed++;
                    continue;
                }
            } else {
                // Employee exists – check department
                if (employee.department.toString() !== deptId.toString()) {
                    results.errors.push({ row: i + 1, email, reason: 'Employee belongs to another department' });
                    results.failed++;
                    continue;
                }
                // Update optional fields if provided
                if (fullName) { employee.firstName = firstName; employee.lastName = lastName; }
                if (employeeId) employee.employeeId = employeeId;
                if (designation) {
                    employee.designation = designation;
                    employee.jobTitle = designation; // also update jobTitle
                }
                if (phone) employee.phone = phone;   // ✅ update phone
                await employee.save();
            }

            // ---- Create nomination ----
            try {
                const nomination = await Nomination.create({
                    employee: employee._id,
                    schedule: scheduleId,
                    nominatedBy: nominator._id,
                    status: 'nominated',
                    trainingType,
                    photoUploadedByNominator: false,
                });
                results.nominations.push(nomination._id);
                results.succeeded++;
            } catch (err) {
                if (err.code === 11000) {
                    results.errors.push({ row: i + 1, email, reason: 'Already nominated for this schedule' });
                } else {
                    results.errors.push({ row: i + 1, email, reason: `Nomination failed: ${err.message}` });
                }
                results.failed++;
            }
        }

        res.status(201).json({
            message: `Bulk nomination completed. ${results.succeeded} succeeded, ${results.failed} failed.`,
            results,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const nominateEmployees = async (req, res) => {
    try {
        const { scheduleId, employees } = req.body; // employees: array of employee objects
        const nominator = req.user;
        const deptId = nominator.department;

        // Check if schedule exists and nomination window is open
        const schedule = await TrainingSchedule.findById(scheduleId);
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        const now = new Date();
        if (now < new Date(schedule.nominationStartDate) || now > new Date(schedule.nominationEndDate)) {
            return res.status(400).json({ message: 'Nomination window is closed' });
        }

        // Process each employee
        const results = [];
        for (const empData of employees) {
            // Check if employee exists by email

            if (!['COA', 'PIC', 'Others'].includes(empData.trainingType)) {
                results.push({ email: empData.email, status: 'failed', reason: 'Invalid trainingType' });
                continue;
            }
            let employee = await Employee.findOne({ email: empData.email });
            if (!employee) {
                // Create new employee
                employee = await Employee.create({
                    ...empData,
                    department: deptId,
                });
            } else {
                // Ensure employee belongs to same department
                if (employee.department.toString() !== deptId.toString()) {
                    results.push({ email: empData.email, status: 'failed', reason: 'Employee belongs to another department' });
                    continue;
                }
                // Update optional fields if provided
                if (empData.aadharPhoto) employee.aadharPhoto = empData.aadharPhoto;
                if (empData.panPhoto) employee.panPhoto = empData.panPhoto;
                if (empData.photo) employee.photo = empData.photo;
                await employee.save();
            }

            // Create nomination
            try {
                const nomination = await Nomination.create({
                    employee: employee._id,
                    schedule: scheduleId,
                    nominatedBy: nominator._id,
                    status: 'nominated',
                    photoUploadedByNominator: !!empData.photo, // track if nominator uploaded photo
                    trainingType: empData.trainingType,
                });
                results.push({ employee: employee._id, nomination: nomination._id, status: 'success' });
            } catch (err) {
                if (err.code === 11000) {
                    results.push({ email: empData.email, status: 'failed', reason: 'Already nominated for this schedule' });
                } else {
                    results.push({ email: empData.email, status: 'failed', reason: err.message });
                }
            }
        }

        res.status(201).json({ results });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get nominations made by this nominator
export const getMyNominations = async (req, res) => {
    try {
        const nominator = req.user;
        const nominations = await Nomination.find({ nominatedBy: nominator._id })
            .populate('employee')
            .populate('schedule', 'title startDate endDate');
        res.json(nominations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get status of a specific nomination
export const getNominationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const nominator = req.user;
        const nomination = await Nomination.findOne({ _id: id, nominatedBy: nominator._id })
            .populate('employee')
            .populate('schedule');
        if (!nomination) return res.status(404).json({ message: 'Nomination not found' });
        res.json(nomination);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};