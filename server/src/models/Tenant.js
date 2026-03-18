import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    domain: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    profile: {
        description: { type: String, default: '' },
        contactEmail: { type: String, default: '' },
    },
    branding: {
        logo: { type: String, default: '' },
        primaryColor: { type: String, default: '#4f46e5' },
    },
    settings: {
        timezone: { type: String, default: 'UTC' },
        language: { type: String, default: 'en' },
    },
    customization: {
        theme: {
            primaryColor: { type: String, default: '#4f46e5' },
            secondaryColor: { type: String, default: '#10b981' },
            fontFamily: { type: String, default: 'Inter' },
            borderRadius: { type: String, default: '0.375rem' }
        },
        customFields: {
            tasks: [{
                fieldName: String,
                fieldType: { type: String, enum: ['text', 'number', 'date', 'boolean', 'select'], default: 'text' },
                options: [String],
                isRequired: { type: Boolean, default: false }
            }],
            projects: [{
                fieldName: String,
                fieldType: { type: String, enum: ['text', 'number', 'date', 'boolean', 'select'], default: 'text' },
                options: [String],
                isRequired: { type: Boolean, default: false }
            }]
        },
        workflows: {
            taskStages: {
                type: [{
                    name: String,
                    color: { type: String, default: '#6b7280' },
                    order: Number
                }],
                default: [
                    { name: 'To Do', color: '#6b7280', order: 1 },
                    { name: 'In Progress', color: '#3b82f6', order: 2 },
                    { name: 'Review', color: '#eab308', order: 3 },
                    { name: 'Done', color: '#22c55e', order: 4 }
                ]
            }
        }
    },
    subscription: {
        plan: { type: String, enum: ['Free', 'Pro', 'Enterprise'], default: 'Free' },
        status: { type: String, enum: ['active', 'past_due', 'canceled', 'unpaid'], default: 'active' },
        stripeCustomerId: { type: String, default: null },
        stripeSubscriptionId: { type: String, default: null },
        currentPeriodEnd: { type: Date, default: null }
    },
    usage: {
        apiRequests: { type: Number, default: 0 },
        storageUsedBytes: { type: Number, default: 0 },
        activeUsersLimit: { type: Number, default: 5 } // Default to 'Free' limit
    }
}, { timestamps: true });

export default mongoose.model('Tenant', tenantSchema);
