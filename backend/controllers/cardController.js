import Employee from '../models/Employee.js';
import puppeteer from 'puppeteer';
import { sendResponse } from '../utils/responseHandler.js';
import AdmZip from 'adm-zip';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ---------- Helpers ----------
const getLogoDataUri = () => {
    try {
        const logoPath = path.join(__dirname, '../../training-frontend/src/assets/logo.svg');
        if (fs.existsSync(logoPath)) {
            const svg = fs.readFileSync(logoPath, 'utf-8');
            const base64 = Buffer.from(svg).toString('base64');
            return `data:image/svg+xml;base64,${base64}`;
        }
        return null;
    } catch (err) {
        console.error('Failed to load logo:', err);
        return null;
    }
};

const logoDataUri = getLogoDataUri();

// 🔥 Helper: read employee photo and return data URI
const getPhotoDataUri = (photoPath) => {
    if (!photoPath) return null;
    try {
        const absolutePath = path.isAbsolute(photoPath)
            ? photoPath
            : path.join(process.cwd(), photoPath);
        if (fs.existsSync(absolutePath)) {
            const fileBuffer = fs.readFileSync(absolutePath);
            const mimeType = path.extname(absolutePath).toLowerCase() === '.png'
                ? 'image/png'
                : 'image/jpeg';
            const base64 = fileBuffer.toString('base64');
            return `data:${mimeType};base64,${base64}`;
        }
        return null;
    } catch (err) {
        console.error('Failed to read photo:', err);
        return null;
    }
};

const generateQR = async (text) => {
    try {
        return await QRCode.toDataURL(text, { width: 80, margin: 1 });
    } catch (err) {
        console.error('QR generation failed:', err);
        return null;
    }
};

// ---------- Card HTML builders (now accept photoDataUri and trainingType) ----------

