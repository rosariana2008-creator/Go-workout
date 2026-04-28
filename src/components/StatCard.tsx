import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  unit?: string;
  color: string;
  trend?: {
    value: string;
    isUp: boolean;
  };
}

export default function StatCard({ icon: Icon, label, value, unit, color, trend }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-surface p-5 rounded-[32px] shadow-lg border border-white/5 flex flex-col gap-4 relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <Icon size={40} className={color.replace('bg-', 'text-')} />
      </div>
      <div className="flex justify-between items-start relative z-10">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-20`}>
          <Icon size={20} className={color.replace('bg-', 'text-')} />
        </div>
        {trend && (
          <div className={`text-[10px] font-black px-2 py-0.5 rounded-full ${trend.isUp ? 'bg-primary/20 text-primary' : 'bg-rose-500/20 text-rose-500'} uppercase tracking-tight`}>
            {trend.isUp ? '↑' : '↓'} {trend.value}
          </div>
        )}
      </div>
      <div className="relative z-10">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{label}</p>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-2xl font-black text-white italic tracking-tighter">{value}</span>
          {unit && <span className="text-slate-500 text-[10px] font-black uppercase tracking-tighter ml-1">{unit}</span>}
        </div>
      </div>
    </motion.div>
  );
}
