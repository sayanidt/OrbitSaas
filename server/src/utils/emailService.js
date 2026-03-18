import nodemailer from 'nodemailer';

// Sandbox/Testing environment via Ethereal Mail
let transporter;

nodemailer.createTestAccount((err, account) => {
    if (err) {
        console.error('Failed to create a testing account. ' + err.message);
        return;
    }
    transporter = nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: {
            user: account.user,
            pass: account.pass
        }
    });
    console.log("[Nodemailer] Test Account Generated Ready for dispatches");
});

export const sendEmail = async ({ to, subject, html }) => {
    if (!transporter) {
        console.log("Email Transporter not initialized yet");
        return;
    }
    
    const mailOptions = {
        from: '"OrbitSaaS Notifications" <noreply@orbitsaas.com>',
        to,
        subject,
        html
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('--- EMAIL SENT ---');
        console.log('To: ', to);
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
        console.log('------------------');
        return info;
    } catch (error) {
        console.error("Email send failed:", error);
    }
};
