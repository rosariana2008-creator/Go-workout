import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabs: { id: string; icon: LucideIcon; label: string }[];
}

export default function BottomNav({ activeTab, onTabChange, tabs }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-secondary-dark/80 backdrop-blur-xl border-t border-white/5 px-8 py-4 pb-10 z-50 flex justify-between items-center max-w-lg mx-auto rounded-t-[40px] shadow-2xl">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            id={`nav-${tab.id}`}
            onClick={() => onTabChange(tab.id)}
            className="flex flex-col items-center relative group"
          >
            <motion.div
              animate={{
                scale: isActive ? 1.2 : 1,
                y: isActive ? -4 : 0,
              }}
              className={`p-2 rounded-2xl transition-all duration-300 ${isActive ? 'text-primary bg-primary/10 shadow-lg shadow-primary/20' : 'text-slate-600 group-hover:text-slate-400'}`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
            </motion.div>
            <span className={`text-[8px] font-black uppercase tracking-[0.2em] mt-2 transition-all duration-300 ${isActive ? 'text-primary' : 'text-slate-600 group-hover:text-slate-400'}`}>
              {tab.label}
            </span>
            {isActive && (
              <motion.div
                layoutId="activeTabMarker"
                className="absolute -top-1 w-8 h-0.5 bg-primary rounded-full shadow-[0_0_8px_rgba(225,29,72,0.6)]"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
