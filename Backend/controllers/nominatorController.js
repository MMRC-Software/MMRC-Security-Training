import Employee from '../models/Employee.js';
import Nomination from '../models/Nomination.js';
import TrainingSchedule from '../models/TrainingSchedule.js';

// Nominator can nominate employees for a schedule
// Bulk nomination: expects scheduleId and array of employee data (each with optional aadharPhoto, panPhoto, photo)
// If employee already exists in system, we can just link them; if not, create them.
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

// Download cards (ZIP) for issued cards of this nominator
// We'll implement this in reportController, but we need a route here.