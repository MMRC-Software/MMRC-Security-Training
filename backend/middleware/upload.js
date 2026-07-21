import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure upload directories exist
const uploadDir = 'uploads';
const photoDir = path.join(uploadDir, 'photos');
const aadharDir = path.join(uploadDir, 'aadhar');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(photoDir)) fs.mkdirSync(photoDir);
if (!fs.existsSync(aadharDir)) fs.mkdirSync(aadharDir);

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === 'photo') cb(null, photoDir);
        else if (file.fieldname === 'aadhar') cb(null, aadharDir);
        else cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Create unique filename: timestamp + original name
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, file.fieldname + '-' + unique + ext);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'photo') {
        if (file.mimetype.startsWith('image/')) return cb(null, true);
        cb(new Error('Photo must be an image'), false);
    } else if (file.fieldname === 'aadhar') {
        if (file.mimetype === 'application/pdf') return cb(null, true);
        cb(new Error('Aadhar must be a PDF'), false);
    } else {
        cb(null, true);
    }
};

export const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});