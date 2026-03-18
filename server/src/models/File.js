import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
    size: { type: Number, required: true },
    mimetype: { type: String, required: true },
    publicId: { type: String, default: null } // for Cloudinary/S3 reference
}, { timestamps: true });

export default mongoose.model('File', fileSchema);
