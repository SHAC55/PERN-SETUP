
import "dotenv/config";
import transporter from "./mail.js";

const result = await transporter.sendMail({
  from: process.env.EMAIL_USER,
  to: process.env.EMAIL_USER,
  subject: "Worthday Email Test",
  text: "Your email configuration is working.",
});

console.log("Email sent:", result.messageId);
