const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.chat = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'GEMINI_API_KEY manquant' });
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent(`Réponds brièvement pour un agriculteur/commerçant. Contexte: ${prompt}`);
    const text = result.response.text();
    res.json({ reply: text });
  } catch (err) {
    res.status(500).json({ error: 'IA indisponible' });
  }
};

