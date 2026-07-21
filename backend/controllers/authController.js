import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendResponse } from '../utils/responseHandler.js';

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return sendResponse(res, 401, false, [], ['Invalid email or password']);
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        const userData = user.toObject();
        delete userData.password;

        return sendResponse(res, 200, true, { user: userData, token });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

// Open API to bootstrap users (To be commented out later)
export const createAnyUser = async (req, res) => {
    try {
        const { email, password, role, department } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({ email, password: hashedPassword, role, department });

        const userObj = newUser.toObject();
        delete userObj.password;
        return sendResponse(res, 201, true, userObj);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};