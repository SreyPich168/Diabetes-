import React, { useState, useRef } from 'react';
import { User } from 'firebase/auth';
import { X, Camera, Utensils, Droplet, Activity, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { addGlucoseLog, addNutritionLog, addInsulinLog } from '../services/logService';
import { analyzeMealImage } from '../services/geminiService';

interface LogModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export default function LogModal({ isOpen, onClose, user }: LogModalProps) {
  const [activeTab, setActiveTab] = useState<'glucose' | 'food' | 'insulin'>('glucose');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Form States
  const [glucoseValue, setGlucoseValue] = useState('');
  const [insulinUnits, setInsulinUnits] = useState('');
  const [insulinType, setInsulinType] = useState<'Bolus' | 'Basal'>('Bolus');
  const [foodName, setFoodName] = useState('');
  const [carbs, setCarbs] = useState('');
  const [note, setNote] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleReset = () => {
    setGlucoseValue('');
    setInsulinUnits('');
    setFoodName('');
    setCarbs('');
    setNote('');
    setLoading(false);
    setSuccess(false);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (activeTab === 'glucose') {
        await addGlucoseLog(user.uid, parseFloat(glucoseValue), note);
      } else if (activeTab === 'insulin') {
        await addInsulinLog(user.uid, parseFloat(insulinUnits), insulinType);
      } else if (activeTab === 'food') {
        await addNutritionLog(user.uid, { foodName, carbs: parseFloat(carbs), aiExtracted: false });
      }
      setSuccess(true);
      setTimeout(handleClose, 1500);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await analyzeMealImage(base64);
      if (result.foodName) setFoodName(result.foodName);
      if (result.carbs) setCarbs(result.carbs.toString());
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8">
          <header className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Log Health Data</h2>
            <button onClick={handleClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors text-slate-400">
              <X size={24} />
            </button>
          </header>

          <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl mb-8">
            <TabButton 
              active={activeTab === 'glucose'} 
              onClick={() => setActiveTab('glucose')} 
              icon={<Activity size={18} />} 
              label="Glucose" 
            />
            <TabButton 
              active={activeTab === 'food'} 
              onClick={() => setActiveTab('food')} 
              icon={<Utensils size={18} />} 
              label="Food" 
            />
            <TabButton 
              active={activeTab === 'insulin'} 
              onClick={() => setActiveTab('insulin')} 
              icon={<Droplet size={18} />} 
              label="Insulin" 
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="py-12 flex flex-col items-center justify-center text-center space-y-4"
                >
                  <div className="w-20 h-20 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center">
                    <CheckCircle2 size={48} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Success!</h3>
                  <p className="text-slate-500">Data logged successfully.</p>
                </motion.div>
              ) : (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-6"
                >
                  {activeTab === 'glucose' && (
                    <div className="space-y-4">
                      <InputGroup 
                        label="Glucose Concentration (mg/dL)" 
                        value={glucoseValue}
                        onChange={(e) => setGlucoseValue(e.target.value)}
                        placeholder="e.g. 104"
                        type="number"
                        required
                      />
                      <InputGroup 
                        label="Note (optional)" 
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Before breakfast, etc."
                      />
                    </div>
                  )}

                  {activeTab === 'food' && (
                    <div className="space-y-6">
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="p-8 border-2 border-dashed border-slate-100 rounded-3xl bg-slate-50 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-100 transition-all border-brand-blue/20"
                      >
                        <div className="w-16 h-16 bg-white shadow-sm rounded-2xl flex items-center justify-center text-brand-blue">
                          {loading ? <Loader2 className="animate-spin" /> : <Camera size={32} />}
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-slate-900">Scan with AI</div>
                          <div className="text-sm text-slate-500">Upload a photo to extract nutrition info</div>
                        </div>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          className="hidden" 
                          accept="image/*" 
                          onChange={handleImageUpload} 
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <InputGroup 
                          label="Food Name" 
                          value={foodName}
                          onChange={(e) => setFoodName(e.target.value)}
                          placeholder="Apple, Pizza..."
                          required
                        />
                        <InputGroup 
                          label="Carbs (g)" 
                          value={carbs}
                          onChange={(e) => setCarbs(e.target.value)}
                          placeholder="0"
                          type="number"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'insulin' && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <InputGroup 
                          label="Units" 
                          value={insulinUnits}
                          onChange={(e) => setInsulinUnits(e.target.value)}
                          placeholder="Units"
                          type="number"
                          required
                        />
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-slate-600 block px-1">Type</label>
                          <select 
                            value={insulinType}
                            onChange={(e) => setInsulinType(e.target.value as any)}
                            className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-brand-blue font-medium"
                          >
                            <option value="Bolus">Bolus (Fast)</option>
                            <option value="Basal">Basal (Long)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {!success && (
              <button 
                type="submit"
                disabled={loading}
                className="w-full p-5 bg-brand-blue text-white rounded-3xl font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="animate-spin" size={20} />}
                {loading ? 'Processing...' : 'Save Record'}
              </button>
            )}
          </form>
        </div>
      </motion.div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
        active 
          ? 'bg-white text-brand-blue shadow-sm' 
          : 'text-slate-400 hover:text-slate-600'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function InputGroup({ label, value, onChange, placeholder, type = "text", required = false }: any) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-slate-600 block px-1">{label}</label>
      <input 
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-brand-blue font-medium placeholder:text-slate-300"
      />
    </div>
  );
}
