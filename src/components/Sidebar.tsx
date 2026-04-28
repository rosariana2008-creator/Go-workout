import { motion } from 'motion/react';
import { LucideIcon, Zap, LogOut, TrendingUp } from 'lucide-react';
import Logo from './Logo';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: { id: string; icon: LucideIcon; label: string }[];
  userName?: string;
  photoURL?: string;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, onTabChange, tabs, userName, photoURL, onLogout }: SidebarProps) {
  return (
    <aside className="hidden md:flex flex-col w-80 bg-secondary-dark border-r border-white/5 p-8">
      <div className="mb-12 px-2">
        <Logo className="scale-110 origin-left" iconSize={24} />
      </div>

      <nav className="flex-1 space-y-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`w-full flex items-center gap-4 px-6 py-5 rounded-[32px] transition-all font-black uppercase tracking-[0.2em] text-[10px] italic group ${
                isActive 
                  ? 'bg-primary text-white shadow-[0_0_40px_rgba(225,29,72,0.3)] scale-[1.02]' 
                  : 'text-slate-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className={`p-3 rounded-2xl transition-colors ${isActive ? 'bg-white/20' : 'group-hover:bg-primary/10 group-hover:text-primary'}`}>
                <Icon size={18} />
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Fitness Pulse Widget */}
      <div className="my-8 p-6 bg-surface/40 rounded-[40px] border border-white/5 relative overflow-hidden group hover:border-primary/20 transition-all">
         <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
           <Zap size={80} className="text-secondary" />
         </div>
         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Elite Vitals</p>
         <div className="space-y-4">
            <div className="flex justify-between items-end">
               <div>
                  <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Weight Goal</p>
                  <p className="text-xl font-black text-white italic tracking-tighter">72.5 <span className="text-[8px] not-italic opacity-30">KG</span></p>
               </div>
               <div className="w-10 h-10 bg-secondary/10 rounded-xl flex items-center justify-center border border-secondary/20">
                  <TrendingUp size={16} className="text-secondary" />
               </div>
            </div>
            <div className="h-2 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
               <motion.div 
                 initial={{ width: 0 }}
                 whileInView={{ width: '75%' }}
                 transition={{ duration: 1.5, ease: "easeOut" }}
                 className="h-full bg-gradient-to-r from-primary to-secondary" 
               />
            </div>
         </div>
      </div>

      <div className="pt-8 border-t border-white/5">
        <div className="flex items-center gap-4 mb-4 px-2 group cursor-pointer" onClick={() => onTabChange('profile')}>
          <div className="w-14 h-14 rounded-[22px] overflow-hidden shadow-2xl ring-2 ring-white/5 flex-shrink-0 transition-transform group-hover:scale-110 border border-white/10">
            <img src={photoURL || `https://i.pravatar.cc/100?u=${userName}`} className="w-full h-full object-cover" />
          </div>
          <div className="overflow-hidden">
            <p className="text-base font-black text-white italic truncate uppercase tracking-tight antialiased">{userName || 'Athlete'}</p>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mt-0.5">ELITE STATUS</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-6 py-4 rounded-[32px] text-slate-600 hover:text-red-500 hover:bg-red-500/5 transition-all font-black text-[10px] uppercase tracking-[0.4em] italic group"
        >
          <div className="p-3 rounded-2xl group-hover:bg-red-500/10">
            <LogOut size={18} />
          </div>
          <span>Terminate</span>
        </button>
      </div>
    </aside>
  );
}
