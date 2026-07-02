import TrainingSchedule from '../models/TrainingSchedule.js';
import XLSX from 'xlsx';

// --- Create Schedule ---
export const createSchedule = async (req, res) => {
    try {
        const { coaCapacity, picCapacity, othersCapacity, picTotalMarks, picPassingMarks, ...rest } = req.body;
        if ((coaCapacity || 0) + (picCapacity || 0) + (othersCapacity || 0) === 0) {
            return res.status(400).json({ message: 'At least one capacity must be greater than 0' });
        }
        const scheduleData = {
            ...rest,
            coaCapacity,
            picCapacity,
            othersCapacity,
            picTotalMarks: picTotalMarks || 100,
            picPassingMarks: picPassingMarks || 40,
            createdBy: req.user._id,
        };
        const schedule = await TrainingSchedule.create(scheduleData);
        res.status(201).json(schedule);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// --- Get all schedules ---
export const getSchedules = async (req, res) => {
    try {
        const schedules = await TrainingSchedule.find().sort({ startDate: 1 });
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Get schedule by ID ---
export const getScheduleById = async (req, res) => {
    try {
        const schedule = await TrainingSchedule.findById(req.params.id);
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        if (schedule.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        res.json(schedule);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Update Schedule ---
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

// --- Delete Schedule ---
export const deleteSchedule = async (req, res) => {
    try {
        const schedule = await TrainingSchedule.findById(req.params.id);
        if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
        if (schedule.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }
        await schedule.deleteOne();
        res.json({ message: 'Schedule removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// --- Bulk Upload Schedules from Excel (with PIC fields) ---
export const bulkUploadSchedules = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (rows.length < 2) {
            return res.status(400).json({ message: 'File must contain at least a header row and one data row' });
        }

        // Find the header row (looking for Srno, Training Name, Start Date)
        let headerRowIndex = -1;
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            if (row.every(cell => cell === '')) continue;
            const rowStr = row.map(cell => String(cell).toLowerCase().trim());
            if (rowStr.some(text => text.includes('srno')) &&
                rowStr.some(text => text.includes('training name')) &&
                rowStr.some(text => text.includes('start date'))) {
                headerRowIndex = i;
                break;
            }
        }

        if (headerRowIndex === -1) {
            return res.status(400).json({ message: 'Could not find header row with Srno, Training Name, and Start Date' });
        }

        const headerRow = rows[headerRowIndex];
        const colMap = {};
        headerRow.forEach((cell, idx) => {
            if (cell && typeof cell === 'string') {
                const normalized = cell.trim()
                    .replace(/\s+/g, ' ')
                    .replace(/[^a-zA-Z0-9 ]/g, '')
                    .toLowerCase();
                colMap[normalized] = idx;
            }
        });

        const getCell = (row, headerName) => {
            const normalizedKey = headerName
                .replace(/\s+/g, ' ')
                .replace(/[^a-zA-Z0-9 ]/g, '')
                .toLowerCase();
            const idx = colMap[normalizedKey];
            return idx !== undefined ? row[idx] : '';
        };

        const createdSchedules = [];
        const errors = [];

        for (let i = headerRowIndex + 1; i < rows.length; i++) {
            const row = rows[i];
            if (row.every(cell => cell === '')) continue;

            const srno = getCell(row, 'Srno').toString().trim();
            if (!srno) break;

            const title = getCell(row, 'Training Name').toString().trim();
            const startDateVal = getCell(row, 'Start Date');
            const startTimeVal = getCell(row, 'Start Time').toString().trim();
            const endDateVal = getCell(row, 'End Date');
            const endTimeVal = getCell(row, 'End Time').toString().trim();
            const nominationStartDateVal = getCell(row, 'Nomination Start Date');
            const nominationEndDateVal = getCell(row, 'Nomination End Time') || getCell(row, 'Nomination End Date');
            const location = getCell(row, 'Location').toString().trim();
            const coa = parseFloat(getCell(row, 'coa')) || 0;
            const pic = parseFloat(getCell(row, 'pic')) || 0;
            const others = parseFloat(getCell(row, 'others')) || 0;
            const picTotalMarks = parseFloat(getCell(row, 'PIC Total Marks')) || 100;
            const picPassingMarks = parseFloat(getCell(row, 'PIC Passing Marks')) || 40;

            // Validations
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

            // Combine date and time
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
                    date.setHours(0, 0, 0, 0);
                }
                return date;
            };

            const startDate = combineDateTime(startDateVal, startTimeVal);
            const endDate = combineDateTime(endDateVal, endTimeVal);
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
            if (startDate > endDate) {
                errors.push({ row: i + 1, message: 'Start Date must be before or equal to End Date' });
                continue;
            }
            if (nominationStartDate > nominationEndDate) {
                errors.push({ row: i + 1, message: 'Nomination Start Date must be before or equal to Nomination End Date' });
                continue;
            }

            // Create schedule
            const scheduleData = {
                title,
                description: '',
                startDate,
                endDate,
                location,
                coaCapacity: coa,
                picCapacity: pic,
                othersCapacity: others,
                nominationStartDate,
                nominationEndDate,
                picTotalMarks,
                picPassingMarks,
                createdBy: req.user._id,
                status: 'draft',
            };

            try {
                const schedule = await TrainingSchedule.create(scheduleData);
                createdSchedules.push(schedule);
            } catch (err) {
                errors.push({ row: i + 1, message: err.message });
            }
        }

        res.status(201).json({
            message: `Bulk upload completed. ${createdSchedules.length} schedules created, ${errors.length} errors.`,
            createdSchedules,
            errors,
        });
    } catch (error) {
        console.error('Bulk upload error:', error);
        res.status(500).json({ message: error.message });
    }
};