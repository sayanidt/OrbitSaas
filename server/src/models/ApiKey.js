import mongoose from 'mongoose';

const apiKeySchema = new mongoose.Schema({
    name: { type: String, required: true },
    key: { type: String, required: true, unique: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lastUsedAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('ApiKey', apiKeySchema);
