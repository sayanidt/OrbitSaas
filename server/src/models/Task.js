import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: '' },
    status: { type: String, enum: ['Todo', 'In Progress', 'In Review', 'Done'], default: 'Todo' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dueDate: { type: Date },
    startDate: { type: Date }, // Asana-like start date limits
    completedAt: { type: Date, default: null }, // Tracking when exactly a task finishes
    parentTaskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null }, // Subtasks support
    dependentOnTasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }], // Blocked By
    blockingTasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }], // Blocking
    collaborators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Notify these users on change
    tags: [{ type: String }],
    customFields: { type: Map, of: mongoose.Schema.Types.Mixed, default: {} }, // Dynamic task values according to Tenant schema
    sectionId: { type: String, default: 'Default' }, // Asana grouping mechanism within a board/list
    timeTracking: {
        estimatedMinutes: { type: Number, default: 0 },
        loggedMinutes: { type: Number, default: 0 },
        logs: [{
            userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            minutes: Number,
            date: { type: Date, default: Date.now },
            description: String
        }]
    },
    attachments: [{
        name: String,
        url: String,
        uploadedAt: { type: Date, default: Date.now }
    }],
    comments: [{
        text: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
