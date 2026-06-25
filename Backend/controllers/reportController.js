import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module'; // 1. Import createRequire

import Nomination from '../models/Nomination.js';
import Employee from '../models/Employee.js';
import Card from '../models/Card.js';

// 2. Construct the require function
const require = createRequire(import.meta.url);

// 3. Require archiver just like the old days
const archiver = require('archiver');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to get nominations for department head or nominator
const getNominationsForReport = async (user, deptId) => {
    let query = {};
    if (user.role === 'dept_head') {
        // Get all nominations of employees in that department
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
        const deptId = user.department; // for dept_head, or for nominator we ignore
        const nominations = await getNominationsForReport(user, deptId);

        if (!nominations.length) {
            return res.status(404).json({ message: 'No data found' });
        }

        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Training System';

        // 1. Consolidated sheet
        const wsConsolidated = workbook.addWorksheet('Consolidated');
        wsConsolidated.columns = [
            { header: 'Employee Name', key: 'name', width: 25 },
            { header: 'Department', key: 'dept', width: 20 },
            { header: 'Schedule', key: 'schedule', width: 30 },
            { header: 'Nominator', key: 'nominator', width: 20 },
            { header: 'Attendance', key: 'attendance', width: 15 },
        ];

        // 2. Present sheet
        const wsPresent = workbook.addWorksheet('Present');
        wsPresent.columns = [
            { header: 'Employee Name', key: 'name', width: 25 },
            { header: 'Department', key: 'dept', width: 20 },
            { header: 'Schedule', key: 'schedule', width: 30 },
            { header: 'Nominator', key: 'nominator', width: 20 },
        ];

        // 3. Absent sheet (with red fill)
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
                // Color cells red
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

        const archive = archiver.create('zip', {
            zlib: { level: 9 },
        });

        archive.on('error', (err) => {
            throw err;
        });

        res.setHeader('Content-Type', 'application/zip');
        res.setHeader(
            'Content-Disposition',
            'attachment; filename=cards.zip'
        );

        archive.pipe(res);

        const pdfPromises = nominations.map(
            (nom) =>
                new Promise((resolve, reject) => {
                    const card = nom.cardId;
                    const emp = nom.employee;

                    if (!card || !emp) {
                        resolve();
                        return;
                    }

                    const pdfName = `Card-Of-${emp.firstName}-${emp.lastName}.pdf`;

                    const doc = new PDFDocument({
                        size: 'A4',
                        margin: 50,
                    });

                    const buffers = [];

                    doc.on('data', (chunk) => buffers.push(chunk));

                    doc.on('end', () => {
                        const pdfBuffer = Buffer.concat(buffers);

                        archive.append(pdfBuffer, {
                            name: pdfName,
                        });

                        resolve();
                    });

                    doc.on('error', reject);

                    // PDF Content
                    doc.fontSize(20).text('Security Card', {
                        align: 'center',
                    });

                    doc.moveDown();

                    doc.fontSize(12);
                    doc.text(`Name: ${card.name}`);
                    doc.text(
                        `Contractor: ${card.contractorName || 'N/A'}`
                    );
                    doc.text(`Job Title: ${card.jobTitle}`);
                    doc.text(`Work Location: ${card.workLocation}`);
                    doc.text(
                        `Date of Birth: ${
                            card.dateOfBirth
                                ? new Date(card.dateOfBirth).toDateString()
                                : 'N/A'
                        }`
                    );
                    doc.text(
                        `Blood Group: ${card.bloodGroup || 'N/A'}`
                    );
                    doc.text(`Contact: ${card.contactNumber}`);

                    doc.text(
                        `Issued On: ${
                            card.issuedOn
                                ? new Date(card.issuedOn).toDateString()
                                : 'N/A'
                        }`
                    );

                    doc.text(
                        `Validity: ${card.validityMonths || 'N/A'} months`
                    );

                    doc.moveDown();

                    doc.fontSize(10).text(
                        'Issued by Security Department',
                        {
                            align: 'center',
                        }
                    );

                    doc.end();
                })
        );

        await Promise.all(pdfPromises);

        await archive.finalize();
    } catch (error) {
        console.error(error);

        if (!res.headersSent) {
            res.status(500).json({
                message: error.message,
            });
        }
    }
};