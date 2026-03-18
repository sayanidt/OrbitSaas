import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Completed', 'On Hold'], default: 'Active' },
    dueDate: { type: Date },
    startDate: { type: Date }, // Asana-like Start Date
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPrivate: { type: Boolean, default: false }, // Asana Private Projects
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Project Members/Collaborators
    customFields: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} }, // Custom field key-values
    archived: { type: Boolean, default: false },
    statusUpdates: [{
        text: String,
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now },
        statusColor: { type: String, enum: ['On Track', 'At Risk', 'Off Track', 'Complete'], default: 'On Track' }
    }]
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
