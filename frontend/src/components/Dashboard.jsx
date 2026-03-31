import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LogOut, 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar,
  Cloud,
  Moon,
  Sun,
  LayoutDashboard,
  BrainCircuit,
  MessageSquareHeart,
  Sparkles
} from 'lucide-react';

import JournalInput from './JournalInput';
import JournalsPage from './JournalsPage';
import InsightsPage from './InsightsPage';
import Card from './ui/Card';
import Button from './ui/Button';
import Badge from './ui/Badge';
import Modal from './ui/Modal';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  Title, 
  Tooltip, 
  Legend,
  Filler
);

const BurnoutGauge = ({ score }) => {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  
  const getColor = () => {
    if (score >= 80) return '#ef4444';
    if (score >= 50) return '#f59e0b';
    return '#10b981';
  };

  return (
    <div className="relative flex items-center justify-center">
      <svg className="w-40 h-40 transform -rotate-90">
        <circle
          cx="80" cy="80" r={radius}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="12"
          fill="transparent"
        />
        <motion.circle
          cx="80" cy="80" r={radius}
          stroke={getColor()}
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold">{score}</span>
        <span className="text-xs uppercase text-white/40 tracking-widest font-semibold">Burnout</span>
      </div>
    </div>
  );
};

// ─── NAV CONFIG ──────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'journals',  label: 'Journals',  icon: MessageSquareHeart },
  { id: 'insights',  label: 'Insights',  icon: TrendingUp },
];

