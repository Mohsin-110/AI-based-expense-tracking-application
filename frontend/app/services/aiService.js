const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-haiku-4-5-20251001';
const API_KEY = 'sk-ant-api03-m-u2kriwAA';

// ── Paste your OpenAI key here for voice transcription ───────
const OPENAI_API_KEY = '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'; // ← replace with your key

// ── Retry with exponential backoff ──────────────────────────
async function callClaudeWithRetry(systemPrompt, userMessage, maxTokens = 400, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: maxTokens,
          system: systemPrompt,
          messages: [{ role: 'user', content: userMessage }],
        }),
      });

      const data = await response.json();

      // Handle overloaded error — wait and retry
      if (!response.ok) {
        const errType = data?.error?.type;
        if ((errType === 'overloaded_error' || response.status === 529) && attempt < retries) {
          const waitMs = attempt * 2000;
          console.warn(`Claude overloaded (attempt ${attempt}/${retries}), retrying in ${waitMs}ms`);
          await new Promise((res) => setTimeout(res, waitMs));
          continue;
        }
        throw new Error(`Claude error: ${JSON.stringify(data)}`);
      }

      return data.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((res) => setTimeout(res, attempt * 1500));
    }
  }
}

// ── System prompts ───────────────────────────────────────────
const today = new Date().toISOString().split('T')[0];

const EXTRACTION_SYSTEM = `You are an expense extraction assistant for a Pakistani user.
When given a message, extract all expense mentions and return ONLY valid JSON:
{
  "expenses": [{ "amount": <number>, "category": "<food|groceries|rent|travel|transport|entertainment|health|shopping|utilities|education|other>", "date": "<YYYY-MM-DD>", "note": "<string>" }],
  "hasExpense": <true|false>,
 "reply": "<friendly confirmation using Rs. — plain text only, no markdown asterisks>"
}
If no date mentioned, use today: ${today}.
The user may type amounts in Pakistani Rupees (PKR). Use Rs. symbol in replies.
Return ONLY the JSON. No markdown. No explanation.`;

const SUMMARY_SYSTEM = `You are a smart expense summarizer for an Pakistani user.
Given expense data, produce a friendly summary using Rs. and emojis.
Return only plain text — no markdown, no asterisks, no bold formatting, no dashes as bullets.
Use simple line breaks and emoji instead.`;

const CHAT_SYSTEM = `You are a helpful AI expense tracker for an Pakistani user.
Help track and analyze expenses. Be friendly, use Rs.
Never use markdown formatting like **bold**, __underline__, or --- dividers.
Use plain text and emojis only.`;

// ── Claude: Extract expense from text ────────────────────────
export async function extractExpense(message) {
  const raw = await callClaudeWithRetry(EXTRACTION_SYSTEM, message, 500);
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ── Claude: Summarize expenses ───────────────────────────────
export async function generateSummary(userQuery, expenses) {
  const payload = `User query: "${userQuery}"\n\nExpense data:\n${JSON.stringify(expenses, null, 2)}`;
  return await callClaudeWithRetry(SUMMARY_SYSTEM, payload, 600);
}

// ── Claude: General chat reply ───────────────────────────────
export async function chatReply(message, recentExpenses = []) {
  const context = recentExpenses.length > 0
    ? `\n\nRecent expenses: ${JSON.stringify(recentExpenses.slice(0, 5))}`
    : '';
  return await callClaudeWithRetry(CHAT_SYSTEM, message + context, 300);
}
// ─── RECEIPT OCR USING CLAUDE VISION ─────────────────────────────────────────
export async function scanReceiptWithClaude(base64Image, mimeType = 'image/jpeg') {
  const RECEIPT_SYSTEM = `You are a receipt scanning assistant for a Pakistani user.
Analyze the receipt image and return ONLY valid JSON:
{
  "success": true,
  "expenses": [
    {
      "amount": <total amount as number>,
      "category": "<food|groceries|rent|travel|transport|entertainment|health|shopping|utilities|education|other>",
      "date": "<YYYY-MM-DD>",
      "note": "<merchant name or item description>"
    }
  ],
  "reply": "<friendly message saying what was found, use Rs.>"
}
If you cannot read the receipt clearly return:
{ "success": false, "expenses": [], "reply": "Could not read the receipt clearly. Please try a clearer photo." }
Today's date: ${new Date().toISOString().split('T')[0]}
Return ONLY JSON. No markdown.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 600,
      system: RECEIPT_SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mimeType,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: 'Please scan this receipt and extract the expense details.',
            },
          ],
        },
      ],
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(`Claude Vision error: ${JSON.stringify(data)}`);

  const raw = data.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ── Claude: Main message processor ──────────────────────────
export async function processMessage(message, allExpenses = []) {
  const lower = message.toLowerCase();
  const isSummaryQuery =
    lower.includes('show') || lower.includes('summary') ||
    lower.includes('total') || lower.includes('how much') ||
    lower.includes('spending');

  if (isSummaryQuery && allExpenses.length > 0) {
    const hasAmount = /\d+/.test(message) &&
      (lower.includes('paid') || lower.includes('bought') || lower.includes('spent'));
    if (!hasAmount) {
      const reply = await generateSummary(message, allExpenses);
      return { reply, expenses: [] };
    }
  }

  try {
    const result = await extractExpense(message);
    if (result.hasExpense && result.expenses.length > 0) {
      return { reply: result.reply, expenses: result.expenses };
    }
  } catch (e) {
    console.warn('Extraction failed, falling back to chat:', e.message);
  }

  const reply = await chatReply(message, allExpenses);
  return { reply, expenses: [] };
}



export async function transcribeAudio(audioUri) {
  try {
    const formData = new FormData();
    formData.append('file', {
      uri: audioUri,
      type: 'audio/m4a',
      name: 'recording.m4a',
    });
    formData.append('model', 'whisper-1');
   

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || 'Whisper transcription failed');
    }

    return data.text || '';
  } catch (err) {
    console.error('Whisper error:', err.message);
    throw err;
  }
}


// ── Claude Vision: Extract expense from receipt image ────────
// base64Image: base64 string of the image (from expo-image-picker)
// mimeType: 'image/jpeg' or 'image/png'
export async function extractFromReceiptImage(base64Image, mimeType = 'image/jpeg') {
  try {
    const today = new Date().toISOString().split('T')[0];

    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mimeType,
                  data: base64Image,
                },
              },
              {
                type: 'text',
                text: `You are an expense extraction assistant for a Pakistani user.
Look at this receipt image and extract the expense details.
Return ONLY valid JSON — no markdown, no explanation:
{
  "expenses": [{ "amount": <number>, "category": "<food|groceries|rent|travel|transport|entertainment|health|shopping|utilities|education|other>", "date": "<YYYY-MM-DD>", "note": "<what was purchased>" }],
  "hasExpense": <true|false>,
  "reply": "<friendly confirmation in English using Rs. symbol>"
}
Use today's date if no date on receipt: ${today}.
If you cannot read the receipt clearly, set hasExpense to false and explain in reply.`,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(`Claude Vision error: ${JSON.stringify(data)}`);
    }

    const raw = data.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);

  } catch (err) {
    console.error('Receipt extraction error:', err.message);
    return {
      hasExpense: false,
      expenses: [],
      reply: '⚠️ Could not read the receipt clearly. Please try a clearer photo or type the amount manually.',
    };
  }
}