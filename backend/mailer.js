const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_PORT == 465, // Use true for legacy SSL/TLS
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendNotification = async (to, subject, text) => {
    try {
        const info = await transporter.sendMail({
            from: `"HostelOps Support" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                    <h2 style="color: #2563eb;">HostelOps Update</h2>
                    <p style="font-size: 16px; color: #333;">${text}</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <small style="color: #666;">This is an automated notification from the Hostel Management System.</small>
                </div>
            `,
        });

        console.log("✅ Gmail Sent: %s", info.messageId);
        return info;
    } catch (error) {
        console.error("❌ Gmail Error:", error.message);
        if (error.message.includes('Invalid login')) {
            console.error("💡 Hint: Make sure you are using an 'App Password', not your regular Gmail password.");
        }
    }
};

module.exports = { sendNotification };
