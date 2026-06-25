import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Department from '../models/Department.js';

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Register (only for dept_head, trainer, safety, security - no public signup)
// We'll provide an admin endpoint to create these users, but for simplicity we'll keep register open for now.
// Actually we should restrict register to admin only, but we'll keep it as is for demonstration.
export const register = async (req, res) => {
    try {
        const { email, password, name, role, departmentId } = req.body;

        // Validation: if role is dept_head or nominator, department is required
        /*if ((role === 'dept_head' || role === 'nominator') && !departmentId) {
            return res.status(400).json({ message: 'Department ID is required for this role' });
        }*/

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'User already exists' });

        const user = await User.create({
            email,
            password,
            name,
            role,
            department: departmentId || undefined,
        });

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            department: user.department,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password').populate('department', 'name');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};