# 🚀 Backend Setup Guide

## Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Cloud Atlas Free Tier](https://www.mongodb.com/cloud/atlas)
- **Git** - [Download](https://git-scm.com/)

---

## 📧 Email Configuration (Gmail)

### Step 1: Enable 2-Factor Authentication
1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Click **Security** (left menu)
3. Enable **2-Step Verification**

### Step 2: Generate App Password
1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select **Mail** and **Windows Computer**
3. Copy the **16-character password**
4. Save this in `.env` file as `EMAIL_PASSWORD`

### Alternative: Use SendGrid (Recommended)

**SendGrid Free Tier:**
- 100 emails/day
- Reliable delivery
- Better for production

**Setup:**
1. Sign up at [SendGrid](https://sendgrid.com/)
2. Get API Key
3. Update `.env`:
```
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your-api-key
```

---

## 📱 SMS Configuration (Twilio)

### Step 1: Create Twilio Account
1. Go to [Twilio Console](https://console.twilio.com/)
2. Sign up (free trial with $15 credit)
3. Verify your phone number

### Step 2: Get Credentials
1. From **Dashboard**, get:
   - **Account SID**
   - **Auth Token**
   - **Phone Number** (assigned to your account)

2. Update `.env`:
```
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1234567890
```

---

## 🗄️ MongoDB Setup

### Using MongoDB Atlas (Free Cloud)

1. **Sign up** at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. **Create Cluster** → Free tier
3. **Create User** → Username & Password
4. **Get Connection String**:
   - Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
5. **Update `.env`**:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/panchganga
```

### Using Local MongoDB
```
MONGODB_URI=mongodb://localhost:27017/panchganga
```

---

## 🔧 Local Backend Setup

### 1. Create `.env` File

```bash
cp .env.example .env
```

Then edit `.env` with your credentials:

```env
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/panchganga

# Email
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
EMAIL_FROM=noreply@panchgangaoilmill.com

# SMS
TWILIO_ACCOUNT_SID=AC123...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1234567890

# Admin
OWNER_EMAIL=owner@panchgangaoilmill.com
ADMIN_URL=http://localhost:3000

# Server
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-key
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Backend Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

✅ You should see:
```
✅ Server running on port 3000
✅ MongoDB Connected
📧 Email configured
📱 SMS configured
```

---

## 🌐 Update Frontend API Calls

### Edit `script.js`

Change:
```javascript
// OLD: Store in localStorage
let submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
submissions.push(formData);
localStorage.setItem('submissions', JSON.stringify(submissions));
```

To:
```javascript
// NEW: Send to backend
const response = await fetch('http://localhost:3000/api/contact', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(formData)
});

const result = await response.json();
if (result.success) {
  alert('संपर्क यशस्वीरित्या पाठविले!');
  contactForm.reset();
}
```

---

## 🚀 Deploy Backend

### Option 1: Railway.app (Recommended)

**Free Tier:**
- 500 hours/month
- $5 credit/month
- Simple deployment

**Setup:**
1. Sign up at [Railway.app](https://railway.app/)
2. Connect GitHub repo
3. Add environment variables
4. Deploy automatically

### Option 2: Heroku

```bash
heroku login
heroku create your-app-name
heroku config:set MONGODB_URI=...
heroku config:set EMAIL_USER=...
git push heroku main
```

### Option 3: Render.com

1. Sign up at [Render.com](https://render.com/)
2. New → Web Service
3. Connect GitHub
4. Add environment variables
5. Deploy

### Option 4: AWS Lambda + API Gateway

More complex but scalable

---

## 📞 API Endpoints

### Submit Contact Form
```
POST /api/contact
Body: { name, mobile, email, service, message }
Response: { success, message, submissionId }
```

### Get All Submissions
```
GET /api/submissions
Auth: Required (Bearer token)
Response: [{ _id, name, mobile, service, timestamp, status }]
```

### Get Single Submission
```
GET /api/submissions/:id
Auth: Required
Response: { _id, name, mobile, email, service, message, timestamp, status, notes }
```

### Update Submission
```
PUT /api/submissions/:id
Auth: Required
Body: { status, notes }
Response: Updated submission
```

### Delete Submission
```
DELETE /api/submissions/:id
Auth: Required
Response: { success: true }
```

### Get Statistics
```
GET /api/stats
Auth: Required
Response: { total, today, byService }
```

### Export CSV
```
GET /api/export/csv
Auth: Required
Response: CSV file download
```

---

## 🔐 Security Best Practices

✅ **Environment Variables:**
- Never commit `.env` to Git
- Use `.env.example` for template
- Change all secrets in production

✅ **API Security:**
- Use HTTPS only
- Rate limiting
- Input validation
- CORS configuration

✅ **Database Security:**
- Strong MongoDB passwords
- IP whitelist (MongoDB Atlas)
- Regular backups

✅ **Email Security:**
- Use app passwords (not main password)
- Use SendGrid for better security
- Log email attempts

---

## 🐛 Troubleshooting

### Email not sending?
1. Check `.env` credentials
2. Verify app password (Gmail)
3. Check spam folder
4. Enable "Less secure apps" (Gmail)

### SMS not sending?
1. Verify Twilio credentials
2. Check account balance
3. Verify phone number format (+91...)

### MongoDB connection error?
1. Check connection string
2. Verify IP whitelist (Atlas)
3. Check username/password

### Server won't start?
1. Check port 3000 is free
2. Verify Node.js version: `node --version`
3. Delete `node_modules` and reinstall

---

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Nodemailer Guide](https://nodemailer.com/)
- [Twilio SMS Guide](https://www.twilio.com/docs/sms)

---

**Questions?** Check logs or reach out for support! 🚀