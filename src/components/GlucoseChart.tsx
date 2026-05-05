import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  AreaChart,
  Area
} from 'recharts';
import { GlucoseLog } from '../types';

interface GlucoseChartProps {
  logs: GlucoseLog[];
}

export default function GlucoseChart({ logs }: GlucoseChartProps) {
  // Process logs for chart
  const data = [...logs]
    .sort((a, b) => {
      const t1 = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : new Date(a.timestamp).getTime();
      const t2 = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : new Date(b.timestamp).getTime();
      return t1 - t2;
    })
    .map(log => ({
      time: new Date(log.timestamp?.toDate ? log.timestamp.toDate() : log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      value: log.value,
    }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorGlucose" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2A5D8F" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#2A5D8F" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
        <XAxis 
          dataKey="time" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 10, fill: '#94a3b8' }} 
        />
        <YAxis 
          domain={[40, 250]} 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 10, fill: '#94a3b8' }}
          tickFormatter={(val) => `${val}`}
        />
        <Tooltip 
          contentStyle={{ 
            borderRadius: '16px', 
            border: 'none', 
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
            padding: '12px'
          }} 
          labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
        />
        
        {/* Target Range Shadows */}
        <ReferenceLine y={180} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'right', value: 'High', fill: '#ef4444', fontSize: 10 }} />
        <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'right', value: 'Low', fill: '#f59e0b', fontSize: 10 }} />
        
        <Area
          type="monotone"
          dataKey="value"
          stroke="#2A5D8F"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorGlucose)"
          animationDuration={1500}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
