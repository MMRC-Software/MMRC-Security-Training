import TrainingSchedule from '../models/TrainingSchedule.js';

// Create schedule
export const createSchedule = async (req, res) => {
    try {
        const scheduleData = req.body;
        scheduleData.createdBy = req.user._id;
        const schedule = await TrainingSchedule.create(scheduleData);
        res.status(201).json(schedule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all schedules (for trainer)
export const getSchedules = async (req, res) => {
    try {
        const schedules = await TrainingSchedule.find().sort({ startDate: 1 });
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get schedule by id
export const getScheduleById = async (req, res) => {
    try {
        const schedule = await TrainingSchedule.findById(req.params.id);
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        // Ensure trainer owns this schedule
        if (schedule.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        res.json(schedule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update schedule
export const updateSchedule = async (req, res) => {
    try {
        const schedule = await TrainingSchedule.findById(req.params.id);
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        if (schedule.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        const updated = await TrainingSchedule.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete schedule
export const deleteSchedule = async (req, res) => {
    try {
        const schedule = await TrainingSchedule.findById(req.params.id);
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        if (schedule.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        await schedule.remove();
        res.json({ message: 'Schedule removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};