// Vertical card – for COA training
const buildVerticalCardHTML = (emp, latestTraining, qrImg, logoHtml, photoDataUri) => {
    const dob = new Date(emp.dob).toLocaleDateString('en-GB');
    const fullName = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
    const coaNumber = emp.coaNumber || 'N/A';

    // Background color based on employee type
    let cardBg = '#ffffff';
    const empType = emp.employeeType || 'Employee';
    if (empType === 'Employee') cardBg = '#ffffff';
    else if (empType === 'Contractor') cardBg = '#e6f0fa';
    else if (empType === 'Other') cardBg = '#e8f5e9';

    // Photo placeholder: either actual photo or a styled div with message
    let photoHtml = '';
    if (photoDataUri) {
        photoHtml = `<img src="${photoDataUri}" alt="Photo" />`;
    } else {
        photoHtml = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#f0f0f0;color:#999;font-size:12px;text-align:center;padding:5px;">Photo<br>not<br>uploaded</div>`;
    }

    return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><style>
        body { font-family: Arial, sans-serif; background-color: #ffffff; display: flex; justify-content: center; padding: 20px; margin: 0; }
        .card-container { width: 400px; background-color: ${cardBg}; border: 1px solid #1a4da1; padding: 10px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); border-radius: 4px; }
        .header { display: flex; align-items: center; justify-content: center; margin-bottom: 12px; color: #1a4da1; gap: 10px; }
        .header h2 { margin: 0; font-size: 18px; }
        .table-container { width: 100%; border-collapse: collapse; font-size: 13px; background-color: #fff; }
        .table-container th, .table-container td { border: 1px solid #1a4da1; padding: 5px 8px; text-align: left; }
        .bg-green { background-color: #90ee90; text-align: center !important; font-weight: bold; color: #000; }
        .photo-cell { width: 100px; height: 120px; text-align: center; vertical-align: middle; padding: 0 !important; }
        .photo-cell > * { width: 100%; height: 100%; object-fit: cover; }
        .footer-text { font-size: 10px; text-align: center; margin-top: 10px; font-weight: bold; }
        .doc-ref { font-size: 8px; display: flex; justify-content: space-between; margin-top: 5px; }
        .qr-section { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 10px; background: #fff; padding: 5px; border: 1px solid #1a4da1; border-radius: 2px; }
    </style></head>
    <body>
        <div class="card-container">
            <div class="header">${logoHtml}<h2>Maha Mumbai Metro</h2></div>
            <table class="table-container">
                <tr><td colspan="3" class="bg-green">Certificate of Authorization (COA)</td></tr>
                <tr>
                    <td style="font-weight: bold; width: 35%;">Name</td>
                    <td>${fullName}</td>
                    <td style="font-weight: bold; width: 25%; text-align: center;">COA No<br/>${coaNumber}</td>
                </tr>
                <tr>
                    <td style="font-weight: bold;">Contractor</td><td>${emp.contractorName || ''}</td>
                    <td rowspan="6" class="photo-cell">${photoHtml}</td>
                </tr>
                <tr><td style="font-weight: bold;">Job Title</td><td>${emp.designation || ''}</td></tr>
                <tr><td style="font-weight: bold;">Work Location</td><td>${emp.workLocation || ''}</td></tr>
                <tr><td style="font-weight: bold;">Date of Birth</td><td>${dob}</td></tr>
                <tr><td style="font-weight: bold;">Blood Group</td><td>${emp.bloodGroup || '-'}</td></tr>
                <tr><td style="font-weight: bold;">Contact No.</td><td>${emp.contactNumber || ''}</td></tr>
            </table>
            <table class="table-container" style="margin-top: -1px;">
                <tr>
                    <td class="bg-green" style="width: 33%;">Briefing Date</td>
                    <td class="bg-green" style="width: 33%;">Valid Upto</td>
                    <td class="bg-green" style="width: 34%;">Issuing Authority</td>
                </tr>
                <tr>
                    <td style="height: 40px; text-align: center;">${latestTraining.trainingDate ? new Date(latestTraining.trainingDate).toLocaleDateString('en-GB') : ''}</td>
                    <td style="height: 40px; text-align: center;">${latestTraining.validUpto ? new Date(latestTraining.validUpto).toLocaleDateString('en-GB') : ''}</td>
                    <td style="height: 40px; text-align: center;">${latestTraining.authorityName || ''}</td>
                </tr>
            </table>
            <div class="qr-section">
                ${qrImg}
                <div style="font-size: 11px; font-weight: bold; color: #1a4da1;">Scan QR to verify digital card authenticity</div>
            </div>
            <div class="footer-text">
                Only for the use on MMMOCL-Line2A /Line7 and Charkop Depot<br>
                <span style="font-size: 8px; font-weight: normal;">*This card does not entitle the holder to travel free on the Metro train.</span>
            </div>
            <div class="doc-ref">
                <span>D-OP-SFT-F-043_CERTIFICATE OF AUTHORIZATION</span><span>Page 01 of 02</span>
            </div>
        </div>
    </body>
    </html>
    `;
};

// Horizontal card – for PIC training
const buildHorizontalCardHTML = (emp, latestTraining, qrImg, logoHtml, photoDataUri) => {
    const dob = new Date(emp.dob).toLocaleDateString('en-GB');
    const fullName = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
    const coaNumber = emp.coaNumber || 'N/A';

    let cardBg = '#ffffff';
    const empType = emp.employeeType || 'Employee';
    if (empType === 'Employee') cardBg = '#ffffff';
    else if (empType === 'Contractor') cardBg = '#e6f0fa';
    else if (empType === 'Other') cardBg = '#e8f5e9';

    // Photo placeholder
    let photoHtml = '';
    if (photoDataUri) {
        photoHtml = `<img src="${photoDataUri}" alt="Photo" />`;
    } else {
        photoHtml = `<div style="width:140px;height:160px;display:flex;align-items:center;justify-content:center;background:#f0f0f0;color:#999;font-size:12px;text-align:center;padding:5px;border-radius:4px;">Photo<br>not<br>uploaded</div>`;
    }

    return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"><style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; background: #fff; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; padding: 20px; }
        .card-container {
            width: 780px;
            background-color: ${cardBg};
            border: 2px solid #1a4da1;
            border-radius: 8px;
            padding: 15px 20px;
            box-shadow: 0 6px 12px rgba(0,0,0,0.15);
        }
        .header {
            display: flex;
            align-items: center;
            justify-content: center;
            color: #1a4da1;
            margin-bottom: 12px;
            font-size: 20px;
            font-weight: bold;
            border-bottom: 2px solid #1a4da1;
            padding-bottom: 8px;
        }
        .header h2 { margin: 0; font-size: 22px; }
        .main-row {
            display: flex;
            gap: 20px;
            margin-bottom: 12px;
        }
        .photo-col {
            flex: 0 0 160px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #f0f0f0;
            border: 1px solid #1a4da1;
            border-radius: 4px;
            padding: 10px;
            min-height: 180px;
        }
        .photo-col img {
            width: 140px;
            height: 160px;
            object-fit: cover;
            border-radius: 4px;
            background: #e0e0e0;
        }
        .photo-col .label {
            margin-top: 6px;
            font-size: 11px;
            font-weight: bold;
            color: #1a4da1;
        }
        .details-col {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        .details-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }
        .details-table td {
            padding: 4px 6px;
            border: 1px solid #1a4da1;
        }
        .details-table .label {
            font-weight: bold;
            background: #eef3fc;
            width: 35%;
        }
        .details-table .coa-number {
            text-align: center;
            font-weight: bold;
            background: #1a4da1;
            color: #fff;
            font-size: 14px;
        }
        .details-table .coa-number span {
            display: block;
            font-size: 16px;
            margin-top: 2px;
        }
        .validity-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
            margin-top: 2px;
        }
        .validity-table td {
            border: 1px solid #1a4da1;
            padding: 6px 8px;
            text-align: center;
        }
        .validity-table .bg-green {
            background: #90ee90;
            font-weight: bold;
        }
        .qr-section {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 15px;
            margin-top: 10px;
            padding: 8px 12px;
            border-top: 1px solid #1a4da1;
        }
        .qr-section .qr-text {
            font-size: 11px;
            font-weight: bold;
            color: #1a4da1;
        }
        .footer-text {
            font-size: 10px;
            text-align: center;
            margin-top: 8px;
            font-weight: bold;
        }
        .footer-text span {
            font-weight: normal;
            font-size: 9px;
        }
        .doc-ref {
            font-size: 8px;
            display: flex;
            justify-content: space-between;
            margin-top: 4px;
            color: #333;
        }
    </style></head>
    <body>
        <div class="card-container">
            <div class="header">
                ${logoHtml}<h2>Maha Mumbai Metro</h2>
            </div>

            <div class="main-row">
                <div class="photo-col">
                    ${photoHtml}
                    <div class="label">PIC</div>
                </div>

                <div class="details-col">
                    <table class="details-table">
                        <tr>
                            <td colspan="2" style="background:#1a4da1; color:#fff; text-align:center; font-weight:bold; font-size:16px;">
                                Certificate of Authorization (COA)
                            </td>
                        </tr>
                        <tr>
                            <td class="label">Name</td>
                            <td>${fullName}</td>
                        </tr>
                        <tr>
                            <td class="label">COA No.</td>
                            <td><strong>${coaNumber}</strong></td>
                        </tr>
                        <tr>
                            <td class="label">Contractor</td>
                            <td>${emp.contractorName || ''}</td>
                        </tr>
                        <tr>
                            <td class="label">Job Title</td>
                            <td>${emp.designation || ''}</td>
                        </tr>
                        <tr>
                            <td class="label">Work Location</td>
                            <td>${emp.workLocation || ''}</td>
                        </tr>
                        <tr>
                            <td class="label">Date of Birth</td>
                            <td>${dob}</td>
                        </tr>
                        <tr>
                            <td class="label">Blood Group</td>
                            <td>${emp.bloodGroup || '-'}</td>
                        </tr>
                        <tr>
                            <td class="label">Contact No.</td>
                            <td>${emp.contactNumber || ''}</td>
                        </tr>
                    </table>
                </div>
            </div>

            <table class="validity-table">
                <tr>
                    <td class="bg-green" style="width:33%;">Briefing Date</td>
                    <td class="bg-green" style="width:33%;">Valid Upto</td>
                    <td class="bg-green" style="width:34%;">Issuing Authority</td>
                </tr>
                <tr>
                    <td>${latestTraining.trainingDate ? new Date(latestTraining.trainingDate).toLocaleDateString('en-GB') : ''}</td>
                    <td>${latestTraining.validUpto ? new Date(latestTraining.validUpto).toLocaleDateString('en-GB') : ''}</td>
                    <td>${latestTraining.authorityName || ''}</td>
                </tr>
            </table>

            <div class="qr-section">
                ${qrImg}
                <div class="qr-text">Scan QR to verify digital card authenticity</div>
            </div>

            <div class="footer-text">
                Only for the use on MMMOCL-Line2A /Line7 and Charkop Depot<br>
                <span>*This card does not entitle the holder to travel free on the Metro train.</span>
            </div>
            <div class="doc-ref">
                <span>D-OP-SFT-F-043_CERTIFICATE OF AUTHORIZATION</span>
                <span>Page 01 of 02</span>
            </div>
        </div>
    </body>
    </html>
    `;
};

// ---------- CONTROLLERS ----------

export const getCardByCOA = async (req, res) => {
    try {
        const { coa } = req.params;
        const employee = await Employee.findOne({
            $expr: { $eq: [ { $toString: "$coaNumber" }, coa ] }
        });
        if (!employee) {
            return sendResponse(res, 404, false, [], ['Card not found']);
        }
        return sendResponse(res, 200, true, employee);
    } catch (error) {
        return sendResponse(res, 500, false, [], [error.message]);
    }
};

export const downloadCOACard = async (req, res) => {
    try {
        const { employeeId } = req.params;
        const employee = await Employee.findOne({
            _id: employeeId,
            nominator: req.user._id
        });
        if (!employee) return sendResponse(res, 404, false, [], ['Employee not found or unauthorized']);

        const isIssued = employee.trainingHistory.some(th => th.status === 'Card Issued');
        if (!isIssued) return sendResponse(res, 400, false, [], ['Card has not been issued by Security yet']);

        // Get the latest validity entry to determine training type
        const latestValidity = employee.validity?.[employee.validity.length - 1] || {};
        const trainingType = latestValidity.trainingType || 'COA'; // default to COA

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const cardUrl = `${frontendUrl}/card/${employee.coaNumber}`;
        const qrDataUri = await generateQR(cardUrl);
        const qrImg = qrDataUri ? `<img src="${qrDataUri}" width="60" height="60" alt="QR Code"/>` : '';
        const logoHtml = logoDataUri
            ? `<img src="${logoDataUri}" alt="Logo" style="height: 50px; width: auto; margin-right: 10px;" />`
            : '';

        const photoDataUri = getPhotoDataUri(employee.photo);

        // Choose card builder based on training type
        const isPIC = trainingType === 'PIC';
        const html = isPIC
            ? buildHorizontalCardHTML(employee, latestValidity, qrImg, logoHtml, photoDataUri)
            : buildVerticalCardHTML(employee, latestValidity, qrImg, logoHtml, photoDataUri);

        const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 60000 });

        const pdfOptions = {
            format: 'A4',
            printBackground: true,
            landscape: isPIC, // PIC cards are horizontal → landscape
            margin: isPIC
                ? { top: '10px', left: '10px', bottom: '10px', right: '10px' }
                : { top: '20px', left: '20px', bottom: '20px', right: '20px' }
        };

        const pdfBuffer = await page.pdf(pdfOptions);
        await browser.close();

        const coaNumber = employee.coaNumber || 'N/A';
        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="Card_${coaNumber}.pdf"`,
            'Content-Length': pdfBuffer.length
        });
        return res.send(pdfBuffer);
    } catch (error) {
        console.error('PDF generation error:', error);
        return res.status(500).json({ success: false, data: [], errors: [error.message] });
    }
};

export const downloadScheduleCardsZip = async (req, res) => {
    try {
        const { scheduleId } = req.params;
        const employees = await Employee.find({
            "trainingHistory.scheduleId": scheduleId,
            "trainingHistory.status": 'Card Issued'
        });

        if (employees.length === 0) {
            return res.status(404).json({ success: false, errors: ['No issued cards found for this schedule'] });
        }

        // Determine training type from the schedule itself (we need the schedule)
        const Schedule = (await import('../models/Schedule.js')).default;
        const schedule = await Schedule.findById(scheduleId);
        const trainingType = schedule?.type || 'COA'; // default to COA

        const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
        const page = await browser.newPage();
        const zip = new AdmZip();
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const logoHtml = logoDataUri
            ? `<img src="${logoDataUri}" alt="Logo" style="height: 50px; width: auto; margin-right: 10px;" />`
            : '';

        const isPIC = trainingType === 'PIC';

        for (const emp of employees) {
            const latestValidity = emp.validity?.[emp.validity.length - 1] || {};
            const cardUrl = `${frontendUrl}/card/${emp.coaNumber}`;
            const qrDataUri = await generateQR(cardUrl);
            const qrImg = qrDataUri ? `<img src="${qrDataUri}" width="60" height="60" alt="QR Code"/>` : '';
            const photoDataUri = getPhotoDataUri(emp.photo);

            const html = isPIC
                ? buildHorizontalCardHTML(emp, latestValidity, qrImg, logoHtml, photoDataUri)
                : buildVerticalCardHTML(emp, latestValidity, qrImg, logoHtml, photoDataUri);

            await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 60000 });

            const pdfOptions = {
                format: 'A4',
                printBackground: true,
                landscape: isPIC,
                margin: isPIC
                    ? { top: '10px', left: '10px', bottom: '10px', right: '10px' }
                    : { top: '20px', left: '20px', bottom: '20px', right: '20px' }
            };

            const pdfBuffer = await page.pdf(pdfOptions);
            const fullName = emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim();
            const fileName = `${emp.coaNumber || 'N/A'}_${fullName.replace(/\s+/g, '_')}.pdf`;
            zip.addFile(fileName, pdfBuffer);
        }

        await browser.close();
        const zipBuffer = zip.toBuffer();
        res.set({
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="Cards_Schedule_${scheduleId}.zip"`,
            'Content-Length': zipBuffer.length
        });
        return res.send(zipBuffer);
    } catch (error) {
        console.error('ZIP generation error:', error);
        if (!res.headersSent) {
            return res.status(500).json({ success: false, errors: [error.message] });
        }
    }
};