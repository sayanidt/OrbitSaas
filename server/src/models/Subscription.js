import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true, unique: true },
    plan: { type: String, enum: ['Free', 'Basic', 'Premium', 'Enterprise'], default: 'Free' },
    status: { type: String, enum: ['Active', 'Canceled', 'PastDue'], default: 'Active' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date }
}, { timestamps: true });

export default mongoose.model('Subscription', subscriptionSchema);
