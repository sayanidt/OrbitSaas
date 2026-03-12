import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
    name: { type: String, required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null }, // Null means global role like Super Admin
    permissions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Permission' }]
}, { timestamps: true });

export default mongoose.model('Role', roleSchema);
