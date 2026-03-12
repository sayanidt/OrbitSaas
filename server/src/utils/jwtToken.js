import jwt from 'jsonwebtoken';

const generateToken = (id, role, tenantId) => {
    return jwt.sign({ id, role, tenantId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE,
    });
};

export default generateToken;
