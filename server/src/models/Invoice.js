import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    invoiceId: { type: String, required: true }, // Internal or Stripe Invoice ID
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['paid', 'open', 'void', 'uncollectible'], default: 'open' },
    invoicePdfUrl: { type: String },
    periodStart: { type: Date },
    periodEnd: { type: Date }
}, { timestamps: true });

export default mongoose.model('Invoice', invoiceSchema);
