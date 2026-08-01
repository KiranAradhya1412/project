require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const fetch = globalThis.fetch || require('node-fetch').default;

const app = express();
const port = process.env.PORT || 3000;
const CONTACT_LOG_FILE = path.join(__dirname, 'data', 'contacts.jsonl');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Please provide a name, email, and message.' });
  }

  const contact = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    receivedAt: new Date().toISOString()
  };

  try {
    fs.mkdirSync(path.dirname(CONTACT_LOG_FILE), { recursive: true });
    fs.appendFileSync(CONTACT_LOG_FILE, JSON.stringify(contact) + '\n', 'utf8');
  } catch (error) {
    console.error('Failed to save contact message:', error);
    return res.status(500).json({ error: 'Unable to save your message right now.' });
  }

  return res.json({ ok: true, message: 'Thank you! Your message has been sent.' });
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;

  if (!message?.trim()) {
    return res.json({ reply: 'Please enter a question.' });
  }

  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  const openaiKey = process.env.OPENAI_API_KEY;
  const hfKey = process.env.HF_API_KEY;

  try {
    let reply = '';

    if (provider === 'openai' && openaiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + openaiKey
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful support assistant for Aradhya Developers. Answer briefly, professionally, and focus on web development, cybersecurity, and business website services.'
            },
            { role: 'user', content: message }
          ],
          temperature: 0.7
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'OpenAI request failed');
      }
      reply = data.choices?.[0]?.message?.content?.trim() || '';
    } else if (provider === 'huggingface' && hfKey) {
      const response = await fetch('https://api-inference.huggingface.co/models/microsoft/Phi-3-mini-4k-instruct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + hfKey
        },
        body: JSON.stringify({ inputs: message })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Hugging Face request failed');
      }
      reply = Array.isArray(data) ? data[0]?.generated_text || '' : data.generated_text || '';
    } else {
      return res.status(503).json({
        reply: 'The AI service is not configured. Set OPENAI_API_KEY or HF_API_KEY in the server environment.'
      });
    }

    return res.json({ reply: reply || 'Sorry, I could not generate a response.' });
  } catch (error) {
    console.error('AI request failed:', error);
    return res.status(500).json({ reply: 'Sorry, the AI service is temporarily unavailable. Please check the server configuration.' });
  }
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
