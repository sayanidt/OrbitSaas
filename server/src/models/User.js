import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Optional for OAuth
    authProvider: { type: String, enum: ['local', 'google', 'github'], default: 'local' },
    googleId: { type: String, default: null },
    githubId: { type: String, default: null },
    role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null }, // Current active workspace
    tenants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' }] // Array of all accessible workspaces
}, { timestamps: true });

userSchema.pre('save', async function (next) {
    if (!this.password || !this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
