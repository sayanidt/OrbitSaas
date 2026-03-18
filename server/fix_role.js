import mongoose from 'mongoose';

async function run() {
    await mongoose.connect('mongodb://127.0.0.1:27017/orbitsaas');
    const roles = await mongoose.connection.collection('roles').find().toArray();
    const superAdminRole = roles.find(r => r.name === 'Super Admin');
    const User = mongoose.connection.collection('users');
    const res = await User.updateMany({}, { $set: { role: superAdminRole._id } });
    console.log('Update ALL result:', res);
    process.exit(0);
}

run();
