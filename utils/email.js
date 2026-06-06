const nodemailer = require("nodemailer");

const isTestMode = !process.env.EMAIL_USER;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "your-email@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "your-app-password"
  }
});

async function sendEmail(to, subject, html) {
  if (!to) return false;

  if (isTestMode) {
    console.log(`\n📧 TEST MODE email to ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`${html.replace(/<[^>]+>/g, " ").trim()}\n`);
    return true;
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    });
    return true;
  } catch (err) {
    console.error("Error sending email:", err.message);
    return false;
  }
}

async function sendOTPEmail(email, otp, username) {
  return sendEmail(
    email,
    "YapVerse Login Verification Code",
    `
      <h2>Welcome to YapVerse!</h2>
      <p>Hi ${username}, your one-time verification code is:</p>
      <h1 style="color: #650580; font-size: 36px; letter-spacing: 5px;">${otp}</h1>
      <p>This code will expire in 5 minutes.</p>
    `
  );
}

async function sendNotificationEmail(email, subject, message) {
  return sendEmail(
    email,
    `YapVerse: ${subject}`,
    `
      <h2 style="color: #650580;">YapVerse Notification</h2>
      <p>${message}</p>
      <p><a href="http://localhost:3000/notifications.html">View notifications</a></p>
    `
  );
}

module.exports = {
  isTestMode,
  sendOTPEmail,
  sendNotificationEmail
};
