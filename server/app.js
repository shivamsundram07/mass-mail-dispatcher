const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

app.post('/upload', upload.single('file'), (req, res) => {
  const validEmails = [];
  const invalidEmails = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (row) => {
      const email = row.email || row.Email || Object.values(row)[0];
      if (validateEmail(email)) validEmails.push(email);
      else invalidEmails.push(email);
    })
    .on('end', () => {
      fs.unlinkSync(req.file.path);
      res.json({ validEmails, invalidEmails });
    });
});

app.post('/send', async (req, res) => {
  const { validEmails, subject, message } = req.body;

  // Simple validation
  if (!Array.isArray(validEmails) || validEmails.length === 0) {
    return res.status(400).json({ error: 'No valid emails provided' });
  }
  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and message are required' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      //user: 'enter your email here',
      //pass: 'enter your password here',
    },
  });

  try {
    const sendEmailPromises = validEmails.map((email) =>
      transporter.sendMail({
        //from: 'enter your email here',
        to: email,
        subject,
        text: message,
      })
    );

    await Promise.all(sendEmailPromises);
    res.status(200).json({ status: 'Emails sent successfully' });
  } catch (error) {
    res.status(500).json({ status: 'Failed to send emails', error: error.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
