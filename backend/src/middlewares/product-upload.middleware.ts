import multer, { StorageEngine } from 'multer';
import path from 'path';
import fs from 'fs';

// Setup multer storage for product images
const uploadDir = path.join(__dirname, '../../uploads/images');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage: StorageEngine = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const rawName = path.basename(file.originalname, ext);
        // Sanitize filename: replace spaces and unsafe chars
        const name = rawName.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-_\.]/g, '');
        cb(null, `${name}-${uniqueSuffix}${ext}`);
    },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Allow only image files
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed (JPEG, PNG, GIF, WebP)'));
    }
};

export const productUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit per file
    },
});
