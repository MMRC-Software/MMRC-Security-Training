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
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        console.log('Total rows read:', rows.length);
        console.log('First 5 rows:', rows.slice(0, 5));

        if (rows.length < 2) {
            return res.status(400).json({ message: 'File must contain at least a header row and one data row' });
        }

        // ---------- 1. Find the header row ----------
        let headerRowIndex = -1;
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            // Skip empty rows
            if (row.every(cell => cell === '')) continue;
            // Check if this row contains the expected column headers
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

        console.log(`Header found at row index ${headerRowIndex}:`, rows[headerRowIndex]);

        // ---------- 2. Build column name → index map ----------
        const headerRow = rows[headerRowIndex];
        const colMap = {};
        headerRow.forEach((cell, idx) => {
            if (cell && typeof cell === 'string') {
                const trimmed = cell.trim();
                // Normalize: collapse spaces, remove non-alphanumeric (except spaces), lowercase
                const normalized = trimmed
                    .replace(/\s+/g, ' ')
                    .replace(/[^a-zA-Z0-9 ]/g, '')
                    .toLowerCase();
                colMap[normalized] = idx;
            }
        });

        console.log('Column map:', colMap);

        // Helper to get cell value by header name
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

        // ---------- 3. Process data rows ----------
        for (let i = headerRowIndex + 1; i < rows.length; i++) {
            const row = rows[i];
            // Skip completely empty rows
            if (row.every(cell => cell === '')) continue;

            const srno = getCell(row, 'Srno').toString().trim();
            if (!srno) break; // stop when Srno is empty

            const title = getCell(row, 'Training Name').toString().trim();
            const startDateVal = getCell(row, 'Start Date');
            const startTimeVal = getCell(row, 'Start Time').toString().trim();
            const endDateVal = getCell(row, 'End Date');
            const endTimeVal = getCell(row, 'End Time').toString().trim();
            const nominationStartDateVal = getCell(row, 'Nomination Start Date');
            // The header says "Nomination End Time" (not "Nomination End Date")
            const nominationEndDateVal = getCell(row, 'Nomination End Time') || getCell(row, 'Nomination End Date');
            const location = getCell(row, 'Location').toString().trim();
            const coa = parseFloat(getCell(row, 'coa')) || 0;
            const pic = parseFloat(getCell(row, 'pic')) || 0;
            const others = parseFloat(getCell(row, 'others')) || 0;

            // Log each row’s extracted data for debugging
            console.log(`Row ${i+1}:`, {
                srno,
                title,
                startDateVal,
                startTimeVal,
                endDateVal,
                endTimeVal,
                nominationStartDateVal,
                nominationEndDateVal,
                location,
                coa,
                pic,
                others
            });

            // ---------- Validations (unchanged) ----------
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

            // ---------- Date parsing (unchanged) ----------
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

            // ---------- Create schedule ----------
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

        // ---------- Summary ----------
        console.log(`Created ${createdSchedules.length} schedules, ${errors.length} errors`);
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