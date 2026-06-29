import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import AdmZip from 'adm-zip';

import Nomination from '../models/Nomination.js';
import Employee from '../models/Employee.js';
import Card from '../models/Card.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to get nominations for department head or nominator
const getNominationsForReport = async (user, deptId) => {
    let query = {};
    if (user.role === 'dept_head') {
        const employees = await Employee.find({ department: deptId }).select('_id');
        const empIds = employees.map(e => e._id);
        query = { employee: { $in: empIds } };
    } else if (user.role === 'nominator') {
        query = { nominatedBy: user._id };
    } else {
        throw new Error('Unauthorized');
    }
    const nominations = await Nomination.find(query)
        .populate('employee')
        .populate('schedule')
        .populate('nominatedBy', 'name');
    return nominations;
};

// Download Excel report for attendance
export const downloadAttendanceReport = async (req, res) => {
    try {
        const user = req.user;
        const deptId = user.department;
        const nominations = await getNominationsForReport(user, deptId);

        if (!nominations.length) {
            return res.status(404).json({ message: 'No data found' });
        }

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Training System';

        const wsConsolidated = workbook.addWorksheet('Consolidated');
        wsConsolidated.columns = [
            { header: 'Employee Name', key: 'name', width: 25 },
            { header: 'Department', key: 'dept', width: 20 },
            { header: 'Schedule', key: 'schedule', width: 30 },
            { header: 'Nominator', key: 'nominator', width: 20 },
            { header: 'Attendance', key: 'attendance', width: 15 },
        ];

        const wsPresent = workbook.addWorksheet('Present');
        wsPresent.columns = [
            { header: 'Employee Name', key: 'name', width: 25 },
            { header: 'Department', key: 'dept', width: 20 },
            { header: 'Schedule', key: 'schedule', width: 30 },
            { header: 'Nominator', key: 'nominator', width: 20 },
        ];

        const wsAbsent = workbook.addWorksheet('Absent');
        wsAbsent.columns = [
            { header: 'Employee Name', key: 'name', width: 25 },
            { header: 'Department', key: 'dept', width: 20 },
            { header: 'Schedule', key: 'schedule', width: 30 },
            { header: 'Nominator', key: 'nominator', width: 20 },
        ];

        for (const nom of nominations) {
            const emp = nom.employee;
            if (!emp) continue;
            const deptName = emp.department ? (await emp.populate('department')).department?.name || '' : '';
            const scheduleTitle = nom.schedule?.title || '';
            const nominatorName = nom.nominatedBy?.name || '';
            const attendance = nom.attendanceStatus || 'Not marked';

            const rowData = {
                name: `${emp.firstName} ${emp.lastName}`,
                dept: deptName,
                schedule: scheduleTitle,
                nominator: nominatorName,
                attendance: attendance,
            };

            wsConsolidated.addRow(rowData);

            if (attendance === 'present') {
                wsPresent.addRow(rowData);
            } else if (attendance === 'absent') {
                const row = wsAbsent.addRow(rowData);
                row.eachCell(cell => {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: 'FFFF0000' },
                    };
                    cell.font = { color: { argb: 'FFFFFFFF' } };
                });
            }
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=attendance_report.xlsx');
        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const downloadCardsZip = async (req, res) => {
    try {
        const user = req.user;
        const deptId = user.department;

        let nominations;

        if (user.role === 'dept_head') {
            const employees = await Employee.find({ department: deptId }).select('_id');
            const empIds = employees.map(e => e._id);

            nominations = await Nomination.find({
                employee: { $in: empIds },
                cardIssued: true,
            })
                .populate('employee')
                .populate('cardId');
        } else if (user.role === 'nominator') {
            nominations = await Nomination.find({
                nominatedBy: user._id,
                cardIssued: true,
            })
                .populate('employee')
                .populate('cardId');
        } else {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (!nominations.length) {
            return res.status(404).json({
                message: 'No cards found to download',
            });
        }

        const zip = new AdmZip();

        const pdfPromises = nominations.map(
            (nom) =>
                new Promise((resolve, reject) => {
                    const card = nom.cardId;
                    const emp = nom.employee;

                    if (!card || !emp) {
                        resolve();
                        return;
                    }

                    const pdfName = `COA_${emp.firstName}_${emp.lastName}.pdf`;
                    const doc = new PDFDocument({
                        size: 'A4',
                        margin: 40,
                    });

                    const buffers = [];
                    doc.on('data', (chunk) => buffers.push(chunk));
                    doc.on('end', () => {
                        const pdfBuffer = Buffer.concat(buffers);
                        zip.addFile(pdfName, pdfBuffer);
                        resolve();
                    });
                    doc.on('error', reject);

                    // --- PDF DRAWING LOGIC (Maha Mumbai Metro COA Format) ---
                    const startX = 50;
                    let y = 50;
                    const cardWidth = 450;

                    // Draw main outer bounding box
                    doc.rect(startX, y, cardWidth, 580).stroke();

                    // Header Area
                    doc.fontSize(16).text('Maha Mumbai Metro', startX, y + 25, { width: cardWidth, align: 'center' });
                    y += 70;

                    // Certificate of Authorization Title (Green Background)
                    doc.fillColor('#A9DFBF').rect(startX, y, cardWidth, 25).fillAndStroke();
                    doc.fillColor('black').fontSize(12).font('Helvetica-Bold')
                        .text('Certificate of Authorization (COA)', startX, y + 7, { width: cardWidth, align: 'center' });
                    y += 25;

                    // Grid Configurations
                    doc.font('Helvetica').fontSize(11);
                    const col1W = 120; // Labels
                    const col2W = 180; // Values
                    const col3W = 150; // Photo / COA No
                    const rowH = 25;

                    const drawRow = (label, value) => {
                        // Label Cell
                        doc.rect(startX, y, col1W, rowH).stroke();
                        doc.font('Helvetica-Bold').text(label, startX + 5, y + 7);
                        // Value Cell
                        doc.rect(startX + col1W, y, col2W, rowH).stroke();
                        doc.font('Helvetica').text(value || '', startX + col1W + 5, y + 7);
                    };

                    // Row 1: Name and COA No Box
                    drawRow('Name', `${emp.firstName} ${emp.lastName}`);
                    doc.rect(startX + col1W + col2W, y, col3W, rowH).stroke();
                    doc.font('Helvetica-Bold').text('COA No:', startX + col1W + col2W + 5, y + 7);
                    y += rowH;

                    // Rows 2-8 Definitions
                    const formatDOB = emp.dateOfBirth ? new Date(emp.dateOfBirth).toLocaleDateString('en-GB') : '';
                    const fields = [
                        { label: 'Contractor', value: emp.contractorName || card.contractorName || '' },
                        { label: 'Job Title', value: emp.jobTitle || card.jobTitle || '' },
                        { label: 'Work Location', value: emp.workLocation || card.workLocation || '' },
                        { label: 'Date of Birth', value: formatDOB },
                        { label: 'Blood Group', value: emp.bloodGroup || card.bloodGroup || '' },
                        { label: 'Contact No.', value: emp.phone || card.contactNumber || '' },
                        { label: 'Valid Form', value: '' } // Copied typo from image
                    ];

                    const photoStartY = y;

                    // Draw left and middle columns
                    fields.forEach(f => {
                        drawRow(f.label, f.value);
                        y += rowH;
                    });

                    // Draw Photo Column (Spans Rows 2 through 8)
                    const photoHeight = rowH * 7;
                    doc.rect(startX + col1W + col2W, photoStartY, col3W, photoHeight).stroke();

                    // Photo Placeholder Logic
                    // Note: If you add HTTP fetching for `emp.photo` URL later, do it asynchronously before `new Promise`
                    doc.font('Helvetica').fillColor('gray');
                    doc.text('[ Photo Here ]', startX + col1W + col2W, photoStartY + (photoHeight / 2) - 5, { width: col3W, align: 'center' });
                    doc.fillColor('black');

                    // Briefing Table Header (Green Background)
                    doc.fillColor('#A9DFBF').rect(startX, y, cardWidth, 25).fillAndStroke();
                    doc.fillColor('black').font('Helvetica-Bold');

                    const bColW = cardWidth / 3;
                    doc.rect(startX, y, bColW, 25).stroke();
                    doc.text('Briefing Date', startX, y + 7, { width: bColW, align: 'center' });

                    doc.rect(startX + bColW, y, bColW, 25).stroke();
                    doc.text('Valid Upto', startX + bColW, y + 7, { width: bColW, align: 'center' });

                    doc.rect(startX + (bColW * 2), y, bColW, 25).stroke();
                    doc.text('Issuing Authority\nName/Signature', startX + (bColW * 2), y + 2, { width: bColW, align: 'center' });
                    y += 25;

                    // Empty Grid Rows for Briefings (6 rows)
                    const gridH = 22;
                    for (let i = 0; i < 6; i++) {
                        doc.rect(startX, y, bColW, gridH).stroke();
                        doc.rect(startX + bColW, y, bColW, gridH).stroke();
                        doc.rect(startX + (bColW * 2), y, bColW, gridH).stroke();
                        y += gridH;
                    }

                    // Footer Section
                    doc.rect(startX, y, cardWidth, 50).stroke();
                    doc.font('Helvetica-Bold').fontSize(9);
                    doc.text('Only for the use on MMMOCL-Line2A /Line7 and Charkop Depot', startX, y + 15, { width: cardWidth, align: 'center' });
                    doc.font('Helvetica').fontSize(8);
                    doc.text('*This card does not entitle the holder to travel free on the Metro train.', startX, y + 30, { width: cardWidth, align: 'center' });

                    doc.end();
                })
        );

        await Promise.all(pdfPromises);

        const zipBuffer = zip.toBuffer();

        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', 'attachment; filename=cards.zip');
        res.send(zipBuffer);

    } catch (error) {
        console.error(error);

        if (!res.headersSent) {
            res.status(500).json({
                message: error.message,
            });
        }
    }
};