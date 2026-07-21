import Schedule from '../models/Schedule.js';
import { sendResponse } from '../utils/responseHandler.js';

export const getAllSchedules = async (req, res) => {
    try {
        const schedules = await Schedule.find({});
        return sendResponse(res, 200, true, schedules);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const getScheduleById = async (req, res) => {
    try {
        const schedule = await Schedule.findById(req.params.id);
        if(!schedule) return sendResponse(res, 404, false, [], ['Schedule not found']);
        return sendResponse(res, 200, true, schedule);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const createSchedule = async (req, res) => {
    try {
        const schedule = await Schedule.create(req.body);
        return sendResponse(res, 201, true, schedule);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const bulkCreateSchedule = async (req, res) => {
    try {
        const { type, schedules } = req.body;
        // schedules is an array mimicking the rows starting from Row 3

        const bulkData = schedules.map(sch => ({
            ...sch,
            nominationStartDate: new Date(), // Set as current date per requirement
            type
        }));

        const createdSchedules = await Schedule.insertMany(bulkData);
        return sendResponse(res, 201, true, createdSchedules);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const updateSchedule = async (req, res) => {
    try {
        const updated = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if(!updated) return sendResponse(res, 404, false, [], ['Schedule not found']);
        return sendResponse(res, 200, true, updated);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const deleteSchedule = async (req, res) => {
    try {
        const deleted = await Schedule.findByIdAndDelete(req.params.id);
        if(!deleted) return sendResponse(res, 404, false, [], ['Schedule not found']);
        return sendResponse(res, 200, true, { message: 'Schedule deleted' });
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};