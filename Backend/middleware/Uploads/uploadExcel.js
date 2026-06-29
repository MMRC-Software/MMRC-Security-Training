import multer from 'multer';

// Use memory storage – we need the buffer for XLSX parsing
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
    ];
    const extname = /\.(xlsx|xls)$/i.test(file.originalname);
    if (allowedTypes.includes(file.mimetype) || extname) {
        cb(null, true);
    } else {
        cb(new Error('Only Excel files (.xlsx, .xls) are allowed'), false);
    }
};

const uploadExcel = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

export default uploadExcel;