import { motion } from 'motion/react';
import { Play, Flame, Clock } from 'lucide-react';

interface WorkoutCardProps {
  title: string;
  category: string;
  duration: string;
  calories: string;
  image: string;
  level: string;
  onClick?: () => void;
}

export default function WorkoutCard({ title, category, duration, calories, image, level, onClick }: WorkoutCardProps) {
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative w-full rounded-[32px] overflow-hidden aspect-[4/3] shadow-md group cursor-pointer"
    >
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      
      <div className="absolute top-4 left-4">
        <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
          {category}
        </div>
      </div>

      <div className="absolute bottom-5 left-5 right-5">
        <div className="flex items-center gap-2 mb-1">
           <div className="bg-primary px-2 py-0.5 rounded-md text-[10px] font-bold text-white uppercase">
            {level}
          </div>
        </div>
        <h3 className="text-xl text-white mb-2 leading-tight">{title}</h3>
        
        <div className="flex items-center gap-4 text-white/90">
          <div className="flex items-center gap-1">
            <Clock size={14} className="text-primary" />
            <span className="text-sm font-medium">{duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <Flame size={14} className="text-primary" />
            <span className="text-sm font-medium">{calories} kcal</span>
          </div>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="absolute bottom-5 right-5 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300"
      >
        <Play size={20} className="text-primary fill-current ml-1" />
      </motion.button>
    </motion.div>
  );
}
