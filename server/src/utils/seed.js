import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Tenant from '../models/Tenant.js';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';

dotenv.config();

const seedData = async () => {
    await connectDB();
    try {
        await Role.deleteMany();
        await User.deleteMany();
        await Tenant.deleteMany();

        const superAdminRole = await Role.create({ name: 'Super Admin' });
        const tenantAdminRole = await Role.create({ name: 'Tenant Admin' });
        const userRole = await Role.create({ name: 'User' });

        console.log('Roles Created');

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
