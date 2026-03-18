import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { protect, tenantScope } from '../middlewares/authMiddleware.js';
import File from '../models/File.js';
import Tenant from '../models/Tenant.js';
import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';

const router = express.Router();

// Attempt to configure Cloudinary. Will use local disk fallback if disabled
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'mock',
    api_key: process.env.CLOUDINARY_API_KEY || 'mock',
    api_secret: process.env.CLOUDINARY_API_SECRET || 'mock'
});

const uploadDir = process.env.VERCEL || process.env.VERCEL_ENV ? '/tmp/uploads/' : 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Memory storage for streaming to Cloudinary or handling local fallback efficiently
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB per single file
});

const uploadToCloudinary = (buffer, filename) => {
    return new Promise((resolve, reject) => {
        const cld_upload_stream = cloudinary.uploader.upload_stream(
            { resource_type: "auto", public_id: filename },
            (error, result) => {
                if (result) {
                    resolve(result);
                } else {
                    reject(error);
                }
            }
        );
        streamifier.createReadStream(buffer).pipe(cld_upload_stream);
    });
};

router.post('/', protect, tenantScope, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

        // 1. Enforce Storage Limits Contextually via Tenant
        const tenant = await Tenant.findById(req.user.tenantId);
        const tenantLimit = tenant.subscription?.plan === 'Free' ? 1 * 1024 * 1024 * 1024 : 10 * 1024 * 1024 * 1024; // 1GB vs 10GB
        
        if (tenant.usage.storageUsedBytes + req.file.size > tenantLimit) {
            return res.status(403).json({ message: 'Upload rejected: Tenant storage limit exceeded for your active billing plan.' });
        }

        let fileUrl = '';
        let publicId = null;

        // 2. Attempt Cloudinary Stream
        try {
            if (process.env.CLOUDINARY_API_KEY) {
                const result = await uploadToCloudinary(req.file.buffer, `${req.user.tenantId}-${Date.now()}`);
                fileUrl = result.secure_url;
                publicId = result.public_id;
            } else {
                throw new Error("Cloudinary Missing Keys");
            }
        } catch (cloudErr) {
            // 3. Fallback locally if AWS S3/Cloudinary keys are absent or failed
            console.warn("Cloudinary upload routed to local disk fallback.");
            const localFileName = `${req.user.tenantId}-${Date.now()}-${req.file.originalname}`;
            const localPath = path.join(uploadDir, localFileName);
            fs.writeFileSync(localPath, req.file.buffer);
            fileUrl = `${req.protocol}://${req.get('host')}/uploads/${localFileName}`;
            publicId = localFileName;
        }

        // 4. Save metadata map securely
        const newFile = await File.create({
            tenantId: req.user.tenantId,
            uploadedBy: req.user._id,
            name: req.file.originalname,
            url: fileUrl,
            size: req.file.size,
            mimetype: req.file.mimetype,
            publicId
        });

        // 5. Update Tenant's Global Storage Used Analytics map
        tenant.usage.storageUsedBytes += req.file.size;
        await tenant.save();

        res.status(201).json({
            message: 'File extracted & hosted successfully',
            file: {
                id: newFile._id,
                name: newFile.name,
                url: newFile.url,
                size: newFile.size,
                mimetype: newFile.mimetype
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error processing file extraction' });
    }
});

router.get('/', protect, tenantScope, async (req, res) => {
    try {
        const files = await File.find({ tenantId: req.user.tenantId }).populate('uploadedBy', 'name').sort({ createdAt: -1 });
        
        // Also compute the usage limit
        const tenant = await Tenant.findById(req.user.tenantId);
        const storageLimit = tenant.subscription?.plan === 'Free' ? 1 * 1024 * 1024 * 1024 : 10 * 1024 * 1024 * 1024;
        
        res.json({
            files,
            usage: {
                usedBytes: tenant.usage.storageUsedBytes,
                limitBytes: storageLimit
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving system files' });
    }
});

router.delete('/:id', protect, tenantScope, async (req, res) => {
    try {
        const file = await File.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
        if (!file) return res.status(404).json({ message: 'File not found' });
        
        // Decrement Storage safely
        const tenant = await Tenant.findById(req.user.tenantId);
        tenant.usage.storageUsedBytes = Math.max(0, tenant.usage.storageUsedBytes - file.size);
        await tenant.save();
        
        await File.findByIdAndDelete(file._id);
        res.json({ message: 'File permanently destroyed' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting file' });
    }
});

export default router;
