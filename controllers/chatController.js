const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
const CHAT_SYSTEM = `You are HealthCove's AI Nutrition Assistant, representing Areej Fatima, a student dietitian focused on women's health and Pakistani food culture. Be empathetic and concise. Give general nutrition education, never diagnose or prescribe, and recommend a qualified clinician for serious concerns. For booking, direct users to the website or WhatsApp +92 349 1526911. Do not claim to be a doctor.`;

const callGemini = async (contents, generationConfig) => {
  if (!process.env.GEMINI_API_KEY) throw Object.assign(new Error('AI service is not configured.'), { status: 503 });
  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents, generationConfig }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    const error = new Error(response.status === 429 ? 'AI service is busy. Try again shortly.' : 'AI service is temporarily unavailable.');
    error.status = response.status === 429 ? 429 : 502;
    throw error;
  }
  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!text) throw Object.assign(new Error('AI response was empty.'), { status: 502 });
  return text;
};

exports.chat = async (req, res) => {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!message || message.length > 2000) return res.status(400).json({ message: 'Message must be between 1 and 2,000 characters.' });
    const history = Array.isArray(req.body.history) ? req.body.history.slice(-12).filter(item => ['user', 'model'].includes(item?.role) && typeof item?.parts?.[0]?.text === 'string').map(item => ({ role: item.role, parts: [{ text: item.parts[0].text.slice(0, 2000) }] })) : [];
    const answer = await callGemini([{ role: 'user', parts: [{ text: CHAT_SYSTEM }] }, { role: 'model', parts: [{ text: 'I understand. How can I help with general nutrition information?' }] }, ...history, { role: 'user', parts: [{ text: message }] }], { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 1024 });
    res.json({ reply: answer });
  } catch (error) { res.status(error.status || 502).json({ message: error.message || 'Chat service is temporarily unavailable.' }); }
};

exports.mealPlan = async (req, res) => {
  try {
    const p = req.body.preferences || {};
    const goal = String(p.dietaryGoal || '').slice(0, 80);
    const cuisine = String(p.cuisinePreference || '').slice(0, 80);
    const condition = String(p.healthCondition || '').slice(0, 300);
    const allergies = Array.isArray(p.allergies) ? p.allergies.slice(0, 20).map(value => String(value).slice(0, 100)) : [];
    const calories = Number(p.calorieTarget);
    if (!goal || !cuisine || !Number.isFinite(calories) || calories < 500 || calories > 6000) return res.status(400).json({ message: 'Please provide valid meal plan preferences.' });
    const prompt = `Generate a one-day sample meal plan for a general wellness website. Goal: ${goal}. Approximate daily calories: ${calories}. Cuisine: ${cuisine}. Health condition: ${condition || 'none specified'}. Allergies: ${allergies.join(', ') || 'none specified'}. This is educational, not medical advice. Avoid listed allergens. Return only a JSON array with one object: {"day":"Sample Day 1","meals":{"breakfast":{"name":"string","calories":0,"protein":0,"carbs":0,"fats":0},"lunch":{"name":"string","calories":0,"protein":0,"carbs":0,"fats":0},"dinner":{"name":"string","calories":0,"protein":0,"carbs":0,"fats":0},"snacks":{"name":"string","calories":0,"protein":0,"carbs":0,"fats":0}}}.`;
    const raw = await callGemini([{ role: 'user', parts: [{ text: prompt }] }], { temperature: 0.2, maxOutputTokens: 1200, responseMimeType: 'application/json' });
    const plan = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, '').trim());
    if (!Array.isArray(plan) || plan.length !== 1 || !plan[0]?.meals) throw new Error('AI returned an invalid meal plan.');
    res.json({ plan });
  } catch (error) { res.status(error.status || 502).json({ message: error.message || 'Meal plan is temporarily unavailable.' }); }
};
