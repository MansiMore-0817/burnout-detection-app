import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart2,
  PieChart,
  Lightbulb,
  Flame,
  Brain,
  Star
} from 'lucide-react';
import Card from './ui/Card';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const EMOTION_COLORS = {
  anxious:    '#f59e0b',
  stressed:   '#ef4444',
  neutral:    '#6b7280',
  calm:       '#10b981',
  happy:      '#3b82f6',
  burned_out: '#dc2626',
};

const WELLNESS_TIPS = {
  high_burnout: [
    'Schedule a digital detox day this week — no emails, no notifications.',
    'Break your workday into 90-minute focused blocks with mandatory breaks.',
    'Delegate at least one task today that you\'d normally do yourself.',
    'Practice the 4-7-8 breathing technique before bed tonight.',
  ],
  moderate: [
    'Try a 10-minute walk outside during your lunch break.',
    'Write three things you\'re grateful for before starting work.',
    'Set a hard stop time for work today and honor it.',
    'Reach out to one friend or colleague just to connect, not about work.',
  ],
  low_burnout: [
    'You\'re doing well! Keep up your current self-care routines.',
    'Consider helping a colleague who may be struggling.',
    'Explore a creative hobby outside of work this week.',
    'Reflect on what\'s working and document it for future reference.',
  ]
};

const StatCard = ({ title, value, sub, icon, color = 'brand', trend }) => (
  <Card className="flex flex-col gap-3" hover={false}>
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-widest text-white/30 font-bold">{title}</span>
      <div className={`text-${color}-400`}>{icon}</div>
    </div>
    <div className="flex items-end gap-2">
      <span className="text-4xl font-black">{value}</span>
      {trend !== undefined && (
        <span className={`mb-1 flex items-center gap-1 text-sm font-bold ${
          trend > 0 ? 'text-risk' : trend < 0 ? 'text-calm' : 'text-white/30'
        }`}>
          {trend > 0 ? <TrendingUp size={14} /> : trend < 0 ? <TrendingDown size={14} /> : <Minus size={14} />}
          {Math.abs(trend)}
        </span>
      )}
    </div>
    {sub && <p className="text-white/40 text-sm">{sub}</p>}
  </Card>
);

