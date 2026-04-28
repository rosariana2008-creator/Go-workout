import { Dumbbell, Activity } from 'lucide-react';

interface LogoProps {
  className?: string;
  iconSize?: number;
}

export default function Logo({ className = "", iconSize = 24 }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative">
        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 transform -rotate-6">
          <Dumbbell size={iconSize} className="text-white transform rotate-6" />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-secondary rounded-full flex items-center justify-center shadow-md">
          <Activity size={10} className="text-white" />
        </div>
      </div>
      <span className="text-2xl font-display tracking-tight text-slate-800">
        Fit<span className="text-primary">Life</span>
      </span>
    </div>
  );
}
