import Nomination from '../models/Nomination.js';
import Employee from '../models/Employee.js';

// --- Mark Attendance (present/absent) – NO marks required ---
// --- Updated: Mark Attendance supporting Bulk Operations ---
export const markAttendance = async (req, res) => {
    try {
        const { nominationId } = req.params; // For backward compatibility if single route is hit
        const { nominationIds, attendanceStatus } = req.body; // Array for bulk execution

        // Normalize targeted IDs into a clean array
        const targets = nominationIds || (nominationId ? [nominationId] : []);

        if (!targets || targets.length === 0) {
            return res.status(400).json({ message: 'No nominations specified' });
        }

        if (!['present', 'absent'].includes(attendanceStatus)) {
            return res.status(400).json({ message: 'Invalid attendance status' });
        }

        // Fetch matches that are authorized for action
        const nominations = await Nomination.find({ _id: { $in: targets } });

        if (nominations.length === 0) {
            return res.status(404).json({ message: 'No valid nominations found' });
        }

        // Process records in an optimized batch mapping loop
        const updatedStatus = attendanceStatus === 'present' ? 'attended' : 'absent';

        const savePromises = nominations.map(nomination => {
            if (nomination.status !== 'approved') return null; // Safe guard check

            nomination.attendanceStatus = attendanceStatus;
            nomination.attendanceMarkedBy = req.user._id;
            nomination.status = updatedStatus;

            if (attendanceStatus === 'absent') {
                nomination.marks = undefined;
                nomination.isPassed = false;
            }
            return nomination.save();
        });

        await Promise.all(savePromises.filter(Boolean));

        res.json({ message: `Successfully marked ${targets.length} candidates as ${attendanceStatus}` });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- NEW: Enter PIC marks (only for present PIC nominations) ---
// --- Updated: Enter PIC marks supporting Batch Operations ---
export const enterPICMarks = async (req, res) => {
    try {
        const { nominationId } = req.params; // For backwards compatibility
        const { marksData } = req.body;      // Array of objects: [{ id, marks }]

        // Normalize submissions into a clean processing array
        const updates = marksData || (nominationId ? [{ id: nominationId, marks: req.body.marks }] : []);

        if (!updates || updates.length === 0) {
            return res.status(400).json({ message: 'No marks data provided' });
        }

        // Extract targeted IDs
        const targetIds = updates.map(u => u.id);
        const nominations = await Nomination.find({ _id: { $in: targetIds } }).populate('schedule');

        const savePromises = nominations.map(nomination => {
            const updateItem = updates.find(u => u.id === nomination._id.toString());
            if (!updateItem) return null;

            const marks = Number(updateItem.marks);

            // Validation Guards
            if (nomination.trainingType !== 'PIC' || nomination.attendanceStatus !== 'present') return null;

            const totalMarks = nomination.schedule?.picTotalMarks || 100;
            if (marks < 0 || marks > totalMarks) return null;

            // Apply updates
            nomination.marks = marks;
            const passing = nomination.schedule?.picPassingMarks || 40;
            nomination.isPassed = marks >= passing;

            return nomination.save();
        });

        await Promise.all(savePromises.filter(Boolean));

        res.json({ message: `Successfully updated marks for ${updates.length} candidates.` });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- Upload/update photo for an employee ---
export const uploadEmployeePhoto = async (req, res) => {
    try {
        const { employeeId } = req.params;
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        const employee = await Employee.findById(employeeId);
        if (!employee) return res.status(404).json({ message: 'Employee not found' });

        const nominationWithPhoto = await Nomination.findOne({
            employee: employeeId,
            photoUploadedByNominator: true,
        });
        if (nominationWithPhoto) {
            return res.status(403).json({ message: 'Photo already uploaded by nominator. Cannot overwrite.' });
        }

        employee.photo = `/uploads/${req.file.filename}`;
        await employee.save();

        res.json({ message: 'Photo updated', photoUrl: employee.photo });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- Get all nominations (for safety) ---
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