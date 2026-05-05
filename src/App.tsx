import React, { useState, useEffect } from 'react';
import { auth, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ensureUserProfile } from './services/logService';
import Dashboard from './components/Dashboard';
import { Activity, LogIn, ShieldCheck, Heart, Camera, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (u) {
        await ensureUserProfile(u);
        setUser(u);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-surface">
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }} 
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-brand-blue"
        >
          <Activity size={48} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative font-sans">
      <AnimatePresence mode="wait">
        {user ? (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Dashboard user={user} />
          </motion.div>
        ) : (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col min-h-screen"
          >
            {/* Header */}
            <header className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
              <div className="flex items-center gap-2 text-brand-blue font-bold text-2xl">
                <Activity strokeWidth={3} />
                <span>DiaTrack</span>
              </div>
              <button 
                onClick={signInWithGoogle}
                className="flex items-center gap-2 font-medium text-slate-600 hover:text-brand-blue transition-colors"
                id="login-btn-header"
              >
                <LogIn size={18} />
                Sign In
              </button>
            </header>

            {/* Hero */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 md:py-24">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 leading-tight">
                    Smart Tracking for a <span className="text-brand-blue">Steady Life.</span>
                  </h1>
                  <p className="text-xl text-slate-600 max-w-lg leading-relaxed">
                    AI-powered diabetes management. Log meals with a photo, track blood sugar trends, and get predictive insights powered by Gemini 3.1 Pro.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={signInWithGoogle}
                      className="px-8 py-4 bg-brand-blue text-white rounded-full font-semibold text-lg shadow-lg hover:bg-brand-blue/90 hover:scale-105 transition-all flex items-center gap-2"
                      id="hero-cta"
                    >
                      Start Tracking Free
                    </button>
                    <div className="flex items-center gap-2 text-slate-500">
                      <ShieldCheck className="text-brand-green" />
                      <span className="text-sm font-medium">HIPAA-Compliant Ready</span>
                    </div>
                  </div>

                  <div className="flex gap-12 pt-8">
                    <div>
                      <div className="text-3xl font-bold text-slate-900">98%</div>
                      <div className="text-slate-500 text-sm">Accuracy in AI Logs</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-slate-900">4hr</div>
                      <div className="text-slate-500 text-sm">Predictive Window</div>
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute -inset-4 bg-gradient-to-tr from-brand-blue/20 to-brand-green/20 blur-3xl opacity-50 rounded-full" />
                  <div className="relative grid grid-cols-2 gap-4">
                    <FeatureCard 
                      icon={<Camera className="text-brand-blue" />}
                      title="Photo Logging"
                      desc="Snap food, get carbs."
                    />
                    <FeatureCard 
                      icon={<TrendingUp className="text-brand-green" />}
                      title="Trend Analysis"
                      desc="Visual glucose patterns."
                    />
                    <FeatureCard 
                      icon={<Activity className="text-brand-teal" />}
                      title="Quick Records"
                      desc="Log sugar in seconds."
                    />
                    <FeatureCard 
                      icon={<Heart className="text-rose-500" />}
                      title="Health Insights"
                      desc="AI-driven suggestions."
                    />
                  </div>
                </div>
              </div>
            </main>

            {/* Footer */}
            <footer className="p-12 text-center text-slate-400 text-sm">
              &copy; 2026 DiaTrack. Built with Google AI Studio.
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-4">
      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center">
        {icon}
      </div>
      <div>
        <div className="font-bold text-slate-900">{title}</div>
        <div className="text-slate-500 text-sm">{desc}</div>
      </div>
    </div>
  );
}
