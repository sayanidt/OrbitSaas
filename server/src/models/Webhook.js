import mongoose from 'mongoose';

const webhookSchema = new mongoose.Schema({
    name: { type: String, required: true },
    url: { type: String, required: true },
    eventTypes: [{ type: String, enum: ['task.created', 'task.updated', 'project.created', 'user.invited'] }],
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isActive: { type: Boolean, default: true },
    secretInfo: { type: String, default: '' } // for HMAC signing in production
}, { timestamps: true });

export default mongoose.model('Webhook', webhookSchema);
