const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

// === Email Transporter (configure with your Gmail + App Password) ===
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "mbayissa@boriiftech.com",   // sender email
    pass: "gbsj hhyd iwcg ltqb",       // Gmail App Password
  },
});

// === Threshold Rules ===
const thresholds = {
  compressorPressure: [16, 19],
  condenserPressure: [15, 19],
  evaporatorPressure: [3.5, 6.5],
  expansionPressure: [3.5, 6.5],
  motorRPM: [1850, 2150],
  temp1: [8, 12],
  temp2: [85, 95],
  temp3: [58, 62],
  temp4: [8, 12],
};

// === Cloud Function Trigger ===
exports.checkSensorData = onDocumentCreated("{deviceCollection}/{docId}", async (event) => {
  const data = event.data.data();
  let issues = [];

  // Rule: alarmMessage must be empty
  if (data.alarmMessage && data.alarmMessage.trim() !== "") {
    issues.push(`🚨 Alarm Message: ${data.alarmMessage}`);
  }

  // Rule: sensorOk must be true
  if (data.sensorOk === false) {
    issues.push("⚠️ Sensor check failed (sensorOk = false)");
  }

  // Rule: numeric thresholds
  for (const [field, [min, max]] of Object.entries(thresholds)) {
    if (data[field] < min || data[field] > max) {
      issues.push(`❌ ${field} = ${data[field]} (expected ${min}–${max})`);
    }
  }

  // If everything OK → stop
  if (issues.length === 0) {
    console.log("✅ All values normal, no email sent.");
    return null;
  }

  // Send Email
  const mailOptions = {
    from: "mbayissa@boriiftech.com",
    to: "mbayissa@boriiftech.com",
    subject: `⚠️ Sensor Alert for ${event.params.deviceCollection}`,
    text:
      `Device: ${event.params.deviceCollection}\n\n` +
      `Problems detected:\n` +
      issues.join("\n"),
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("✅ Alert email sent:", issues);
  } catch (err) {
    console.error("🔥 Failed to send email:", err);
  }

  return null;
});
