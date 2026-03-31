import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Sparkles, RefreshCw, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import Button from './ui/Button';
import Badge from './ui/Badge';

const PROMPTS = [
  "What's weighing on you right now?",
  "Describe a moment today that affected your mood.",
  "What drained your energy today?",
  "What are you anxious or worried about?",
  "How did work make you feel today?",
  "What do you wish had gone differently today?",
  "What's something you're carrying that you haven't said out loud?",
  "Describe your stress level and what's causing it.",
];

const MOODS = [
  { label: 'Anxious',    emoji: '😰', value: 'anxious' },
  { label: 'Stressed',   emoji: '😤', value: 'stressed' },
  { label: 'Neutral',    emoji: '😐', value: 'neutral' },
  { label: 'Calm',       emoji: '😌', value: 'calm' },
  { label: 'Happy',      emoji: '😊', value: 'happy' },
  { label: 'Burned Out', emoji: '🥵', value: 'burned_out' },
];

const MAX_CHARS = 1000;

// ── Toast ────────────────────────────────────────────────────
const Toast = ({ type, message, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: 24, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 24, scale: 0.95 }}
    className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border text-sm font-semibold backdrop-blur-xl ${
      type === 'success'
        ? 'bg-calm/10 border-calm/30 text-calm'
        : 'bg-risk/10 border-risk/30 text-risk'
    }`}
  >
    {type === 'success' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
    {message}
    <button onClick={onClose} className="ml-2 opacity-50 hover:opacity-100">
      <X size={14} />
    </button>
  </motion.div>
);

// ── Result Card ──────────────────────────────────────────────
const ResultCard = ({ entry, onClose }) => {
  const scoreColor =
    entry.burnout_score >= 80 ? 'text-risk' :
    entry.burnout_score >= 50 ? 'text-caution' : 'text-calm';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="mt-6 p-6 bg-brand-500/5 border border-brand-500/20 rounded-3xl relative"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors"
      >
        <X size={16} />
      </button>

      <div className="flex items-center gap-3 mb-4">
        <Sparkles size={18} className="text-brand-400" />
        <span className="text-sm font-bold uppercase tracking-widest text-brand-400">Analysis Complete</span>
      </div>

      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <Badge variant={entry.emotion}>{entry.emotion.replace('_', ' ')}</Badge>
        <span className={`text-2xl font-black ${scoreColor}`}>
          {entry.burnout_score}%
          <span className="text-sm font-normal text-white/40 ml-1">burnout</span>
        </span>
      </div>

      <p className="text-white/70 text-sm italic leading-relaxed mb-4">{entry.summary}</p>

      {entry.suggestions?.length > 0 && (
        <div className="space-y-2">
          {entry.suggestions.map((s, i) => (
            <div key={i} className="flex gap-2 text-sm text-white/60">
              <span className="text-brand-400 font-bold shrink-0">→</span> {s}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

// ── Main Component ───────────────────────────────────────────
const JournalInput = ({ onNewEntry, token }) => {
  const [text, setText] = useState('');
  const [mood, setMood] = useState(null);
  const [loading, setLoading] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [result, setResult] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const cyclePrompt = () => {
    setPromptIdx(i => (i + 1) % PROMPTS.length);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);

    // Prepend mood context if selected
    const payload = mood
      ? `[Mood: ${mood}] ${text}`
      : text;

    try {
      const res = await axios.post(
        'http://localhost:5000/analyze',
        { text: payload },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(res.data);
      onNewEntry(res.data);
      setText('');
      setMood(null);
      showToast('success', 'Entry saved and analysed!');
    } catch (err) {
      console.error('Analysis failed', err);
      const msg = err.response?.status === 401
        ? 'Session expired — please log in again.'
        : 'Analysis failed. Please try again.';
      showToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  const remaining = MAX_CHARS - text.length;
  const isOverLimit = remaining < 0;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="border border-white/10 bg-white/5 backdrop-blur-xl rounded-3xl p-8 shadow-card overflow-hidden relative group"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent pointer-events-none" />

        {/* Header */}
        <div className="flex items-center gap-3 mb-6 relative">
          <div className="p-2 bg-brand-500/20 rounded-xl text-brand-400 group-hover:rotate-12 transition-transform">
            <Sparkles size={24} />
          </div>
          <h3 className="text-2xl font-bold">Unburden Your Mind</h3>
        </div>

        {/* Mood Selector */}
        <div className="mb-5 relative">
          <p className="text-xs uppercase tracking-widest text-white/30 font-bold mb-3">How are you feeling?</p>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(m => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMood(mood === m.value ? null : m.value)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                  mood === m.value
                    ? 'bg-brand-500/20 border border-brand-500/40 text-brand-300'
                    : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{m.emoji}</span> {m.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          {/* Prompt hint */}
          <div className="flex items-center gap-2 mb-3">
            <p className="text-white/30 text-sm italic flex-1">{PROMPTS[promptIdx]}</p>
            <button
              type="button"
              onClick={cyclePrompt}
              className="text-white/20 hover:text-brand-400 transition-colors"
              title="New prompt"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          {/* Textarea */}
          <textarea
            className="w-full bg-transparent border-none text-lg leading-relaxed placeholder-white/20 focus:outline-none focus:ring-0 resize-none min-h-[140px] custom-scrollbar"
            placeholder="Start writing here..."
            value={text}
            onChange={e => setText(e.target.value)}
            disabled={loading}
            maxLength={MAX_CHARS + 50} // soft warn before hard stop
          />

          {/* Footer bar */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
            {/* Character count */}
            <span className={`text-xs font-mono transition-colors ${
              isOverLimit ? 'text-risk font-bold' :
              remaining < 100 ? 'text-caution' : 'text-white/20'
            }`}>
              {remaining < 200 ? `${remaining} chars left` : `${text.length} / ${MAX_CHARS}`}
            </span>

            <Button
              disabled={loading || !text.trim() || isOverLimit}
              className="rounded-full px-8"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="animate-spin" size={18} /> Analysing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  Analyse <Send size={16} />
                </div>
              )}
            </Button>
          </div>
        </form>

        {/* Result Card */}
        <AnimatePresence>
          {result && <ResultCard entry={result} onClose={() => setResult(null)} />}
        </AnimatePresence>
      </motion.div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default JournalInput;