const InsightsPage = ({ token }) => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('30'); // days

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

  const filteredEntries = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - parseInt(timeframe));
    return entries.filter(e => new Date(e.timestamp) >= cutoff);
  }, [entries, timeframe]);

  // --- Derived stats ---
  const avgBurnout = useMemo(() => {
    if (!filteredEntries.length) return 0;
    return Math.round(filteredEntries.reduce((s, e) => s + e.burnout_score, 0) / filteredEntries.length);
  }, [filteredEntries]);

  const burnoutTrend = useMemo(() => {
    if (filteredEntries.length < 2) return 0;
    const half = Math.floor(filteredEntries.length / 2);
    const recent = filteredEntries.slice(0, half);
    const older = filteredEntries.slice(half);
    const recentAvg = recent.reduce((s, e) => s + e.burnout_score, 0) / recent.length;
    const olderAvg = older.reduce((s, e) => s + e.burnout_score, 0) / older.length;
    return Math.round(recentAvg - olderAvg);
  }, [filteredEntries]);

  const dominantEmotion = useMemo(() => {
    if (!filteredEntries.length) return '—';
    const counts = {};
    filteredEntries.forEach(e => { counts[e.emotion] = (counts[e.emotion] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0].replace('_', ' ');
  }, [filteredEntries]);

  // --- Chart data ---
  const burnoutTrendData = useMemo(() => {
    const sorted = [...filteredEntries].reverse();
    return {
      labels: sorted.map(e => new Date(e.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets: [{
        label: 'Burnout Score',
        data: sorted.map(e => e.burnout_score),
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#7c3aed',
      }]
    };
  }, [filteredEntries]);

  const emotionDoughnutData = useMemo(() => {
    const counts = {};
    filteredEntries.forEach(e => { counts[e.emotion] = (counts[e.emotion] || 0) + 1; });
    const labels = Object.keys(counts);
    return {
      labels: labels.map(l => l.replace('_', ' ')),
      datasets: [{
        data: labels.map(l => counts[l]),
        backgroundColor: labels.map(l => EMOTION_COLORS[l] || '#6b7280'),
        borderWidth: 0,
        hoverOffset: 8,
      }]
    };
  }, [filteredEntries]);

  const weeklyBarData = useMemo(() => {
    // Group by day of week
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const sums = Array(7).fill(0);
    const counts = Array(7).fill(0);
    filteredEntries.forEach(e => {
      const d = new Date(e.timestamp).getDay();
      sums[d] += e.burnout_score;
      counts[d]++;
    });
    const avgs = sums.map((s, i) => counts[i] ? Math.round(s / counts[i]) : null);
    return {
      labels: days,
      datasets: [{
        label: 'Avg Burnout',
        data: avgs,
        backgroundColor: avgs.map(v =>
          v === null ? 'rgba(255,255,255,0.05)' :
          v >= 80 ? 'rgba(239,68,68,0.6)' :
          v >= 50 ? 'rgba(245,158,11,0.6)' :
          'rgba(16,185,129,0.6)'
        ),
        borderRadius: 8,
        borderSkipped: false,
      }]
    };
  }, [filteredEntries]);

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(0,0,0,0.85)', padding: 10 } },
    scales: {
      y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.3)' } },
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)' } }
    }
  };

  const doughnutOpts = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: 'rgba(255,255,255,0.5)', padding: 14, font: { size: 12 }, boxWidth: 10, borderRadius: 4 }
      },
      tooltip: { backgroundColor: 'rgba(0,0,0,0.85)', padding: 10 }
    }
  };

  const tips = avgBurnout >= 70 ? WELLNESS_TIPS.high_burnout :
               avgBurnout >= 40 ? WELLNESS_TIPS.moderate :
               WELLNESS_TIPS.low_burnout;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-40 bg-white/5 rounded-3xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 lg:p-12">
      {/* Header */}
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <BarChart2 size={20} className="text-brand-400" />
            <span className="text-sm font-bold uppercase tracking-widest text-brand-400">Insights</span>
          </div>
          <h2 className="text-4xl font-black">Your Wellness Report</h2>
        </div>
        {/* Timeframe selector */}
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl p-1">
          {[['7', '7D'], ['30', '30D'], ['90', '90D']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setTimeframe(val)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                timeframe === val ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {filteredEntries.length === 0 ? (
        <div className="p-16 text-center text-white/20 italic border-2 border-dashed border-white/5 rounded-3xl">
          No entries in this time period. Start journaling to see insights!
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Avg Burnout"
              value={`${avgBurnout}%`}
              sub="Over selected period"
              icon={<Flame size={16} />}
              trend={burnoutTrend}
            />
            <StatCard
              title="Entries"
              value={filteredEntries.length}
              sub="Reflections logged"
              icon={<Brain size={16} />}
              color="calm"
            />
            <StatCard
              title="Top Emotion"
              value={dominantEmotion}
              sub="Most frequent state"
              icon={<Star size={16} />}
              color="caution"
            />
            <StatCard
              title="Best Score"
              value={`${Math.min(...filteredEntries.map(e => e.burnout_score))}%`}
              sub="Lowest burnout logged"
              icon={<TrendingDown size={16} />}
              color="calm"
            />
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Burnout trend line */}
            <Card className="lg:col-span-2" hover={false}>
              <h4 className="font-bold flex items-center gap-2 mb-6">
                <TrendingUp size={18} className="text-brand-400" /> Burnout Over Time
              </h4>
              <div className="h-52">
                <Line data={burnoutTrendData} options={chartOpts} />
              </div>
            </Card>

            {/* Emotion doughnut */}
            <Card hover={false}>
              <h4 className="font-bold flex items-center gap-2 mb-6">
                <PieChart size={18} className="text-brand-400" /> Emotion Mix
              </h4>
              <div className="h-52">
                <Doughnut data={emotionDoughnutData} options={doughnutOpts} />
              </div>
            </Card>
          </div>

          {/* Weekly pattern + Tips */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly bar */}
            <Card hover={false}>
              <h4 className="font-bold flex items-center gap-2 mb-6">
                <BarChart2 size={18} className="text-brand-400" /> Day-of-Week Pattern
              </h4>
              <div className="h-48">
                <Bar data={weeklyBarData} options={chartOpts} />
              </div>
            </Card>

            {/* Wellness tips */}
            <Card hover={false}>
              <h4 className="font-bold flex items-center gap-2 mb-6">
                <Lightbulb size={18} className="text-caution" /> Personalised Recommendations
              </h4>
              <div className="space-y-3">
                {tips.map((tip, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ x: 16, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.08 }}
                    className="flex gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 hover:border-brand-500/20 hover:bg-brand-500/5 transition-all"
                  >
                    <div className="h-6 w-6 rounded-lg bg-white/5 flex items-center justify-center text-[10px] text-white/30 font-bold shrink-0">
                      {idx + 1}
                    </div>
                    <p className="text-sm text-white/70">{tip}</p>
                  </motion.div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default InsightsPage;