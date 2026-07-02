import Department from '../models/Department.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Nomination from '../models/Nomination.js';
import TrainingSchedule from '../models/TrainingSchedule.js';

// --- Department CRUD (unchanged) ---
export const createDepartment = async (req, res) => {
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ message: 'Department name is required' });

        const existing = await Department.findOne({ name });
        if (existing) return res.status(400).json({ message: 'Department already exists' });

        const dept = await Department.create({ name, head: req.user._id });
        await User.findByIdAndUpdate(req.user._id, { department: dept._id });

        res.status(201).json(dept);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getDepartments = async (req, res) => {
    try {
        const depts = await Department.find({ head: req.user._id });
        res.json(depts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getDepartmentById = async (req, res) => {
    try {
        const dept = await Department.findOne({ _id: req.params.id, head: req.user._id });
        if (!dept) return res.status(404).json({ message: 'Department not found or not authorized' });
        res.json(dept);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateDepartment = async (req, res) => {
    try {
        const dept = await Department.findOneAndUpdate(
            { _id: req.params.id, head: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );
        if (!dept) return res.status(404).json({ message: 'Department not found or not authorized' });
        res.json(dept);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteDepartment = async (req, res) => {
    try {
        const dept = await Department.findOneAndDelete({ _id: req.params.id, head: req.user._id });
        if (!dept) return res.status(404).json({ message: 'Department not found or not authorized' });
        await User.findByIdAndUpdate(req.user._id, { department: null });
        res.json({ message: 'Department removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Create Nominator (by Dept Head) ---
export const createNominator = async (req, res) => {
    try {
        const { email, password, name } = req.body;
        const deptHead = req.user;
        if (!deptHead.department) {
            return res.status(400).json({ message: 'You are not associated with any department' });
        }
        const nominator = await User.create({
            email,
            password,
            name,
            role: 'nominator',
            department: deptHead.department,
            createdBy: deptHead._id,
        });
        res.status(201).json(nominator);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getNominators = async (req, res) => {
    try {
        const deptHead = req.user;
        const nominators = await User.find({
            role: 'nominator',
            department: deptHead.department,
        }).select('-password');
        res.json(nominators);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Create Internal Trainer ---
export const createInternalTrainer = async (req, res) => {
    try {
        const { email, password, name } = req.body;
        const deptHead = req.user;
        if (!deptHead.department) {
            return res.status(400).json({ message: 'You are not associated with any department' });
        }
        const internalTrainer = await User.create({
            email,
            password,
            name,
            role: 'internal_trainer',
            department: deptHead.department,
            createdBy: deptHead._id,
        });
        res.status(201).json(internalTrainer);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getInternalTrainers = async (req, res) => {
    try {
        const deptHead = req.user;
        const trainers = await User.find({
            role: 'internal_trainer',
            department: deptHead.department,
        }).select('-password');
        res.json(trainers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Approve Nominations (only if status = 'nominated') ---
export const approveNominations = async (req, res) => {
    try {
        const { nominationIds } = req.body;
        const deptHead = req.user;

        const nominations = await Nomination.find({ _id: { $in: nominationIds } })
            .populate('employee', 'department');

        const deptId = deptHead.department.toString();
        const invalid = nominations.some(n => n.employee.department.toString() !== deptId);
        if (invalid) {
            return res.status(403).json({ message: 'You can only approve nominations from your department' });
        }

        // Only allow if all are in 'nominated' state
        const notNominated = nominations.some(n => n.status !== 'nominated');
        if (notNominated) {
            return res.status(400).json({ message: 'Some nominations are not in nominated state' });
        }

        await Nomination.updateMany(
            { _id: { $in: nominationIds } },
            { approvedByHead: true, approvedAt: new Date(), status: 'approved' }
        );

        res.json({ message: 'Nominations approved' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- Get Department Nominations (all for dept head) ---
export const getDepartmentNominations = async (req, res) => {
    try {
        const deptHead = req.user;
        const deptId = deptHead.department;

        const nominations = await Nomination.find()
            .populate({
                path: 'employee',
                match: { department: deptId },
                populate: { path: 'department', select: 'name' }
            })
            .populate('schedule', 'title startDate endDate')
            .populate('nominatedBy', 'name email');

        const filtered = nominations.filter(n => n.employee !== null);
        res.json(filtered);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Send to Security (only attended and passed) ---
export const sendToSecurity = async (req, res) => {
    try {
        const { nominationIds } = req.body;
        const deptHead = req.user;

        if (!nominationIds || !Array.isArray(nominationIds) || nominationIds.length === 0) {
            return res.status(400).json({ message: 'nominationIds array is required' });
        }

        const nominations = await Nomination.find({ _id: { $in: nominationIds } })
            .populate('employee', 'department');

        const deptId = deptHead.department.toString();
        const invalid = nominations.some(n => n.employee.department.toString() !== deptId);
        if (invalid) {
            return res.status(403).json({ message: 'You can only send nominations from your department' });
        }

        for (const nom of nominations) {
            if (nom.status !== 'attended') {
                return res.status(400).json({ message: `Nomination ${nom._id} has not been marked present` });
            }
            if (nom.trainingType === 'PIC' && !nom.isPassed) {
                return res.status(400).json({ message: `Nomination ${nom._id} (PIC) has not passed` });
            }
            if (nom.sentToSecurity) {
                return res.status(400).json({ message: `Nomination ${nom._id} already sent to security` });
            }
        }

        await Nomination.updateMany(
            { _id: { $in: nominationIds } },
            { sentToSecurity: true, status: 'ready_for_card' }
        );

        res.json({ message: 'Nominations sent to security successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- NEW: Get Pass/Fail list for Department Head ---
export const getPassFailNominations = async (req, res) => {
    try {
        const deptHead = req.user;
        const deptId = deptHead.department;

        const nominations = await Nomination.find()
            .populate({
                path: 'employee',
                match: { department: deptId },
                populate: { path: 'department', select: 'name' }
            })
            .populate('schedule', 'title startDate endDate picTotalMarks picPassingMarks')
            .populate('nominatedBy', 'name');

        const filtered = nominations.filter(n => n.employee !== null);

        const result = filtered.map(n => ({
            ...n.toObject(),
            passStatus: n.status === 'attended'
                ? (n.trainingType === 'PIC'
                    ? (n.isPassed ? 'Passed' : 'Failed')
                    : 'Passed (COA)')
                : (n.status === 'absent' ? 'Absent' : 'Not Marked'),
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};