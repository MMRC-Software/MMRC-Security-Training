import TrainingSchedule from '../models/TrainingSchedule.js';

import XLSX from 'xlsx';

// Create schedule
export const createSchedule = async (req, res) => {
    try {
        const { coaCapacity, picCapacity, othersCapacity, ...rest } = req.body;
        // Validate at least one capacity > 0
        if ((coaCapacity || 0) + (picCapacity || 0) + (othersCapacity || 0) === 0) {
            return res.status(400).json({ message: 'At least one capacity must be greater than 0' });
        }
        const scheduleData = { ...rest, coaCapacity, picCapacity, othersCapacity, createdBy: req.user._id };
        const schedule = await TrainingSchedule.create(scheduleData);
        res.status(201).json(schedule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
// Similar for updateSchedule – allow updating capacities.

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


// Bulk upload schedules from Excel file
export const bulkUploadSchedules = async (req, res) => {
    try {
        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Parse the Excel workbook
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (rows.length < 3) {
            return res.status(400).json({ message: 'File must contain at least a header row and one data row' });
        }

        // (Optional) Validate header row – we trust the structure
        // const headerRow = rows[1];

        const createdSchedules = [];
        const errors = [];

        // Loop through data rows (starting from index 2, because row 0 is empty? row 1 is header)
        for (let i = 2; i < rows.length; i++) {
            const row = rows[i];
            const srno = row[0] ? row[0].toString().trim() : '';
            // Stop when Srno is empty
            if (!srno) break;

            // Extract fields (adjust indexes if your column order differs)
            const title = row[1] ? row[1].toString().trim() : '';
            const startDateVal = row[3]; // could be Date object or string
            const startTimeVal = row[4] ? row[4].toString().trim() : '';
            const endDateVal = row[5];
            const endTimeVal = row[6] ? row[6].toString().trim() : '';
            const nominationStartDateVal = row[7];
            const nominationEndDateVal = row[8]; // we treat this as the end date
            const location = row[10] ? row[10].toString().trim() : '';
            const coa = parseFloat(row[11]) || 0;
            const pic = parseFloat(row[12]) || 0;
            const others = parseFloat(row[13]) || 0;

            // ---------- Validation ----------
            if (!title) {
                errors.push({ row: i + 1, message: 'Training Name is required' });
                continue;
            }
            if (!startDateVal) {
                errors.push({ row: i + 1, message: 'Start Date is required' });
                continue;
            }
            if (!endDateVal) {
                errors.push({ row: i + 1, message: 'End Date is required' });
                continue;
            }
            if (!nominationStartDateVal) {
                errors.push({ row: i + 1, message: 'Nomination Start Date is required' });
                continue;
            }
            if (!nominationEndDateVal) {
                errors.push({ row: i + 1, message: 'Nomination End Date is required' });
                continue;
            }
            if (!location) {
                errors.push({ row: i + 1, message: 'Location is required' });
                continue;
            }
            if (coa + pic + others === 0) {
                errors.push({ row: i + 1, message: 'At least one capacity must be greater than 0' });
                continue;
            }

            // Helper: combine a date value and a time string into a Date object
            const combineDateTime = (dateVal, timeStr) => {
                let date = dateVal instanceof Date ? new Date(dateVal) : new Date(dateVal);
                if (isNaN(date.getTime())) return null;
                if (timeStr) {
                    const parts = timeStr.split(':');
                    if (parts.length >= 2) {
                        const hours = parseInt(parts[0], 10);
                        const minutes = parseInt(parts[1], 10);
                        if (!isNaN(hours) && !isNaN(minutes)) {
                            date.setHours(hours, minutes, 0, 0);
                        }
                    }
                } else {
                    // If no time provided, set to midnight
                    date.setHours(0, 0, 0, 0);
                }
                return date;
            };

            const startDate = combineDateTime(startDateVal, startTimeVal);
            const endDate = combineDateTime(endDateVal, endTimeVal);

            // Nomination dates: no time, so use midnight
            const nominationStartDate = new Date(nominationStartDateVal);
            const nominationEndDate = new Date(nominationEndDateVal);

            if (!startDate || isNaN(startDate.getTime())) {
                errors.push({ row: i + 1, message: 'Invalid Start Date or Time' });
                continue;
            }
            if (!endDate || isNaN(endDate.getTime())) {
                errors.push({ row: i + 1, message: 'Invalid End Date or Time' });
                continue;
            }
            if (isNaN(nominationStartDate.getTime())) {
                errors.push({ row: i + 1, message: 'Invalid Nomination Start Date' });
                continue;
            }
            if (isNaN(nominationEndDate.getTime())) {
                errors.push({ row: i + 1, message: 'Invalid Nomination End Date' });
                continue;
            }

            // Ensure logical date ordering
            if (startDate > endDate) {
                errors.push({ row: i + 1, message: 'Start Date must be before or equal to End Date' });
                continue;
            }
            if (nominationStartDate > nominationEndDate) {
                errors.push({ row: i + 1, message: 'Nomination Start Date must be before or equal to Nomination End Date' });
                continue;
            }

            // Build the schedule document
            const scheduleData = {
                title,
                description: '', // no description in Excel, set empty
                startDate,
                endDate,
                location,
                coaCapacity: coa,
                picCapacity: pic,
                othersCapacity: others,
                nominationStartDate,
                nominationEndDate,
                createdBy: req.user._id,
                status: 'draft', // default
            };

            // Try to save – collect errors per row
            try {
                const schedule = await TrainingSchedule.create(scheduleData);
                createdSchedules.push(schedule);
            } catch (err) {
                errors.push({ row: i + 1, message: err.message });
            }
        }

        // Return summary
        res.status(201).json({
            message: `Bulk upload completed. ${createdSchedules.length} schedules created, ${errors.length} errors.`,
            createdSchedules,
            errors,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};