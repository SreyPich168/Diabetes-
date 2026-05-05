import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  Activity, 
  Plus, 
  Camera, 
  Utensils, 
  Droplet, 
  LineChart as ChartIcon, 
  TrendingUp, 
  Settings,
  Bell
} from 'lucide-react';
import { 
  subscribeGlucoseLogs, 
  subscribeNutritionLogs, 
  subscribeInsulinLogs 
} from '../services/logService';
import { GlucoseLog, NutritionLog, InsulinLog, Insight } from '../types';
import GlucoseChart from './GlucoseChart';
import LogModal from './LogModal';
import { getHealthInsights } from '../services/geminiService';
import { motion } from 'motion/react';

interface DashboardProps {
  user: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [glucoseLogs, setGlucoseLogs] = useState<GlucoseLog[]>([]);
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLog[]>([]);
  const [insulinLogs, setInsulinLogs] = useState<InsulinLog[]>([]);
  const [insight, setInsight] = useState<Insight | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'daily' | 'trends'>('daily');

  useEffect(() => {
    const unsubG = subscribeGlucoseLogs(user.uid, setGlucoseLogs);
    const unsubN = subscribeNutritionLogs(user.uid, setNutritionLogs);
    const unsubI = subscribeInsulinLogs(user.uid, setInsulinLogs);

    return () => {
      unsubG();
      unsubN();
      unsubI();
    };
  }, [user.uid]);

  // Update insights when data changes
  useEffect(() => {
    if (glucoseLogs.length > 0) {
      getHealthInsights(glucoseLogs, nutritionLogs, insulinLogs).then(setInsight);
    }
  }, [glucoseLogs, nutritionLogs, insulinLogs]);

  const lastReading = glucoseLogs[0];
  const avgGlucose = glucoseLogs.length > 0 
    ? Math.round(glucoseLogs.reduce((acc, log) => acc + log.value, 0) / glucoseLogs.length) 
    : 0;

  return (
    <div className="flex bg-slate-50 min-h-screen pb-24 md:pb-0">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-2 text-brand-blue font-bold text-2xl mb-12">
          <Activity strokeWidth={3} />
          <span>DiaTrack</span>
        </div>
        
        <nav className="space-y-4 flex-1">
          <SidebarLink active={activeTab === 'daily'} onClick={() => setActiveTab('daily')} icon={<Activity size={20} />} label="Overview" />
          <SidebarLink active={activeTab === 'trends'} onClick={() => setActiveTab('trends')} icon={<ChartIcon size={20} />} label="Trends" />
          <SidebarLink icon={<Utensils size={20} />} label="Dietary" />
          <SidebarLink icon={<Droplet size={20} />} label="Insulin" />
        </nav>

        <div className="pt-6 border-t border-slate-100 flex items-center gap-3">
          <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} className="w-10 h-10 rounded-full" alt="profile" />
          <div className="overflow-hidden">
            <div className="font-semibold truncate text-sm">{user.displayName}</div>
            <div className="text-xs text-slate-500 truncate">Premium Member</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto p-6 md:p-10 space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Good Day, {user.displayName?.split(' ')[0]}</h2>
            <p className="text-slate-500">Here's your diabetic overview for today.</p>
          </div>
          <div className="flex gap-4">
            <button className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-500 hover:text-brand-blue transition-colors">
              <Bell size={20} />
            </button>
            <button className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-500 hover:text-brand-blue transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard 
            label="Last Reading" 
            value={`${lastReading?.value || '--'}`} 
            unit="mg/dL" 
            trend={lastReading ? (lastReading.value > 140 ? 'high' : lastReading.value < 70 ? 'low' : 'normal') : 'normal'}
            time={lastReading ? "Just now" : "No data"}
          />
          <StatCard 
            label="Daily Average" 
            value={`${avgGlucose || '--'}`} 
            unit="mg/dL" 
            trend="normal"
            time="Last 24h"
          />
          <StatCard 
            label="Time in Range" 
            value="84" 
            unit="%" 
            trend="high"
            time="Goal: 70%+"
          />
        </section>

