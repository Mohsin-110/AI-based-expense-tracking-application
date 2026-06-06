// controllers/aiController.js
// Handles AI expense extraction via Anthropic Claude API

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

const SYSTEM_PROMPT = `You are an expense extraction assistant for an Pakistani user.
Extract expense information from the message and return ONLY valid JSON: Use PKR symbol and emoji for the amount.
{
  "expenses": [
    {
      "amount": <number>,
      "category": "<food|groceries|rent|travel|transport|entertainment|health|shopping|utilities|education|other>",
      "date": "<YYYY-MM-DD>",
      "note": "<short description>"
    }
  ],
  "hasExpense": <true|false>,
  "reply": "<friendly confirmation using PKR symbol and emoji>"
}
If no date mentioned, use today: ${new Date().toISOString().split('T')[0]}.
Return ONLY JSON. No explanation. No markdown fences.`;

// POST /api/ai/extract-expense
exports.extractExpense = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const response = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: message }],
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(JSON.stringify(data));

    const text = data.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    res.json(parsed);
  } catch (e) {
    console.error('AI extract error:', e);
    res.status(500).json({ message: 'AI extraction failed: ' + e.message });
  }
};