// ─── DASHBOARD HOME VIEW ────────────────────────────────────
const DashboardHome = ({ user, token, onLogout }) => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const res = await axios.get('http://localhost:5000/entries', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEntries(res.data);
      if (res.data[0]?.burnout_score >= 80) setShowModal(true);
    } catch (err) {
      if (err.response?.status === 401) {
        onLogout();
      } else {
        console.error('Fetch entries failed', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNewEntry = (entry) => {
    setEntries([entry, ...entries]);
    if (entry.burnout_score >= 80) setShowModal(true);
  };

  const latestEntry = entries[0];
  const burnoutScore = latestEntry ? latestEntry.burnout_score : 0;

  const chartData = {
    labels: [...entries].reverse().map(e => new Date(e.timestamp).toLocaleDateString()),
    datasets: [{
      label: 'Burnout Score Trend',
      data: [...entries].reverse().map(e => e.burnout_score),
      borderColor: '#7c3aed',
      backgroundColor: 'rgba(124, 58, 237, 0.1)',
      tension: 0.4,
      fill: true,
      pointRadius: 4,
      pointBackgroundColor: '#7c3aed'
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', padding: 12 }
    },
    scales: {
      y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.3)', padding: 10 } },
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)', padding: 10 } }
    }
  };

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return { text: 'Good morning', icon: <Sun className="text-yellow-400" /> };
    if (hours < 18) return { text: 'Good afternoon', icon: <Cloud className="text-blue-300" /> };
    return { text: 'Good evening', icon: <Moon className="text-brand-300" /> };
  };

  const greeting = getGreeting();

  return (
    <>
      <div className="max-w-7xl mx-auto p-6 lg:p-12">
        {/* Header */}
        <header className="flex justify-between items-end mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2 text-brand-400">
              {greeting.icon}
              <span className="text-sm font-bold uppercase tracking-widest">{greeting.text}</span>
            </div>
            <h2 className="text-4xl font-black">{user?.email.split('@')[0]}</h2>
          </div>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/10 hidden sm:flex items-center gap-3">
            <Calendar size={18} className="text-white/40" />
            <span className="font-medium text-white/60">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </header>

        {/* Top Row: Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <Card className="flex flex-col items-center justify-center py-10" hover={false}>
            <BurnoutGauge score={burnoutScore} />
            <p className="mt-6 text-white/50 text-sm max-w-[200px] text-center leading-relaxed">
              Analysis based on your most recent reflections.
            </p>
          </Card>

          <Card className="flex flex-col h-full overflow-hidden" hover={false}>
            <div className="flex items-center justify-between mb-8">
              <h4 className="font-bold flex items-center gap-2">
                <TrendingUp size={18} className="text-brand-400" /> Progression
              </h4>
              <div className="h-2 w-2 rounded-full bg-brand-400 animate-pulse" />
            </div>
            <div className="flex-1 min-h-[140px]">
              <Line data={chartData} options={chartOptions} />
            </div>
          </Card>

          <Card className="flex flex-col" hover={false}>
            <h4 className="font-bold flex items-center gap-2 mb-8">
              <CheckCircle2 size={18} className="text-calm" /> AI Insights
            </h4>
            <div className="space-y-4">
              <AnimatePresence mode='wait'>
                {latestEntry?.suggestions ? (
                  latestEntry.suggestions.map((tip, idx) => (
                    <motion.div 
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      key={idx} 
                      className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-4 group hover:bg-brand-500/10 hover:border-brand-500/20 transition-all cursor-default"
                    >
                      <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center text-xs text-white/40 font-bold shrink-0">
                        0{idx + 1}
                      </div>
                      <span className="text-sm font-medium text-white/80 group-hover:text-brand-50">{tip}</span>
                    </motion.div>
                  ))
                ) : (
                  <div className="h-32 flex items-center justify-center text-white/20 text-sm italic">
                    Start writing to see insights
                  </div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </div>

        {/* Bottom Grid: New Input + History */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
          <JournalInput onNewEntry={handleNewEntry} token={token} />
          
          <div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold flex items-center gap-3">
                <Activity size={20} className="text-white/20" /> Reflection History
              </h3>
              <Badge variant="neutral">{entries.length} Entries</Badge>
            </div>
            
            <div className="space-y-6">
              {entries.length === 0 && !loading && (
                <div className="p-12 text-center text-white/20 italic border-2 border-dashed border-white/5 rounded-3xl">
                  Nothing found yet. Use the reflection tool above to begin.
                </div>
              )}
              {entries.map((entry) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  key={entry.id} 
                  className="p-6 bg-white/5 rounded-3xl border border-white/5 hover:border-white/10 transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <Badge variant={entry.emotion}>
                      {entry.emotion.replace('_', ' ')}
                    </Badge>
                    <span className="text-[10px] uppercase font-black text-white/30 tracking-widest">
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-lg leading-relaxed text-white/80 group-hover:text-white transition-colors mb-4">{entry.text}</p>
                  <div className="p-4 bg-brand-500/5 rounded-2xl border border-brand-500/10 flex gap-3 italic text-sm text-brand-300">
                    <Sparkles size={16} className="shrink-0" />
                    <span>{entry.summary}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Alert Modal */}
      <Modal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        title="Burnout Warning"
      >
        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 bg-risk/20 rounded-full flex items-center justify-center text-risk mb-6">
            <AlertTriangle size={40} />
          </div>
          <h4 className="text-2xl font-bold mb-4 text-risk">You're at Critical Risk</h4>
          <p className="text-white/60 leading-relaxed mb-8">
            Aura has detected severe emotional stress levels ({burnoutScore}%). We strongly recommend you pause and prioritize your mental health right now.
          </p>
          <div className="w-full text-left bg-white/5 p-6 rounded-2xl border border-white/10">
            <p className="text-sm font-bold uppercase tracking-widest text-white/40 mb-3">Immediate Actions</p>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-2">✔ Pause current work for 30 minutes</li>
              <li className="flex gap-2">✔ Perform a 5-minute deep breathing exercise</li>
              <li className="flex gap-2">✔ Reach out to a close friend or colleague</li>
            </ul>
          </div>
        </div>
      </Modal>
    </>
  );
};

// ─── MAIN DASHBOARD SHELL ───────────────────────────────────
const Dashboard = ({ user, token, onLogout }) => {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'journals': return <JournalsPage token={token} />;
      case 'insights': return <InsightsPage token={token} />;
      default:         return <DashboardHome user={user} token={token} onLogout={onLogout} />;
    }
  };

  return (
    <div className="min-h-screen bg-surface-900 flex text-white font-sans">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 border-r border-white/5 p-6 flex flex-col items-center lg:items-start shrink-0 backdrop-blur-md">
        <div className="flex items-center gap-3 mb-12 p-3">
          <div className="w-10 h-10 bg-btn-gradient rounded-xl flex items-center justify-center">
            <BrainCircuit size={24} />
          </div>
          <span className="text-xl font-black hidden lg:block uppercase tracking-tighter">Aura</span>
        </div>
        
        <nav className="flex-1 space-y-2 w-full">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button
                key={id}
                onClick={() => setActivePage(id)}
                className={`flex items-center gap-4 p-4 w-full rounded-2xl transition-all ${
                  isActive
                    ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                    : 'text-white/50 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                <Icon size={20} />
                <span className="hidden lg:block font-bold">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto w-full pt-6 border-t border-white/5">
          <button
            onClick={onLogout}
            className="flex items-center gap-4 p-4 w-full rounded-2xl text-risk/50 hover:bg-risk/10 hover:text-risk transition-all"
          >
            <LogOut size={20} />
            <span className="hidden lg:block">Logout</span>
          </button>
        </div>
      </aside>

      {/* Page Content */}
      <main className="flex-1 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default Dashboard;