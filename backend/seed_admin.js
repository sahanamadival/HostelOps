const db = require('./database');
const bcrypt = require('bcryptjs');

async function createAdmin() {
    const name = 'System Admin';
    const email = 'admin@hostelops.com';
    const password = 'adminpassword123';
    const role = 'ADMIN';

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const stmt = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
        stmt.run(name, email, hashedPassword, role);
        console.log('✅ Default Admin Created:');
        console.log('Email: admin@hostelops.com');
        console.log('Password: adminpassword123');
    } catch (e) {
        if (e.message.includes('UNIQUE constraint failed')) {
            console.log('ℹ️ Admin account already exists.');
        } else {
            console.error('❌ Error creating admin:', e.message);
        }
    }
}

createAdmin();
