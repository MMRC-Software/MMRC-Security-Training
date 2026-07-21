import User from '../models/User.js';
import { sendResponse } from '../utils/responseHandler.js';
import bcrypt from 'bcryptjs';

export const getDeptUsers = async (req, res) => {
    try {
        const users = await User.find({
            department: req.user.department,
            role: { $in: ['Nominator', 'Internal Trainer'] }
        }).select('-password');
        return sendResponse(res, 200, true, users);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const createDeptUser = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        if (!['Nominator', 'Internal Trainer'].includes(role)) {
            return sendResponse(res, 400, false, [], ['Invalid role']);
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            email, password: hashedPassword, role, department: req.user.department
        });
        const userObj = newUser.toObject();
        delete userObj.password;
        return sendResponse(res, 201, true, userObj);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const updateDeptUser = async (req, res) => {
    try {
        // Only allow updating users in the same department
        const updatedUser = await User.findOneAndUpdate(
            { _id: req.params.id, department: req.user.department, role: { $in: ['Nominator', 'Internal Trainer'] } },
            { $set: req.body },
            { new: true }
        ).select('-password');

        if (!updatedUser) return sendResponse(res, 404, false, [], ['User not found or unauthorized']);
        return sendResponse(res, 200, true, updatedUser);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const deleteDeptUser = async (req, res) => {
    try {
        const deletedUser = await User.findOneAndDelete({
            _id: req.params.id, department: req.user.department, role: { $in: ['Nominator', 'Internal Trainer'] }
        });
        if (!deletedUser) return sendResponse(res, 404, false, [], ['User not found or unauthorized']);
        return sendResponse(res, 200, true, { message: 'User deleted successfully' });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};