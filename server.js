const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');
const twilio = require('twilio');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/panchganga')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// Submission Schema
const submissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: false },
  service: { type: String, required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  status: { type: String, default: 'new', enum: ['new', 'viewed', 'replied'] },
  notes: { type: String, default: '' }
});

const Submission = mongoose.model('Submission', submissionSchema);

// Email Configuration
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Twilio Configuration (SMS)
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Send Email Function
async function sendEmail(to, subject, html) {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: to,
      subject: subject,
      html: html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent:', info.response);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
}

// Send SMS Function
async function sendSMS(phoneNumber, message) {
  try {
    const msg = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: '+91' + phoneNumber.replace(/^0+/, '')
    });
    console.log('✅ SMS sent:', msg.sid);
    return { success: true, messageSid: msg.sid };
  } catch (error) {
    console.error('❌ SMS error:', error);
    return { success: false, error: error.message };
  }
}

// Contact Form Submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, mobile, email, service, message } = req.body;

    // Validation
    if (!name || !mobile || !service || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Save to MongoDB
    const submission = new Submission({
      name,
      mobile,
      email,
      service,
      message,
      timestamp: new Date()
    });

    await submission.save();

    // Send Confirmation Email to Customer
    const customerEmailHtml = `
      <h2>नमस्कार ${name}!</h2>
      <p>आपल्या संपर्काचे आभार!</p>
      <p><strong>आपल्या तपशीली:</strong></p>
      <ul>
        <li><strong>सेवा:</strong> ${service}</li>
        <li><strong>संदेश:</strong> ${message}</li>
      </ul>
      <p>आम्ही लवकरच आपल्याशी संपर्क साधू.</p>
      <p><strong>पंचगंगा ऑईल मिल</strong><br>
      📞 7020531973</p>
    `;

    if (email) {
      await sendEmail(email, 'पंचगंगा ऑईल मिल - संपर्क पुष्टीकरण', customerEmailHtml);
    }

    // Send SMS Confirmation
    const smsMessage = `नमस्कार ${name}! आपल्या संपर्काचे आभार. आम्ही लवकरच संपर्क साधू. पंचगंगा ऑईल मिल - 7020531973`;
    await sendSMS(mobile, smsMessage);

    // Send Notification Email to Owner
    const ownerEmailHtml = `
      <h2>नवीन संपर्क!</h2>
      <p><strong>नाव:</strong> ${name}</p>
      <p><strong>मोबाईल:</strong> ${mobile}</p>
      <p><strong>ईमेल:</strong> ${email || 'N/A'}</p>
      <p><strong>सेवा:</strong> ${service}</p>
      <p><strong>संदेश:</strong></p>
      <p>${message}</p>
      <p><strong>वेळ:</strong> ${new Date().toLocaleString('hi-IN')}</p>
      <p><a href="${process.env.ADMIN_URL || 'http://localhost:3000'}/admin">Admin Dashboard</a></p>
    `;

    await sendEmail(
      process.env.OWNER_EMAIL,
      'पंचगंगा ऑईल मिल - नवीन संपर्क!',
      ownerEmailHtml
    );

    res.json({
      success: true,
      message: 'संपर्क यशस्वीरित्या पाठविले!',
      submissionId: submission._id
    });

  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: 'सर्वर त्रुटी!' });
  }
});

// Get All Submissions (Admin)
app.get('/api/submissions', async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ timestamp: -1 });
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Get Submission by ID
app.get('/api/submissions/:id', async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    res.json(submission);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Update Submission Status
app.put('/api/submissions/:id', async (req, res) => {
  try {
    const { status, notes } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { status, notes },
      { new: true }
    );
    res.json(submission);
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Delete Submission
app.delete('/api/submissions/:id', async (req, res) => {
  try {
    await Submission.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Get Statistics
app.get('/api/stats', async (req, res) => {
  try {
    const total = await Submission.countDocuments();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await Submission.countDocuments({ timestamp: { $gte: today } });
    const byService = await Submission.aggregate([
      { $group: { _id: '$service', count: { $sum: 1 } } }
    ]);

    res.json({
      total,
      today: todayCount,
      byService: byService
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Export as CSV
app.get('/api/export/csv', async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ timestamp: -1 });
    let csv = 'Name,Mobile,Email,Service,Message,Timestamp,Status\n';
    
    submissions.forEach(sub => {
      csv += `"${sub.name}","${sub.mobile}","${sub.email || ''}","${sub.service}","${sub.message}","${sub.timestamp}","${sub.status}"\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.header('Content-Disposition', 'attachment; filename="submissions.csv"');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Export error' });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running!' });
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📧 Email configured: ${process.env.EMAIL_USER}`);
  console.log(`📱 SMS configured: ${process.env.TWILIO_PHONE_NUMBER}`);
});

module.exports = app;