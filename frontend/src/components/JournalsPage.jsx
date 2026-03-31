import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Calendar,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Filter,
  BookOpen,
  X
} from 'lucide-react';
import Badge from './ui/Badge';

const EMOTIONS = ['all', 'anxious', 'stressed', 'neutral', 'calm', 'happy', 'burned_out'];

const JournalsPage = ({ token }) => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [emotionFilter, setEmotionFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await axios.get('http://localhost:5000/entries', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEntries(res.data);
    } catch (err) {
      console.error('Failed to fetch entries', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = entries.filter(e => {
    const matchesSearch =
      e.text.toLowerCase().includes(search.toLowerCase()) ||
      e.summary?.toLowerCase().includes(search.toLowerCase());
    const matchesEmotion = emotionFilter === 'all' || e.emotion === emotionFilter;
    const entryDate = new Date(e.timestamp);
    const matchesFrom = !dateRange.from || entryDate >= new Date(dateRange.from);
    const matchesTo = !dateRange.to || entryDate <= new Date(dateRange.to + 'T23:59:59');
    return matchesSearch && matchesEmotion && matchesFrom && matchesTo;
  });

  const clearFilters = () => {
    setSearch('');
    setEmotionFilter('all');
    setDateRange({ from: '', to: '' });
  };

  const hasActiveFilters = search || emotionFilter !== 'all' || dateRange.from || dateRange.to;

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-12">
      {/* Header */}
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen size={20} className="text-brand-400" />
          <span className="text-sm font-bold uppercase tracking-widest text-brand-400">My Journals</span>
        </div>
        <h2 className="text-4xl font-black">Reflection History</h2>
        <p className="text-white/40 mt-2">
          {entries.length} total {entries.length === 1 ? 'entry' : 'entries'}
        </p>
      </header>

      {/* Filters Bar */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-5 mb-8 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Search entries and summaries..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-brand-500/50 transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          {/* Emotion filter pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-white/30" />
            {EMOTIONS.map(em => (
              <button
                key={em}
                onClick={() => setEmotionFilter(em)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  emotionFilter === em
                    ? 'bg-brand-500 text-white'
                    : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
                }`}
              >
                {em.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Date range */}
          <div className="flex items-center gap-2 ml-auto">
            <Calendar size={14} className="text-white/30" />
            <input
              type="date"
              value={dateRange.from}
              onChange={e => setDateRange(p => ({ ...p, from: e.target.value }))}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white/60 focus:outline-none focus:border-brand-500/50"
            />
            <span className="text-white/30 text-xs">to</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={e => setDateRange(p => ({ ...p, to: e.target.value }))}
              className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white/60 focus:outline-none focus:border-brand-500/50"
            />
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-risk/10 border border-risk/20 text-risk text-xs font-bold hover:bg-risk/20 transition-all"
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      {hasActiveFilters && (
        <p className="text-white/30 text-sm mb-4">
          Showing {filtered.length} of {entries.length} entries
        </p>
      )}

      {/* Entries List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 bg-white/5 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center text-white/20 italic border-2 border-dashed border-white/5 rounded-3xl">
          {hasActiveFilters ? 'No entries match your filters.' : 'No journal entries yet. Start reflecting!'}
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {filtered.map((entry, idx) => {
              const isExpanded = expandedId === entry.id;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-white/5 border border-white/5 hover:border-white/10 rounded-3xl overflow-hidden transition-all"
                >
                  {/* Entry Header - always visible */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className="w-full p-5 flex items-center gap-4 text-left"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant={entry.emotion}>
                          {entry.emotion.replace('_', ' ')}
                        </Badge>
                        <span className="text-[10px] uppercase font-black text-white/30 tracking-widest">
                          {new Date(entry.timestamp).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                          })}
                        </span>
                        <span className="text-[10px] text-white/20">
                          {new Date(entry.timestamp).toLocaleTimeString('en-US', {
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-white/70 text-sm truncate">{entry.text}</p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Burnout score pill */}
                      <div className={`px-3 py-1 rounded-xl text-xs font-bold ${
                        entry.burnout_score >= 80 ? 'bg-risk/20 text-risk' :
                        entry.burnout_score >= 50 ? 'bg-caution/20 text-caution' :
                        'bg-calm/20 text-calm'
                      }`}>
                        {entry.burnout_score}%
                      </div>
                      <div className="text-white/30">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>
                  </button>

                  {/* Expanded content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 space-y-4 border-t border-white/5 pt-4">
                          <div>
                            <p className="text-xs uppercase text-white/30 font-bold tracking-widest mb-2">Full Entry</p>
                            <p className="text-white/80 leading-relaxed">{entry.text}</p>
                          </div>
                          {entry.summary && (
                            <div className="p-4 bg-brand-500/5 rounded-2xl border border-brand-500/10 flex gap-3 italic text-sm text-brand-300">
                              <Sparkles size={16} className="shrink-0 mt-0.5" />
                              <span>{entry.summary}</span>
                            </div>
                          )}
                          {entry.suggestions?.length > 0 && (
                            <div>
                              <p className="text-xs uppercase text-white/30 font-bold tracking-widest mb-2">AI Suggestions</p>
                              <ul className="space-y-2">
                                {entry.suggestions.map((s, i) => (
                                  <li key={i} className="flex gap-2 text-sm text-white/60">
                                    <span className="text-brand-400 font-bold">→</span> {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default JournalsPage;