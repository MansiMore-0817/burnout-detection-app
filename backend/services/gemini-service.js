const { GoogleGenerativeAI } = require("@google/generative-ai");
const dotenv = require("dotenv");

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzeEmotion(text) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
You are a mental health AI assistant. Analyze the journal entry below and return ONLY a valid JSON object — no markdown, no explanation, no backticks.

Use these EXACT emotion labels (pick the best fit):
- "anxious"    → worry, fear, nervousness, overthinking
- "stressed"   → pressure, overwhelm, too much to handle
- "neutral"    → flat, okay, nothing strong either way
- "calm"       → relaxed, at peace, content
- "happy"      → positive, energetic, grateful, excited
- "burned_out" → exhausted, empty, detached, no motivation

Scoring rules for burnout_score (0–100):
- calm / happy     → 0–30
- neutral          → 25–45
- anxious          → 40–65
- stressed         → 55–75
- burned_out       → 70–100
Scale within that range based on the severity of language used.

Return this exact JSON shape:
{
  "emotion": "<one of the six labels above>",
  "intensity": <integer 1–10, how strong the emotion is>,
  "burnout_score": <integer 0–100>,
  "summary": "<1 sentence: empathetic, specific to what the person wrote — NOT generic>",
  "suggestions": [
    "<tip 1: specific and actionable, relevant to what they wrote>",
    "<tip 2: specific and actionable>",
    "<tip 3: optional, only include if genuinely useful>"
  ]
}

Journal Entry:
"""
${text}
"""
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const raw = response.text().trim();

    // Strip markdown fences if present
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    // Validate emotion is one of our known labels
    const validEmotions = ['anxious', 'stressed', 'neutral', 'calm', 'happy', 'burned_out'];

    // Map any wrong labels Gemini might still return
    const emotionMap = {
      stress:       'stressed',
      anxiety:      'anxious',
      burnout_risk: 'burned_out',
      burnout:      'burned_out',
      sad:          'anxious',
      depressed:    'burned_out',
      excited:      'happy',
      content:      'calm',
      relaxed:      'calm',
    };

    if (!validEmotions.includes(parsed.emotion)) {
      parsed.emotion = emotionMap[parsed.emotion] ?? 'neutral';
    }

    // Clamp numeric fields
    parsed.burnout_score = Math.max(0, Math.min(100, parseInt(parsed.burnout_score) || 30));
    parsed.intensity     = Math.max(1, Math.min(10,  parseInt(parsed.intensity)     || 5));

    if (!Array.isArray(parsed.suggestions) || parsed.suggestions.length === 0) {
      parsed.suggestions = ["Take a few minutes to breathe and check in with yourself."];
    }

    return parsed;

  } catch (error) {
    console.error("Gemini API Error:", error?.message || error);

    // Smart keyword-based fallback instead of always returning neutral
    const lower = text.toLowerCase();

    let emotion     = 'neutral';
    let burnout     = 35;
    let intensity   = 4;
    let summary     = "You took a moment to reflect — that matters.";
    let suggestions = [
      "Write down one thing that's in your control right now.",
      "Take a 5-minute break and step away from your screen.",
    ];

    if (/exhaust|empty|done|can't anymore|no energy|numb|detach/i.test(lower)) {
      emotion = 'burned_out'; burnout = 78; intensity = 8;
      summary = "You seem deeply exhausted — please be gentle with yourself.";
      suggestions = [
        "Permit yourself to rest without guilt right now.",
        "Reach out to someone you trust — you don't have to carry this alone.",
        "Step away from non-urgent responsibilities for the rest of today.",
      ];
    } else if (/stress|overwhelm|too much|pressure|deadline|can't keep up/i.test(lower)) {
      emotion = 'stressed'; burnout = 62; intensity = 7;
      summary = "It sounds like you're under significant pressure right now.";
      suggestions = [
        "Write down your top 3 tasks and focus only on those today.",
        "Try a 4-7-8 breathing cycle before your next task.",
        "Block 30 minutes of quiet time just for yourself.",
      ];
    } else if (/anxious|worried|nervous|scared|fear|overthink|panic/i.test(lower)) {
      emotion = 'anxious'; burnout = 52; intensity = 6;
      summary = "Your mind seems to be racing — let's slow it down.";
      suggestions = [
        "Name 5 things you can see right now to ground yourself.",
        "Remind yourself: what is actually in your control today?",
        "A short walk outside can interrupt the anxiety loop.",
      ];
    } else if (/happy|great|good|excited|grateful|love|wonderful|amazing/i.test(lower)) {
      emotion = 'happy'; burnout = 15; intensity = 7;
      summary = "You're in a positive space — hold onto what's working.";
      suggestions = [
        "Note what made today good so you can recreate it.",
        "Share your energy with someone who might need it.",
      ];
    } else if (/calm|peace|relax|okay|fine|alright|settled/i.test(lower)) {
      emotion = 'calm'; burnout = 20; intensity = 3;
      summary = "You seem grounded and steady — that's a good place to be.";
      suggestions = [
        "Use this calm moment to plan something you've been putting off.",
        "Check in with your body — are you eating and sleeping well?",
      ];
    }

    return { emotion, intensity, burnout_score: burnout, summary, suggestions };
  }
}

module.exports = { analyzeEmotion };