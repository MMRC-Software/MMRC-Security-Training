import Department from '../models/Department.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Nomination from '../models/Nomination.js';
import TrainingSchedule from '../models/TrainingSchedule.js';

// Department CRUD (only for dept_head? maybe admin)
export const createDepartment = async (req, res) => {
    try {
        // req.user is the authenticated user (must be dept_head)
        const { name } = req.body;
        if (!name) return res.status(400).json({ message: 'Department name is required' });

        // Check if department name already exists (optional)
        const existing = await Department.findOne({ name });
        if (existing) return res.status(400).json({ message: 'Department already exists' });

        // Create the department with the current user as head
        const dept = await Department.create({ name, head: req.user._id });

        // Update the user's department field
        await User.findByIdAndUpdate(req.user._id, { department: dept._id });

        res.status(201).json(dept);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all departments (only those where the logged‑in user is the head, or admin)
export const getDepartments = async (req, res) => {
    try {
        // If you want only the department(s) belonging to this head:
        const depts = await Department.find({ head: req.user._id });
        // If you want all departments (e.g., for super admin), remove the filter
        res.json(depts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get a single department by ID – ensure the user is the head
export const getDepartmentById = async (req, res) => {
    try {
        const dept = await Department.findOne({ _id: req.params.id, head: req.user._id });
        if (!dept) return res.status(404).json({ message: 'Department not found or not authorized' });
        res.json(dept);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update department – only the head can update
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

// Delete department – only the head can delete
export const deleteDepartment = async (req, res) => {
    try {
        const dept = await Department.findOneAndDelete({ _id: req.params.id, head: req.user._id });
        if (!dept) return res.status(404).json({ message: 'Department not found or not authorized' });
        // Optionally, remove department reference from the user
        await User.findByIdAndUpdate(req.user._id, { department: null });
        res.json({ message: 'Department removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Department Head creates a Nominator (user with role 'nominator')
export const createNominator = async (req, res) => {
    try {
        const { email, password, name } = req.body;
        const deptHead = req.user; // logged-in user must be dept_head

        // Check if the deptHead belongs to a department
        if (!deptHead.department) {
            return res.status(400).json({ message: 'You are not associated with any department' });
        }

        // Create nominator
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

// Get all nominators of a department (for dept_head)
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

// Department Head approves a nomination (or multiple)
export const approveNominations = async (req, res) => {
    try {
        const { nominationIds } = req.body; // array of nomination IDs
        const deptHead = req.user;

        // Ensure these nominations belong to the department
        const nominations = await Nomination.find({ _id: { $in: nominationIds } })
            .populate('employee', 'department');

        // Check that all employees belong to the head's department
        const deptId = deptHead.department.toString();
        const invalid = nominations.some(n => n.employee.department.toString() !== deptId);
        if (invalid) {
            return res.status(403).json({ message: 'You can only approve nominations from your department' });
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

// Get nominations for department head (all nominations for their department)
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

        // Filter out nominations where employee is null (not in department)
        const filtered = nominations.filter(n => n.employee !== null);
        res.json(filtered);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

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
// Also getInternalTrainers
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

// Department Head sends approved nominations to Security (second approval)
export const sendToSecurity = async (req, res) => {
    try {
        const { nominationIds } = req.body;
        const deptHead = req.user;

        if (!nominationIds || !Array.isArray(nominationIds) || nominationIds.length === 0) {
            return res.status(400).json({ message: 'nominationIds array is required' });
        }

        const nominations = await Nomination.find({ _id: { $in: nominationIds } })
            .populate('employee', 'department');

        // Check that all belong to the department
        const deptId = deptHead.department.toString();
        const invalid = nominations.some(n => n.employee.department.toString() !== deptId);
        if (invalid) {
            return res.status(403).json({ message: 'You can only send nominations from your department' });
        }

        // Check that they are approved and not already sent
        const alreadySent = nominations.some(n => n.sentToSecurity === true);
        if (alreadySent) {
            return res.status(400).json({ message: 'Some nominations are already sent to security' });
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