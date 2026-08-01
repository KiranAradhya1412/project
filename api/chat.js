const fetch = globalThis.fetch || require('node-fetch').default;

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
    const { message } = await parseJsonBody(req);

    if (!message?.trim()) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ reply: 'Please enter a question.' }));
    }

    const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
    const openaiKey = process.env.OPENAI_API_KEY;
    const hfKey = process.env.HF_API_KEY;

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
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ reply: 'The AI service is not configured. Set OPENAI_API_KEY or HF_API_KEY in the server environment.' }));
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ reply: reply || 'Sorry, I could not generate a response.' }));
  } catch (error) {
    console.error('Chat API error:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ reply: 'Sorry, the AI service is temporarily unavailable. Please check the server configuration.' }));
  }
};