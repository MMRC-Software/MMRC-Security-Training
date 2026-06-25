import Nomination from '../models/Nomination.js';
import Employee from '../models/Employee.js';

// Mark attendance (present/absent) for a nomination
export const markAttendance = async (req, res) => {
    try {
        const { nominationId } = req.params;
        const { attendanceStatus } = req.body; // 'present' or 'absent'
        if (!['present', 'absent'].includes(attendanceStatus)) {
            return res.status(400).json({ message: 'Invalid attendance status' });
        }

        const nomination = await Nomination.findById(nominationId);
        if (!nomination) return res.status(404).json({ message: 'Nomination not found' });

        // Check that the schedule is in progress or completed? We'll allow anytime.
        nomination.attendanceStatus = attendanceStatus;
        nomination.attendanceMarkedBy = req.user._id;
        nomination.status = attendanceStatus === 'present' ? 'attended' : 'absent';
        await nomination.save();

        res.json(nomination);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Upload/update photo for an employee (safety can upload only if nominator did not upload)
export const uploadEmployeePhoto = async (req, res) => {
    try {
        const { employeeId } = req.params;
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        const employee = await Employee.findById(employeeId);
        if (!employee) return res.status(404).json({ message: 'Employee not found' });

        // Check if nominator already uploaded a photo
        // We need to know if the photo was uploaded by nominator. We'll track via a flag on the employee or nomination.
        // Let's check if there's any nomination where this employee has photoUploadedByNominator = true
        const nominationWithPhoto = await Nomination.findOne({
            employee: employeeId,
            photoUploadedByNominator: true,
        });
        if (nominationWithPhoto) {
            return res.status(403).json({ message: 'Photo already uploaded by nominator. Cannot overwrite.' });
        }

        // Update employee photo
        employee.photo = `/uploads/${req.file.filename}`;
        await employee.save();

        res.json({ message: 'Photo updated', photoUrl: employee.photo });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all nominations for safety (to see attendance status)
export const getAllNominations = async (req, res) => {
    try {
        const nominations = await Nomination.find()
            .populate('employee')
            .populate('schedule', 'title startDate endDate');
        res.json(nominations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};