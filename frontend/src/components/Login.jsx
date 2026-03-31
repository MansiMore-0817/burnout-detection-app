import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Mail, Lock } from 'lucide-react';
import Button from './ui/Button';
import Card from './ui/Card';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const endpoint = isLogin ? '/auth/login' : '/auth/signup';
    
    try {
      const res = await axios.post(`http://localhost:5000${endpoint}`, { email, password });
      if (isLogin) {
        onLogin(res.data.token, res.data.user);
      } else {
        setIsLogin(true);
        setError('Account created! Please log in.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 flex flex-col md:flex-row overflow-hidden bg-surface-900" style={{ height: '100vh' }}>
      {/* Left Column: Branding / Visual */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hidden md:flex flex-1 relative flex-col justify-center p-12 bg-btn-gradient"
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 max-w-lg">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8 p-3 bg-white/20 backdrop-blur-md rounded-2xl w-fit"
          >
            <Sparkles className="text-white" size={32} />
          </motion.div>
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Elevate your mind, <br/> 
            <span className="text-brand-200">protect your peace.</span>
          </h1>
          <p className="text-white/80 text-xl leading-relaxed mb-8">
            Experience AI-driven emotional intelligence designed to prevent burnout and foster mental well-being.
          </p>
          
          <div className="flex gap-6">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">10k+</span>
              <span className="text-white/60 text-sm">Users worldwide</span>
            </div>
            <div className="w-[1px] h-10 bg-white/20" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">AI-First</span>
              <span className="text-white/60 text-sm">Real-time analysis</span>
            </div>
          </div>
        </div>
        
        {/* Animated Orbs */}
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-[20%] left-[-5%] w-48 h-48 bg-brand-400/20 rounded-full blur-3xl" />
      </motion.div>

      {/* Right Column: Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 text-center md:text-left">
            <h2 className="text-3xl font-bold mb-2">
              {isLogin ? 'Welcome back' : 'Get started'}
            </h2>
            <p className="text-white/50">
              {isLogin ? 'Enter your details to continue your journey.' : 'Join Aura today and start mindful living.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70 flex items-center gap-2">
                <Mail size={16} className="text-brand-400" /> Email address
              </label>
              <input 
                type="email" 
                className="input-prime" 
                placeholder="name@company.com"
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/70 flex items-center gap-2">
                <Lock size={16} className="text-brand-400" /> Password
              </label>
              <input 
                type="password" 
                className="input-prime" 
                placeholder="••••••••"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
            </div>
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3 rounded-lg bg-risk/10 border border-risk/30 text-risk text-sm"
              >
                {error}
              </motion.div>
            )}
            
            <Button 
              type="submit" 
              className="w-full py-4 text-lg" 
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {isLogin ? 'Log In' : 'Create Account'}
                  <ArrowRight size={18} />
                </div>
              )}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-white/40 text-sm">
              {isLogin ? "New to Aura? " : "Already have an account? "}
              <button 
                type="button"
                className="text-brand-400 font-bold hover:text-brand-300 transition-colors"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
              >
                {isLogin ? 'Create an account' : 'Sign in instead'}
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