        {/* AI Insight Bar */}
        {insight && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`p-6 rounded-3xl border flex flex-col md:flex-row gap-6 items-start md:items-center ${
              insight.risk === 'high' ? 'bg-rose-50 border-rose-100' : 
              insight.risk === 'medium' ? 'bg-amber-50 border-amber-100' : 'bg-brand-green/5 border-brand-green/10'
            }`}
          >
            <div className={`p-4 rounded-2xl flex items-center justify-center ${
              insight.risk === 'high' ? 'bg-rose-500 text-white' : 
              insight.risk === 'medium' ? 'bg-amber-500 text-white' : 'bg-brand-green text-white'
            }`}>
              <TrendingUp size={24} />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">AI Predictive Insight</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
                  insight.risk === 'high' ? 'bg-rose-100 text-rose-700' : 
                  insight.risk === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-brand-green/10 text-brand-green'
                }`}>
                  {insight.risk} risk
                </span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed">{insight.prediction}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {insight.suggestions.map((s, i) => (
                  <span key={i} className="text-[10px] bg-white/80 px-2 py-1 rounded-lg border border-slate-100 text-slate-600">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold hover:bg-slate-50 transition-colors">
              Manage Regimen
            </button>
          </motion.div>
        )}

        {/* Chart Section */}
        <section className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <ChartIcon className="text-brand-blue" />
              Glucose Trends
            </h3>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-slate-50 text-brand-blue font-bold rounded-xl text-sm">24H</button>
              <button className="px-4 py-2 text-slate-400 font-bold rounded-xl text-sm hover:bg-slate-50">7D</button>
              <button className="px-4 py-2 text-slate-400 font-bold rounded-xl text-sm hover:bg-slate-50">30D</button>
            </div>
          </div>
          <div className="h-[300px]">
            <GlucoseChart logs={glucoseLogs} />
          </div>
        </section>

        {/* Recent Activity Mini List */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Utensils className="text-amber-500" />
              Recent Meals
            </h3>
            <div className="space-y-4">
              {nutritionLogs.slice(0, 3).map(log => (
                <div key={log.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <div className="font-bold">{log.foodName}</div>
                    <div className="text-xs text-slate-500">{log.carbs}g Carbs &bull; {log.calories} kcal</div>
                  </div>
                  {log.aiExtracted && (
                    <span className="text-[10px] px-2 py-1 bg-brand-blue/10 text-brand-blue rounded-lg font-bold uppercase">AI Scanned</span>
                  )}
                </div>
              ))}
              {nutritionLogs.length === 0 && <p className="text-slate-400 italic text-sm">No meals logged yet.</p>}
            </div>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Droplet className="text-sky-500" />
              Insulin Doses
            </h3>
            <div className="space-y-4">
              {insulinLogs.slice(0, 3).map(log => (
                <div key={log.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div>
                    <div className="font-bold">{log.units} Units {log.type}</div>
                    <div className="text-xs text-slate-500">Logged at {new Date(log.timestamp?.toDate ? log.timestamp.toDate() : log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              ))}
              {insulinLogs.length === 0 && <p className="text-slate-400 italic text-sm">No insulin doses logged today.</p>}
            </div>
          </div>
        </div>
      </main>

      {/* Floating Bottom Action Bar (Mobile Preferred) */}
      <div className="fixed bottom-0 left-0 right-0 p-4 md:p-8 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent pointer-events-none flex justify-center">
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="glass pointer-events-auto flex items-center gap-2 p-2 rounded-full shadow-2xl border border-brand-blue/10 overflow-hidden"
        >
          <button 
            onClick={() => setIsLogModalOpen(true)}
            className="flex items-center gap-2 px-6 py-4 bg-brand-blue text-white rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
          >
            <Plus size={20} />
            Quick Log Data
          </button>
          <button 
            onClick={() => setIsLogModalOpen(true)}
            className="p-4 bg-white text-brand-blue hover:bg-slate-100 rounded-full transition-colors hidden sm:block"
          >
            <Camera size={20} />
          </button>
        </motion.div>
      </div>

      <LogModal 
        isOpen={isLogModalOpen} 
        onClose={() => setIsLogModalOpen(false)} 
        user={user}
      />
    </div>
  );
}

function SidebarLink({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
        active 
          ? 'bg-brand-blue text-white shadow-md' 
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ label, value, unit, trend, time }: { label: string, value: string, unit: string, trend: 'low' | 'normal' | 'high', time: string }) {
  const trendColor = trend === 'high' ? 'text-rose-500' : trend === 'low' ? 'text-amber-500' : 'text-brand-green';
  
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
      <div className="flex justify-between items-start">
        <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">{label}</span>
        <span className="text-xs font-semibold px-2 py-1 bg-slate-50 rounded-lg text-slate-400">{time}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-4xl font-bold ${trendColor}`}>{value}</span>
        <span className="text-slate-400 font-medium">{unit}</span>
      </div>
    </div>
  );
}
