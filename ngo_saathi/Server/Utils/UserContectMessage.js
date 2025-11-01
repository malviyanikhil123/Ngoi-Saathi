import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const UserContectMessage = async (name, email, message) => {
    try {
        let transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        let mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER, // Your email to receive the message
            subject: "New qurey request",
            html: `
        <h3>New qurey request by</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong> ${message}</p>
      `,
        };

        await transporter.sendMail(mailOptions);
        ("Email sent successfully");
    } catch (error) {
        console.error("Error sending email:", error);
    }
};

export default UserContectMessage;
