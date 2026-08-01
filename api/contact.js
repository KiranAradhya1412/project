const path = require('path');
const fs = require('fs');

const CONTACT_LOG_FILE = path.join(__dirname, '..', 'data', 'contacts.jsonl');

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const { name, email, message } = await parseJsonBody(req);

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Please provide a name, email, and message.' }));
    }

    const contact = {
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      receivedAt: new Date().toISOString()
    };

    if (!process.env.VERCEL) {
      fs.mkdirSync(path.dirname(CONTACT_LOG_FILE), { recursive: true });
      fs.appendFileSync(CONTACT_LOG_FILE, JSON.stringify(contact) + '\n', 'utf8');
    } else {
      console.log('Contact message received:', contact);
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, message: 'Thank you! Your message has been sent.' }));
  } catch (error) {
    console.error('Contact API error:', error);
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Invalid request body' }));
  }
};