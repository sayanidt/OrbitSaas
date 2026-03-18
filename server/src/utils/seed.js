import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Tenant from '../models/Tenant.js';
import Permission from '../models/Permission.js';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';

dotenv.config();

const seedData = async () => {
    await connectDB();
    try {
        await Role.deleteMany();
        await User.deleteMany();
        await Tenant.deleteMany();
        await Permission.deleteMany();

        const pCreate = await Permission.create({ name: 'create', description: 'Can create items' });
        const pEdit = await Permission.create({ name: 'edit', description: 'Can edit items' });
        const pDelete = await Permission.create({ name: 'delete', description: 'Can delete items' });
        const pView = await Permission.create({ name: 'view', description: 'Can view items' });

        const superAdminRole = await Role.create({ name: 'Super Admin', permissions: [pCreate._id, pEdit._id, pDelete._id, pView._id] });
        const tenantAdminRole = await Role.create({ name: 'Tenant Admin', permissions: [pCreate._id, pEdit._id, pDelete._id, pView._id] });
        const managerRole = await Role.create({ name: 'Manager', permissions: [pCreate._id, pEdit._id, pView._id] });
        const userRole = await Role.create({ name: 'User', permissions: [pView._id] });

        console.log('RBAC Permissions & Roles Created');

        const admin = await User.create({
            name: 'System Admin',
            email: 'admin@orbitsaas.com',
            password: 'password123',
            role: superAdminRole._id,
            tenantId: null
        });

        console.log('Super Admin Seeded: admin@orbitsaas.com / password123');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();
