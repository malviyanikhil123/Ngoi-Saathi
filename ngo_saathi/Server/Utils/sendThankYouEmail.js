import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// Create a Nodemailer transporter                                                                                             
const transporter = nodemailer.createTransport({
    service: 'gmail',  // You can use other services like Yahoo, Outlook, etc.
    port: 465,  // port for secure SMTP
    auth: {
        user: process.env.EMAIL_USER,  // Replace with your email
        pass: process.env.EMAIL_PASS,    // Replace with your email password
    },
});

// Function to send email
const sendThankYouEmail = async (toEmail) => {
    try {
        const mailOptions = {
            from: 'NGOSathi.Platform@gmail.com', // Sender email
            to: toEmail,                  // Recipient email
            subject: 'Thank you for Joining NGO Sathi!',  // Subject of the email
            text: 'Thank you for subscribing to our newsletter and being a part of NGO Sathi.',  // Email body
        };

        // Send email
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                ('Error sending email:', error);
                return;
            }
            ('Email sent: ' + info.response);
        });
    } catch (error) {
        console.error('Error sending thank you email:', error.message);
    }
};

export default sendThankYouEmail;