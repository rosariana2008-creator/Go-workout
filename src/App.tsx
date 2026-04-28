import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Dumbbell, 
  Utensils, 
  TrendingUp, 
  User, 
  Users,
  Search,
  Bell,
  Heart,
  Droplets,
  Zap,
  Activity,
  Moon,
  Footprints,
  ChevronRight,
  ArrowRight,
  Play,
  CheckCircle2,
  Trophy,
  Filter,
  Plus,
  Flame,
  Clock,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  Settings,
  Trash2,
  Edit3,
  Camera,
  Eye,
  EyeOff
} from 'lucide-react';

// API
import { api } from './lib/api';

// Components
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import WorkoutCard from './components/WorkoutCard';
import Button from './components/Button';
import Logo from './components/Logo';

// Types
type Screen = 
  | 'splash' 
  | 'onboarding' 
  | 'auth' 
  | 'dashboard' 
  | 'workouts' 
  | 'workout_detail' 
  | 'active_workout' 
  | 'nutrition' 
  | 'progress' 
  | 'community' 
  | 'profile'
  | 'health'
  | 'admin_dashboard';

interface UserProfile {
  id: number;
  email: string;
  role: 'user' | 'admin';
  displayName?: string;
  photoURL?: string;
  height?: number;
  weight?: number;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('splash');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const user = await api.getMe();
      setProfile(user);
      if (currentScreen === 'auth' || currentScreen === 'splash' || currentScreen === 'onboarding') {
        setCurrentScreen('dashboard');
      }
    } catch (err) {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (currentScreen === 'splash' && !loading) {
      const timer = setTimeout(() => {
        if (!profile) {
          setCurrentScreen('onboarding');
        } else {
          setCurrentScreen('dashboard');
        }
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [currentScreen, profile, loading]);

  const tabs = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'workouts', icon: Dumbbell, label: 'Latihan' },
    { id: 'health', icon: Activity, label: 'Kesehatan' },
    { id: 'community', icon: Users, label: 'Sosial' },
    { id: 'nutrition', icon: Utensils, label: 'Nutrisi' },
    { id: 'profile', icon: User, label: 'Profil' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('fitlife_token');
    setProfile(null);
    setCurrentScreen('auth');
  };

  const renderScreen = () => {
    if (loading && currentScreen !== 'splash') return <LoadingView />;

    switch (currentScreen) {
      case 'splash':
        return <SplashScreen />;
      case 'onboarding':
        return <OnboardingScreen onComplete={() => setCurrentScreen('auth')} />;
      case 'auth':
        return <AuthScreen onLogin={checkAuth} />;
      case 'dashboard':
        return <DashboardScreen onNavigate={setCurrentScreen} profile={profile} />;
      case 'workouts':
        return <WorkoutsScreen onNavigate={setCurrentScreen} />;
      case 'workout_detail':
        return <WorkoutDetailScreen onBack={() => setCurrentScreen('workouts')} onStart={() => setCurrentScreen('active_workout')} />;
      case 'active_workout':
        return <ActiveWorkoutScreen onComplete={() => setCurrentScreen('dashboard')} />;
      case 'nutrition':
        return <NutritionScreen />;
      case 'community':
        return <CommunityScreen />;
      case 'health':
        return <BodyMetricsScreen profile={profile} onUpdate={checkAuth} />;
      case 'profile':
        return <ProfileScreen profile={profile} onLogout={handleLogout} onNavigate={setCurrentScreen} onUpdateProfile={checkAuth} />;
      case 'admin_dashboard':
        return <AdminDashboardScreen onBack={() => setCurrentScreen('profile')} />;
      default:
        return <DashboardScreen onNavigate={setCurrentScreen} profile={profile} />;
    }
  };

  return (
    <div className="min-h-screen bg-black flex justify-center items-stretch md:items-center py-0 md:py-8 lg:py-12 px-0 md:px-4 lg:px-8">
      <div className="relative w-full md:max-w-4xl lg:max-w-6xl min-h-[100dvh] md:min-h-[700px] lg:min-h-[850px] bg-background md:rounded-[40px] shadow-2xl ring-1 ring-white/5 flex flex-col md:flex-row overflow-hidden border border-white/5">
        
        {/* Desktop Sidebar */}
        {['dashboard', 'workouts', 'community', 'nutrition', 'profile', 'health', 'admin_dashboard'].includes(currentScreen) && (
          <Sidebar 
            activeTab={['workout_detail', 'active_workout'].includes(currentScreen) ? 'workouts' : (currentScreen === 'admin_dashboard' ? 'profile' : currentScreen)}
            onTabChange={(id) => setCurrentScreen(id as Screen)}
            tabs={tabs}
            userName={profile?.displayName || profile?.email?.split('@')[0]}
            photoURL={profile?.photoURL}
            onLogout={handleLogout}
          />
        )}
        
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          <div className="flex-1 overflow-y-auto no-scrollbar pb-24 md:pb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="max-w-3xl mx-auto w-full h-full"
              >
                {renderScreen()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mobile Bottom Nav */}
          {['dashboard', 'workouts', 'community', 'nutrition', 'profile', 'health', 'admin_dashboard'].includes(currentScreen) && (
            <div className="absolute bottom-0 left-0 right-0 md:hidden">
              <div className="max-w-md mx-auto w-full">
                <BottomNav 
                  activeTab={['workout_detail', 'active_workout'].includes(currentScreen) ? 'workouts' : (currentScreen === 'admin_dashboard' ? 'profile' : currentScreen)} 
                  onTabChange={(id) => setCurrentScreen(id as Screen)} 
                  tabs={tabs} 
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingView() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

function BodyMetricsScreen({ profile, onUpdate }: { profile: UserProfile | null; onUpdate: () => void }) {
  const [height, setHeight] = useState(profile?.height?.toString() || '');
  const [weight, setWeight] = useState(profile?.weight?.toString() || '');
  const [saving, setSaving] = useState(false);

  const h = Number(height);
  const w = Number(weight);
  const bmiValue = h && w ? (w / Math.pow(h / 100, 2)).toFixed(1) : null;

  const getBMICategory = (val: number) => {
    if (val < 18.5) return { label: 'Underweight', color: 'text-blue-400', bg: 'bg-blue-500/10' };
    if (val < 25) return { label: 'Normal', color: 'text-green-400', bg: 'bg-green-500/10' };
    if (val < 30) return { label: 'Overweight', color: 'text-orange-400', bg: 'bg-orange-500/10' };
    return { label: 'Obese', color: 'text-red-400', bg: 'bg-red-500/10' };
  };

  const category = bmiValue ? getBMICategory(Number(bmiValue)) : null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ 
        displayName: profile?.displayName || '', 
        photoURL: profile?.photoURL || '',
        height: h,
        weight: w
      });
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 pt-16 space-y-8 pb-32">
       <div>
         <p className="text-[10px] text-primary font-bold uppercase tracking-widest mb-1">Body Tracking</p>
         <h2 className="text-3xl font-black text-white italic uppercase antialiased">Komposisi Tubuh</h2>
       </div>

             <div className="bg-surface p-8 rounded-[40px] shadow-2xl border border-white/5 space-y-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Activity size={120} className="text-primary" />
                </div>
                <div className="grid grid-cols-2 gap-6 relative z-10">
                   <div className="space-y-3">
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Tinggi (cm)</label>
                      <input 
                        type="number"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white font-black italic focus:ring-2 focus:ring-primary/20 transition-all focus:border-primary/50 outline-none"
                        placeholder="0"
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Berat (kg)</label>
                      <input 
                        type="number"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white font-black italic focus:ring-2 focus:ring-primary/20 transition-all focus:border-primary/50 outline-none"
                        placeholder="0"
                      />
                   </div>
                </div>

                <Button 
                  className="w-full py-5 text-[10px] font-black uppercase tracking-[0.3em] bg-primary hover:bg-primary-dark transition-all shadow-2xl shadow-primary/30 relative z-10"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? 'MEMPROSES...' : 'PERBARUI BIOMETRIK'}
                </Button>
             </div>

       {bmiValue && (
         <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           className="bg-surface p-10 rounded-[40px] shadow-2xl border border-white/5 text-center space-y-6 relative overflow-hidden"
         >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity size={100} className="text-primary" />
            </div>
            <div className="space-y-1 relative z-10">
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Indeks Massa Tubuh (BMI)</p>
              <h3 className="text-7xl font-black text-white italic tracking-tighter">{bmiValue}</h3>
            </div>
            
            <div className={`relative z-10 inline-block px-8 py-3 rounded-2xl ${category?.bg} ${category?.color} text-[10px] font-black uppercase tracking-[0.3em] border border-white/5 shadow-inner`}>
               {category?.label}
            </div>

            <p className="relative z-10 text-slate-400 text-xs leading-relaxed max-w-xs mx-auto font-medium">
              {Number(bmiValue) < 18.5 && "Asupan nutrisi yang lebih tinggi dan latihan beban direkomendasikan untuk massa otot sehat."}
              {Number(bmiValue) >= 18.5 && Number(bmiValue) < 25 && "Kondisi tubuhmu ideal! Pertahankan dedikasi dalam latihan dan pola makan sehat."}
              {Number(bmiValue) >= 25 && Number(bmiValue) < 30 && "Fokus pada konsistensi latihan kardio dan pantau asupan kalori harianmu."}
              {Number(bmiValue) >= 30 && "Konsultasi dengan ahli gizi sangat disarankan untuk mencapai berat badan yang lebih sehat secara bertahap."}
            </p>
         </motion.div>
       )}
    </div>
  );
}

// --- Screens ---

function SplashScreen() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-black overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative z-10"
      >
        <Logo className="flex-col !gap-8" iconSize={50} />
      </motion.div>

      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 240, opacity: 1 }}
        transition={{ delay: 0.5, duration: 1.5 }}
        className="h-1.5 bg-slate-100 rounded-full mt-16 overflow-hidden relative z-10"
      >
        <motion.div 
          animate={{ x: [-240, 240] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="h-full w-1/2 bg-primary rounded-full"
        />
      </motion.div>
      <p className="mt-6 text-slate-300 text-xs font-bold uppercase tracking-[0.2em] relative z-10">Mempersiapkan Latihanmu</p>
    </div>
  );
}

function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: "Find Your Best Workout",
      desc: "Discover hundreds of workouts tailored to your goals.",
      image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop"
    },
    {
      title: "Track Your Progress",
      desc: "See your achievements and stay motivated throughout your journey.",
      image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop"
    },
    {
      title: "Healthier Every Day",
      desc: "Expert nutrition plans and habit tracking for a better you.",
      image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=800&auto=format&fit=crop"
    }
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <motion.img
        key={steps[step].image}
        src={steps[step].image}
        className="absolute inset-0 w-full h-[60%] object-cover grayscale opacity-60"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-x-0 bottom-0 top-[40%] bg-gradient-to-t from-black via-black to-transparent" />
      
      <div className="absolute bottom-0 inset-x-0 p-8 pb-16 bg-black rounded-t-[48px] border-t border-white/5">
        <div className="flex gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-primary shadow-[0_0_15px_rgba(225,29,72,0.5)]' : 'w-2 bg-white/10'}`} />
          ))}
        </div>
        
        <h2 className="text-3xl mb-4 leading-tight font-black text-white italic uppercase tracking-tighter antialiased">{steps[step].title}</h2>
        <p className="text-slate-500 mb-12 text-lg leading-relaxed font-medium italic">{steps[step].desc}</p>
        
        <div className="flex gap-4">
          {step > 0 && (
            <Button variant="outline" className="flex-1 bg-white/5 border-white/10 text-white rounded-3xl" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button 
            className="flex-1 group rounded-3xl" 
            onClick={() => step < steps.length - 1 ? setStep(step + 1) : onComplete()}
          >
            {step === steps.length - 1 ? "Get Started" : "Next"}
            <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function AuthScreen({ onLogin }: { onLogin: () => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (isRegister && password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      setLoading(false);
      return;
    }
    
    try {
      if (isRegister) {
        await api.register({ email, password, displayName });
      }
      const { token } = await api.login({ email, password });
      localStorage.setItem('fitlife_token', token);
      onLogin();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 pt-12 max-w-md mx-auto min-h-screen flex flex-col justify-center">
      <div className="mb-10 text-center">
        <Logo className="mb-10 justify-center scale-125" />
        <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-2 antialiased">
          {isRegister ? 'Elite Enrollment' : 'Terminal Access'}
        </h2>
        <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">
          {isRegister ? 'Join the peak performance protocols' : 'Welcome back, athlete. Initialize access.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-surface/30 p-8 rounded-[40px] border border-white/5 shadow-2xl backdrop-blur-xl">
        {error && (
          <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-red-500/20 italic">
            ERR: {error}
          </div>
        )}
        {isRegister && (
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Identity Signature</label>
            <input 
              type="text" 
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              placeholder="YOUR FULL NAME" 
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>
        )}
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Secure Link (Email)</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="ATHLETE@ELITE.FIT" 
            className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Access Key (Password)</label>
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••" 
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white focus:ring-2 focus:ring-primary/20 outline-none pr-14"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {isRegister && (
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Confirm Key</label>
            <input 
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="••••••••" 
              className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>
        )}

        <Button type="submit" className="w-full mt-6 h-20 rounded-[32px] text-[10px] font-black uppercase tracking-[0.4em] italic shadow-2xl shadow-primary/20 bg-primary group" disabled={loading}>
          {loading ? 'AUTHENTICATING...' : (isRegister ? 'INITIALIZE ACCOUNT' : 'UNSEAL TERMINAL')}
          <ArrowRight size={20} className="ml-3 inline-block group-hover:translate-x-2 transition-transform" />
        </Button>
      </form>

      <div className="mt-10 text-center">
        <button 
          onClick={() => setIsRegister(!isRegister)}
          className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-primary transition-all underline decoration-slate-800 underline-offset-8"
        >
          {isRegister ? 'Switch to Active Terminal' : 'Create New Athlete Protocol'}
        </button>
      </div>
    </div>
  );
}

function DashboardScreen({ onNavigate, profile }: { onNavigate: (s: Screen) => void, profile: UserProfile | null }) {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    api.getNotifications().then(setNotifications).catch(console.error);
  }, []);

  return (
    <div className="p-6 pt-12 space-y-10 pb-32 md:pb-12">
      <header className="flex justify-between items-center bg-surface/30 p-6 rounded-[32px] border border-white/5 backdrop-blur-md">
        <div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Elite Status Active</p>
          <h2 className="text-2xl md:text-3xl font-black text-white italic tracking-tighter uppercase antialiased">Halo, {profile?.displayName || 'Atlet'}!</h2>
        </div>
        <div className="flex gap-3">
          <motion.button 
            whileTap={{ scale: 0.9 }} 
            className="w-12 h-12 rounded-[20px] bg-white/5 flex items-center justify-center relative group border border-white/5 hover:bg-primary/20 transition-all"
            onClick={() => {/* Show notification modal */}}
          >
            <Bell size={20} className="text-white group-hover:text-primary transition-colors" />
            {notifications.some(n => !n.isRead) && (
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-primary rounded-full border-2 border-black animate-pulse shadow-[0_0_10px_rgba(225,29,72,0.5)]"></span>
            )}
          </motion.button>
          <div className="w-12 h-12 rounded-[20px] overflow-hidden shadow-2xl ring-2 ring-white/5 transition-transform hover:scale-110 cursor-pointer border border-white/10" onClick={() => onNavigate('profile')}>
            <img src={profile?.photoURL || `https://i.pravatar.cc/150?u=${profile?.id}`} className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      {/* Grid Layout for Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Notifications Brief */}
          {notifications.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 text-[10px]">
                <Bell size={12} /> Update Terbaru
              </h3>
              <div className="bg-white border border-slate-50 rounded-3xl p-4 space-y-3 shadow-sm">
                {notifications.slice(0, 2).map((n) => (
                  <div key={n.id} className="flex gap-3 items-start p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${n.type === 'admin' ? 'bg-indigo-50 text-indigo-600' : 'bg-primary/10 text-primary'}`}>
                      <Zap size={14} />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-slate-800 truncate">{n.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard 
              icon={Flame} 
              label="Kalori" 
              value="1,240" 
              unit="kcal" 
              color="bg-orange-500" 
              trend={{ value: '12%', isUp: true }} 
            />
            <StatCard 
              icon={Footprints} 
              label="Langkah" 
              value="7,421" 
              unit="steps" 
              color="bg-primary" 
              trend={{ value: '5%', isUp: true }} 
            />
            <StatCard 
              icon={Droplets} 
              label="Air" 
              value="1.8" 
              unit="liters" 
              color="bg-secondary" 
            />
            <StatCard 
              icon={Moon} 
              label="Tidur" 
              value="7.2" 
              unit="hours" 
              color="bg-indigo-500" 
              trend={{ value: '2%', isUp: false }} 
            />
          </div>

          {/* Progress Banner */}
          <div className="bg-primary/10 p-6 rounded-[32px] flex items-center justify-between border border-primary/20">
            <div className="space-y-1">
              <h3 className="text-primary text-xl">Terus Semangat! 🚀</h3>
              <p className="text-primary-dark/70 text-sm font-medium">Kamu sudah mencapai 80% target harianmu.</p>
              <div className="w-full max-w-xs h-2 bg-slate-100 rounded-full mt-4 overflow-hidden text-[0px]">
                <motion.div initial={{ width: 0 }} animate={{ width: '80%' }} className="h-full bg-primary" />
              </div>
            </div>
            <div className="hidden sm:block p-4 bg-primary rounded-3xl shadow-xl shadow-primary/30">
              <Trophy size={32} className="text-white" />
            </div>
          </div>

          {/* Quick Actions */}
    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <Button variant="outline" className="flex flex-col gap-3 h-28 group rounded-[32px] border-white/5 bg-surface/30 hover:bg-primary/10 hover:border-primary/20 transition-all shadow-lg" onClick={() => onNavigate('nutrition')}>
              <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-primary/20 transition-colors">
                <Utensils size={24} className="text-primary transition-transform group-hover:scale-110" /> 
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Catat Makan</span>
            </Button>
            <Button variant="outline" className="flex flex-col gap-3 h-28 group rounded-[32px] border-white/5 bg-surface/30 hover:bg-secondary/10 hover:border-secondary/20 transition-all shadow-lg" onClick={() => onNavigate('health')}>
              <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-secondary/20 transition-colors">
                <TrendingUp size={24} className="text-secondary transition-transform group-hover:scale-110" /> 
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Body Stats</span>
            </Button>
            <Button variant="outline" className="flex flex-col gap-3 h-28 group rounded-[32px] border-white/5 bg-surface/30 hover:bg-accent/10 hover:border-accent/20 transition-all shadow-lg md:col-auto col-span-2">
              <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-accent/20 transition-colors">
                <Zap size={24} className="text-accent transition-transform group-hover:scale-110" /> 
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Tantangan</span>
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl">Latihan Hari Ini</h3>
            <button className="text-primary text-sm font-bold flex items-center hover:translate-x-1 transition-transform" onClick={() => onNavigate('workouts')}>
              Lihat Semua <ChevronRight size={16} />
            </button>
          </div>
          <WorkoutCard 
            title="Full Body HIIT Burn"
            category="Fat Loss"
            duration="45 min"
            calories="320"
            level="Intermediate"
            image="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHY5bHF0bnR6bXp0bmZ4bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKSjPqcK0p9N59W/giphy.gif"
            onClick={() => onNavigate('workout_detail')}
          />
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold">Tantangan Minggu Ini</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="relative group overflow-hidden rounded-[40px] aspect-video shadow-xl">
               <img src="https://images.unsplash.com/photo-1549576490-b0b4831da60a?q=80&w=800&auto=format&fit=crop" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
               <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-primary font-bold text-xs uppercase tracking-widest mb-2 text-indigo-400">PROMO HADIAH</p>
                  <h4 className="text-white text-xl md:text-2xl font-bold mb-3 tracking-tight leading-tight">Selesaikan 5 HIIT untuk diskon FitMarket!</h4>
                  <div className="flex items-center gap-2">
                     <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                       <Trophy size={14} className="text-white" />
                     </div>
                     <p className="text-white/80 text-[10px] font-medium">Sisa 3 hari lagi</p>
                  </div>
               </div>
            </div>
            
            <div className="hidden md:block relative group overflow-hidden rounded-[40px] aspect-video shadow-xl">
               <img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
               <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-secondary font-bold text-xs uppercase tracking-widest mb-2">TANTANGAN BARU</p>
                  <h4 className="text-white text-xl md:text-2xl font-bold mb-3 tracking-tight leading-tight">30 Hari Transformasi Tubuh Mandiri</h4>
                  <div className="flex items-center gap-2">
                     <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                       <Zap size={14} className="text-white" />
                     </div>
                     <p className="text-white/80 text-[10px] font-medium">Baru Dimulai</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkoutsScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const categories = ['All', 'Fat Loss', 'Muscle', 'Cardio', 'Yoga'];
  const [activeCat, setActiveCat] = useState('All');
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        const data = await api.getWorkouts();
        setWorkouts(data.length > 0 ? data : [
          {
            id: 1,
            title: "Morning HIIT Fusion",
            category: "Fat Loss",
            duration: "30 min",
            calories: "250",
            level: "Beginner",
            image: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHY5bHF0bnR6bXp0bmZ4bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKSjPqcK0p9N59W/giphy.gif"
          },
          {
            id: 2,
            title: "Power Yoga Flow",
            category: "Yoga",
            duration: "60 min",
            calories: "180",
            level: "Intermediate",
            image: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHY5bHF0bnR6bXp0bmZ4bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l1J3p8H4Z9R7D9L9C/giphy.gif"
          },
          {
            id: 3,
            title: "Heavy Leg Day",
            category: "Muscle",
            duration: "55 min",
            calories: "400",
            level: "Advanced",
            image: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHY5bHF0bnR6bXp0bmZ4bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKC9yVlGZ6Y0L2o/giphy.gif"
          }
        ]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkouts();
  }, []);

  const filteredWorkouts = activeCat === 'All' 
    ? workouts 
    : workouts.filter(w => w.category === activeCat);

  return (
    <div className="p-6 pt-12 space-y-6">
      <header className="flex justify-between items-center">
        <h2 className="text-2xl">Workouts</h2>
        <button className="p-2 bg-slate-50 rounded-xl">
          <Filter size={20} className="text-slate-400" />
        </button>
      </header>

      <div className="relative">
        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
        <input 
          placeholder="Search exercise..."
          className="w-full bg-slate-50 border-none rounded-2xl p-4 pl-12 focus:ring-2 focus:ring-primary/20 transition-all font-medium"
        />
      </div>

      <div className="flex gap-3 overflow-x-auto no-scrollbar py-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCat(cat)}
            className={`px-6 py-2.5 rounded-2xl whitespace-nowrap text-sm font-bold transition-all ${
              activeCat === cat ? 'bg-primary text-white shadow-lg shadow-primary/25' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-10 text-slate-400">Loading workouts...</div>
        ) : filteredWorkouts.map((w, i) => (
          <WorkoutCard 
            key={w.id || i}
            title={w.title}
            category={w.category}
            duration={w.duration}
            calories={w.calories}
            level={w.level}
            image={w.image}
            onClick={() => onNavigate('workout_detail')} 
          />
        ))}
      </div>
    </div>
  );
}

function WorkoutDetailScreen({ onBack, onStart }: { onBack: () => void, onStart: () => void }) {
  return (
    <div className="min-h-screen bg-black">
      <div className="relative h-[450px]">
        <img 
          src="https://images.unsplash.com/photo-1517838276556-91f9980d63bf?q=80&w=800&auto=format&fit=crop" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <button 
          onClick={onBack}
          className="absolute top-12 left-6 w-12 h-12 bg-black/40 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white border border-white/10 hover:bg-primary transition-colors"
        >
          <ChevronRight size={24} className="rotate-180" />
        </button>
      </div>

      <div className="relative -mt-32 p-8 bg-black rounded-t-[50px] space-y-10 border-t border-white/5">
        <div className="space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-2">Evolution Protocol</p>
              <h2 className="text-4xl font-black text-white italic leading-tight uppercase antialiased tracking-tighter">Full Body<br />Circuit Training</h2>
            </div>
            <div className="p-4 bg-surface rounded-[24px] border border-white/10 shadow-2xl group transition-transform hover:scale-110 active:scale-95 cursor-pointer">
              <Heart size={28} className="text-primary fill-primary" />
            </div>
          </div>

          <div className="flex justify-between items-center bg-surface/30 p-6 rounded-[32px] border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
                <Clock size={22} className="text-primary" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Time</p>
                <p className="text-sm font-black text-white italic">45 MIN</p>
              </div>
            </div>
            <div className="w-px h-10 bg-white/5" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center border border-orange-500/20">
                <Flame size={22} className="text-orange-500" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Burn</p>
                <p className="text-sm font-black text-white italic">320 KCAL</p>
              </div>
            </div>
            <div className="w-px h-10 bg-white/5" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center border border-secondary/20">
                <TrendingUp size={22} className="text-secondary" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest">Level</p>
                <p className="text-sm font-black text-white italic uppercase tracking-tighter">Elite</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Strategy Description</h3>
          <p className="text-slate-400 leading-relaxed font-medium italic">
            This circuit training session targets all major muscle groups to maximize fat burn and improve cardiovascular health. Perfect for those looking for an efficient workout evolution.
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Exercises (12)</h3>
            <span className="text-[10px] font-black text-primary uppercase">Total Volume: 4.5T</span>
          </div>
          {[
            { name: "Jumping Jacks", time: "60s", icon: "🏃‍♂️" },
            { name: "Push Ups", reps: "15 reps", icon: "💪" },
            { name: "Bodyweight Squats", reps: "20 reps", icon: "🦵" },
          ].map((ex, i) => (
            <div key={i} className="flex items-center justify-between p-5 bg-surface/40 rounded-[32px] border border-white/5 group hover:bg-surface/60 transition-all shadow-xl">
              <div className="flex items-center gap-4">
                <div className="text-3xl w-14 h-14 bg-black/40 rounded-[22px] flex items-center justify-center shadow-inner border border-white/5 group-hover:scale-110 transition-transform">
                  {ex.icon}
                </div>
                <div>
                  <h4 className="font-black text-white text-sm uppercase italic tracking-tight">{ex.name}</h4>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-0.5">{ex.time || ex.reps}</p>
                </div>
              </div>
              <div className="p-3 bg-primary/10 rounded-xl text-primary opacity-0 group-hover:opacity-100 transition-all">
                <Play size={20} className="fill-current" />
              </div>
            </div>
          ))}
        </div>

        <Button className="w-full h-20 rounded-[32px] text-[12px] font-black uppercase tracking-[0.4em] shadow-2xl shadow-primary/30 active:scale-[0.98] transition-all" size="lg" onClick={onStart}>
          Initialize Evolution Phase
        </Button>
      </div>
    </div>
  );
}

function ActiveWorkoutScreen({ onComplete }: { onComplete: () => void }) {
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  return (
    <div className="min-h-screen bg-black p-8 pt-20 flex flex-col items-center">
      <div className="flex justify-between items-center w-full mb-16 relative z-10">
        <button onClick={onComplete} className="text-primary font-black uppercase text-[10px] tracking-[0.4em] italic hover:opacity-70">ABORT</button>
        <p className="text-white font-black italic tracking-tighter uppercase text-lg">Evolution Phase 1/12</p>
        <button className="text-slate-500 font-black uppercase text-[10px] tracking-[0.4em] italic hover:text-white">SKIP</button>
      </div>

      <div className="w-full aspect-square bg-surface rounded-[60px] shadow-[0_0_80px_rgba(225,29,72,0.15)] overflow-hidden mb-16 relative flex items-center justify-center p-12 border border-white/5">
         <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
         <motion.div
           animate={{ 
             scale: [1, 1.05, 1],
             rotate: [0, 2, -2, 0]
           }}
           transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
           className="text-[140px] relative z-10"
         >
           🏃‍♂️
         </motion.div>
         <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-primary/20 backdrop-blur-md px-8 py-3 rounded-2xl text-primary font-black uppercase italic tracking-[0.2em] border border-primary/30 shadow-2xl">
           Jumping Jacks
         </div>
      </div>

      <div className="text-center space-y-4 mb-24 relative z-10">
        <h2 className="text-8xl text-white font-black italic tracking-tighter tabular-nums drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]">00:{timeLeft.toString().padStart(2, '0')}</h2>
        <p className="text-slate-500 font-black tracking-[0.5em] uppercase text-[10px] italic underline decoration-primary/50 underline-offset-8">Time to Exhaustion</p>
      </div>

      <div className="flex items-center gap-12 relative z-10">
        <button className="w-20 h-20 rounded-[28px] bg-surface border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-surface/80 transition-all">
          <ChevronRight size={28} className="rotate-180" />
        </button>
        <button className="w-32 h-32 rounded-[40px] bg-primary flex items-center justify-center text-white shadow-[0_0_60px_rgba(225,29,72,0.4)] hover:scale-105 active:scale-95 transition-all">
           <Play size={48} className="fill-current ml-2" />
        </button>
        <button 
          onClick={onComplete}
          className="w-20 h-20 rounded-[28px] bg-primary/10 border border-primary/20 flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all"
        >
          <CheckCircle2 size={32} />
        </button>
      </div>
      
      <div className="absolute bottom-12 inset-x-0 flex justify-center opacity-10">
        <Logo iconSize={40} className="grayscale" />
      </div>
    </div>
  );
}

function NutritionScreen() {
  const [meals, setMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newMeal, setNewMeal] = useState({
    mealName: 'Sarapan',
    food: '',
    kcal: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  const fetchNutrition = async () => {
    try {
      const data = await api.getNutrition();
      setMeals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutrition();
  }, []);

  const handleAddMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addMeal({
        ...newMeal,
        kcal: Number(newMeal.kcal),
        protein: Number(newMeal.protein),
        carbs: Number(newMeal.carbs),
        fat: Number(newMeal.fat),
      });
      setShowAdd(false);
      setNewMeal({ mealName: 'Sarapan', food: '', kcal: '', protein: '', carbs: '', fat: '' });
      fetchNutrition();
    } catch (err) {
      alert('Gagal menambah makanan');
    }
  };

  const totals = meals.reduce((acc, m) => ({
    kcal: acc.kcal + m.kcal,
    protein: acc.protein + m.protein,
    carbs: acc.carbs + m.carbs,
    fat: acc.fat + m.fat,
  }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });

  return (
    <div className="p-6 pt-12 space-y-8 pb-32">
       <header className="flex justify-between items-center bg-surface/30 p-6 rounded-[32px] border border-white/5">
          <div>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mb-1">Fuel Protocol</p>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Nutrisi Harian</h2>
          </div>
          <button 
            onClick={() => setShowAdd(true)}
            className="w-14 h-14 bg-primary text-white rounded-[20px] shadow-[0_0_20px_rgba(225,29,72,0.3)] hover:scale-110 active:scale-95 transition-all flex items-center justify-center border border-white/10"
          >
            <Plus size={24} />
          </button>
       </header>

       {/* Add Meal Modal */}
       {showAdd && (
         <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
           <motion.div 
             initial={{ y: 100 }} animate={{ y: 0 }}
             className="bg-white w-full max-w-md rounded-[40px] p-8 space-y-6 shadow-2xl"
           >
              <div className="flex justify-between items-center">
                 <h3 className="text-xl font-bold">Catat Makanan</h3>
                 <button onClick={() => setShowAdd(false)} className="p-2 bg-slate-50 rounded-xl text-slate-400">
                   <ChevronRight size={20} className="rotate-90" />
                 </button>
              </div>

              <form onSubmit={handleAddMeal} className="space-y-4">
                 <div>
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Jenis Waktu</label>
                   <select 
                     value={newMeal.mealName}
                     onChange={(e) => setNewMeal({...newMeal, mealName: e.target.value})}
                     className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-medium"
                   >
                     <option>Sarapan</option>
                     <option>Makan Siang</option>
                     <option>Makan Malam</option>
                     <option>Camilan</option>
                   </select>
                 </div>
                 <input 
                   required
                   value={newMeal.food}
                   onChange={(e) => setNewMeal({...newMeal, food: e.target.value})}
                   placeholder="Nama Makanan (contoh: Nasi Goreng)"
                   className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm"
                 />
                 <div className="grid grid-cols-2 gap-3">
                   <input 
                     required type="number"
                     value={newMeal.kcal}
                     onChange={(e) => setNewMeal({...newMeal, kcal: e.target.value})}
                     placeholder="Kalori (kcal)"
                     className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm"
                   />
                   <input 
                     required type="number"
                     value={newMeal.protein}
                     onChange={(e) => setNewMeal({...newMeal, protein: e.target.value})}
                     placeholder="Protein (g)"
                     className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm"
                   />
                   <input 
                     required type="number"
                     value={newMeal.carbs}
                     onChange={(e) => setNewMeal({...newMeal, carbs: e.target.value})}
                     placeholder="Karbo (g)"
                     className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm"
                   />
                   <input 
                     required type="number"
                     value={newMeal.fat}
                     onChange={(e) => setNewMeal({...newMeal, fat: e.target.value})}
                     placeholder="Lemak (g)"
                     className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm"
                   />
                 </div>
                 <Button type="submit" className="w-full py-4 shadow-lg shadow-primary/20">Catat Sekarang</Button>
              </form>
           </motion.div>
         </div>
       )}

       <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-2xl">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">Energy</p>
             <p className="text-xl font-black text-primary italic tracking-tighter">{totals.kcal} <span className="text-[8px] not-italic opacity-30">KCAL</span></p>
          </div>
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-2xl">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">Protein</p>
             <p className="text-xl font-black text-indigo-400 italic tracking-tighter">{totals.protein}<span className="text-[8px] not-italic opacity-30">G</span></p>
          </div>
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-2xl">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">Carbs</p>
             <p className="text-xl font-black text-orange-400 italic tracking-tighter">{totals.carbs}<span className="text-[8px] not-italic opacity-30">G</span></p>
          </div>
       </div>

       <div className="space-y-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Riwayat Makan</h3>
          {loading ? (
             <div className="py-20 text-center text-slate-300">Menarik data makan...</div>
          ) : meals.length === 0 ? (
             <div className="bg-slate-50 p-10 rounded-[40px] text-center space-y-6">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm overflow-hidden border-4 border-white">
                  <img src="https://images.unsplash.com/photo-1490818387583-1baba5e638af?q=80&w=200&auto=format&fit=crop" className="w-full h-full object-cover opacity-80" />
                </div>
                <div className="space-y-1">
                  <p className="text-slate-800 font-bold">Lapar? Ayok makan!</p>
                  <p className="text-slate-400 text-xs">Catat makanan sehatmu hari ini untuk menjaga nutrisi.</p>
                </div>
                 <Button variant="outline" size="sm" onClick={() => setShowAdd(true)} className="rounded-2xl">
                   Mulai Catat
                 </Button>
              </div>
          ) : (
             <div className="grid gap-4">
               {meals.map((meal) => (
                      <div key={meal.id} className="bg-surface p-6 rounded-[32px] border border-white/5 flex items-center justify-between shadow-xl group hover:border-primary/30 transition-all">
                         <div className="flex items-center gap-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                              meal.mealName === 'Sarapan' ? 'bg-orange-500/10 text-orange-500' :
                              meal.mealName === 'Makan Siang' ? 'bg-indigo-500/10 text-indigo-500' :
                              meal.mealName === 'Makan Malam' ? 'bg-purple-500/10 text-purple-500' :
                              'bg-teal-500/10 text-teal-400'
                            }`}>
                               <Utensils size={24} />
                            </div>
                            <div>
                               <h4 className="font-black text-white text-sm uppercase italic tracking-tight">{meal.food}</h4>
                               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                                 {meal.mealName} • <span className="text-primary">{meal.kcal} Kcal</span>
                               </p>
                            </div>
                         </div>
                         <p className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">{meal.time}</p>
                      </div>
               ))}
             </div>
          )}
       </div>
    </div>
  );
}

function CommunityScreen() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getUsers().then(setUsers).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleFollow = async (id: number) => {
    try {
      const res = await api.followUser(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, isFollowing: res.following, followersCount: res.following ? u.followersCount + 1 : u.followersCount - 1 } : u));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 pt-12 space-y-8 pb-32">
       <header className="flex justify-between items-center bg-surface/30 p-6 rounded-[32px] border border-white/5">
          <div>
            <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mb-1">Elite Network</p>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Global Community</h2>
          </div>
          <div className="flex gap-2">
            <button className="w-12 h-12 bg-white/5 rounded-[18px] hover:bg-primary/20 transition-all flex items-center justify-center border border-white/5 text-white active:scale-90"><Search size={20} /></button>
          </div>
       </header>

       <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Temukan Atlet</h3>
            <button className="text-primary text-[10px] font-black uppercase tracking-widest">Lihat Semua</button>
          </div>
          {loading ? (
            <div className="text-center py-20 text-slate-500 font-black uppercase tracking-widest text-[10px]">Querying Network...</div>
          ) : users.length === 0 ? (
            <div className="bg-surface p-12 rounded-[40px] text-center space-y-6 border border-white/5 shadow-2xl">
              <div className="w-24 h-24 bg-black/20 rounded-[32px] flex items-center justify-center mx-auto shadow-inner border border-white/5">
                <Users size={40} className="text-slate-700 opacity-20" />
              </div>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-relaxed">No other active protocols detected.</p>
            </div>
          ) : (
            <div className="flex gap-6 overflow-x-auto no-scrollbar pb-6 px-2">
              {users.map((user) => (
                <div key={user.id} className="bg-surface p-8 rounded-[40px] border border-white/5 flex flex-col items-center gap-5 shadow-2xl min-w-[220px] group transition-all hover:bg-secondary-dark/50 hover:border-primary/20 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                    <ShieldCheck size={80} className="text-white" />
                  </div>
                  <div className="w-22 h-22 rounded-[32px] overflow-hidden shadow-2xl ring-4 ring-white/5 transition-transform group-hover:scale-110 relative z-10 border border-white/10">
                    <img src={user.photoURL || `https://i.pravatar.cc/150?u=${user.id}`} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-center space-y-1 relative z-10">
                    <h4 className="font-black text-white text-base italic uppercase tracking-tight line-clamp-1 truncate w-40">{user.displayName || 'Unnamed Athlete'}</h4>
                    <p className="text-[10px] text-primary font-black uppercase tracking-widest">{user.followersCount} Followers</p>
                  </div>
                  <Button 
                    variant={user.isFollowing ? "outline" : "primary"} 
                    size="sm" 
                    className="rounded-[22px] px-8 text-[10px] font-black uppercase tracking-[0.2em] h-12 w-full transition-all active:scale-95 z-10 italic"
                    onClick={() => handleFollow(user.id)}
                  >
                    {user.isFollowing ? 'Tracking' : 'Follow'}
                  </Button>
                </div>
              ))}
            </div>
          )}
       </div>

       <div className="space-y-6">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Feed Sosial</h3>
          {[
            { user: "Sarah Miller", time: "2j yang lalu", text: "Latihan ke-5 minggu ini selesai! Kerasa banget manfaatnya! 🏋️‍♀️✨", likes: 24, comments: 5, img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=600&auto=format&fit=crop" },
            { user: "Boby Fit", time: "5j yang lalu", text: "Makan siang sehat hari ini: Dada ayam panggang dan brokoli. Tetap semangat semuanya! 🥗💪", likes: 18, comments: 3, img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop" },
            { user: "Jessica Chen", time: "1h yang lalu", text: "Pagi yang segar dengan yoga di taman. Kedamaian adalah kunci produktivitas. 🧘‍♀️🌿", likes: 42, comments: 12, img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600&auto=format&fit=crop" },
            { user: "Mike Strong", time: "1h yang lalu", text: "Bodyweight training di sela kesibukan kantor. Tidak ada alasan untuk tidak bergerak! 🔥", likes: 31, comments: 8, img: "https://images.unsplash.com/photo-1599058917233-3580e601fbf7?q=80&w=600&auto=format&fit=crop" }
          ].map((post, i) => (
            <div key={i} className="bg-surface p-8 rounded-[40px] border border-white/5 space-y-6 shadow-2xl group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-2xl ring-2 ring-white/5">
                    <img src={`https://i.pravatar.cc/100?u=${post.user}`} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-black text-white text-sm italic uppercase tracking-tight">{post.user}</h4>
                    <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-0.5">{post.time}</p>
                  </div>
                </div>
              </div>
              <p className="text-slate-400 leading-relaxed text-sm font-medium">{post.text}</p>
              {post.img && (
                <div className="relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/5">
                  <img src={post.img} className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
              )}
              <div className="flex gap-8 pt-2">
                <button className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-primary transition-colors group/btn">
                  <Heart size={20} className="group-active/btn:scale-125 transition-transform" /> {post.likes}
                </button>
                <button className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
                  <Users size={20} /> {post.comments}
                </button>
              </div>
            </div>
          ))}
       </div>
    </div>
  );
}

function ProfileScreen({ profile, onLogout, onNavigate, onUpdateProfile }: { profile: UserProfile | null, onLogout: () => void, onNavigate: (s: Screen) => void, onUpdateProfile: () => void }) {
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile?.displayName || '');
  const [editPhoto, setEditPhoto] = useState(profile?.photoURL || '');
  const [editHeight, setEditHeight] = useState(profile?.height?.toString() || '');
  const [editWeight, setEditWeight] = useState(profile?.weight?.toString() || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getProgress().then(setNotes).catch(console.error);
  }, []);

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      await api.updateProfile({ 
        displayName: editName, 
        photoURL: editPhoto,
        height: Number(editHeight) || 0,
        weight: Number(editWeight) || 0
      });
      setIsEditing(false);
      onUpdateProfile();
    } catch (err) {
      console.error(err);
      alert('Gagal memperbarui profil');
    } finally {
      setSaving(false);
    }
  };

  const bmi = profile?.height && profile?.weight 
    ? (profile.weight / (Math.pow(profile.height / 100, 2))).toFixed(1)
    : null;

  const bmiLabel = bmi ? (
    Number(bmi) < 18.5 ? { text: 'Underweight', color: 'text-blue-500' } :
    Number(bmi) < 25 ? { text: 'Normal', color: 'text-green-500' } :
    Number(bmi) < 30 ? { text: 'Overweight', color: 'text-orange-500' } :
    { text: 'Obese', color: 'text-red-500' }
  ) : null;

  const handleAddNote = async () => {
    if (!newNote) return;
    try {
      await api.addProgress({ content: newNote, type: 'note', value: '' });
      setNewNote('');
      api.getProgress().then(setNotes);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 pt-16 space-y-10 pb-32">
       <div className="flex flex-col items-center gap-4">
         <div className="relative group">
            <div className="w-32 h-32 rounded-[40px] overflow-hidden border-4 border-white shadow-xl group-hover:scale-105 transition-transform">
              <img src={profile?.photoURL || `https://i.pravatar.cc/150?u=${profile?.id || 'default'}`} className="w-full h-full object-cover" />
            </div>
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-lg border-4 border-white hover:rotate-90 transition-transform"
            >
              <Camera size={20} />
            </button>
         </div>
         <div className="text-center space-y-1">
            {isEditing ? (
              <div className="space-y-3 w-full max-w-xs mx-auto">
                <input 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-xl p-2 text-center text-lg font-bold"
                  placeholder="Nama Lengkap"
                />
                <input 
                  value={editPhoto}
                  onChange={(e) => setEditPhoto(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-xl p-2 text-center text-xs"
                  placeholder="URL Foto Profil"
                />
                <div className="flex gap-2">
                  <input 
                    type="number"
                    value={editHeight}
                    onChange={(e) => setEditHeight(e.target.value)}
                    className="w-full bg-slate-100 border-none rounded-xl p-2 text-center text-xs"
                    placeholder="Tinggi (cm)"
                  />
                  <input 
                    type="number"
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                    className="w-full bg-slate-100 border-none rounded-xl p-2 text-center text-xs"
                    placeholder="Berat (kg)"
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setIsEditing(false)}>Batal</Button>
                  <Button size="sm" className="flex-1" onClick={handleUpdateProfile} disabled={saving}>
                    {saving ? '...' : 'Simpan'}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter antialiased">
                   {profile?.displayName || profile?.email?.split('@')[0]}
                </h2>
                <div className="flex items-center justify-center gap-3">
                   <div className="bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20">
                     <p className="text-primary font-black uppercase tracking-[0.2em] text-[10px]">Atlet FitLife Pro</p>
                   </div>
                   {profile?.role === 'admin' && (
                     <span className="bg-white/5 backdrop-blur-md text-white/80 border border-white/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
                       <ShieldCheck size={14} className="text-primary" /> Authority
                     </span>
                   )}
                </div>
              </>
            )}
         </div>
       </div>

       {/* Body Metrics Cards */}
       <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-2xl group hover:border-primary/20 transition-all">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">Tinggi</p>
             <p className="text-2xl font-black text-white italic tracking-tighter">{profile?.height || '--'} <span className="text-[10px] font-black opacity-30 not-italic uppercase ml-0.5">cm</span></p>
          </div>
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-2xl group hover:border-primary/20 transition-all">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">Berat</p>
             <p className="text-2xl font-black text-white italic tracking-tighter">{profile?.weight || '--'} <span className="text-[10px] font-black opacity-30 not-italic uppercase ml-0.5">kg</span></p>
          </div>
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-2xl overflow-hidden relative group hover:border-primary/20 transition-all">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">BMI Index</p>
             <p className={`text-2xl font-black italic tracking-tighter ${bmiLabel?.color || 'text-white'}`}>{bmi || '--'}</p>
             {bmiLabel && <p className={`text-[8px] font-black uppercase mt-1 tracking-widest ${bmiLabel.color}`}>{bmiLabel.text}</p>}
          </div>
       </div>

       {/* Progress Section */}
       <div className="bg-surface p-8 rounded-[40px] border border-white/5 space-y-8 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-1000 -mr-10 -mt-10">
             <TrendingUp size={240} className="text-primary" />
          </div>
          
          <div className="flex justify-between items-center relative z-10">
             <div>
               <h3 className="text-2xl font-black text-white italic uppercase tracking-tight">Catatan Progres</h3>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Lacak Evolusi Fisik Anda</p>
             </div>
             <div className="w-14 h-14 bg-primary/10 rounded-[20px] flex items-center justify-center border border-primary/20">
                <TrendingUp size={24} className="text-primary" />
             </div>
          </div>

          <div className="flex gap-3 relative z-10">
             <input 
               value={newNote}
               onChange={(e) => setNewNote(e.target.value)}
               placeholder="Log milestone terbaru..."
               className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white focus:ring-2 focus:ring-primary/20 outline-none placeholder:text-slate-700"
             />
             <Button size="sm" className="rounded-2xl w-16 h-16 p-0 flex items-center justify-center shadow-2xl shadow-primary/20 bg-primary active:scale-95 transition-all" onClick={handleAddNote}>
                <Plus size={28} />
             </Button>
          </div>

          <div className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar pr-2 relative z-10">
             {notes.length === 0 ? (
               <div className="py-20 text-center space-y-6">
                  <div className="w-24 h-24 bg-black/20 rounded-[32px] flex items-center justify-center mx-auto ring-4 ring-white/5 transition-transform group-hover:rotate-12 duration-700">
                    <Edit3 size={36} className="text-slate-700 opacity-20" />
                  </div>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] italic">No evolution logs detected.</p>
               </div>
             ) : notes.map((note) => (
               <div key={note.id} className="p-6 bg-black/30 rounded-3xl border border-white/5 group/note hover:bg-black/40 transition-all shadow-inner relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary/40 group-hover/note:bg-primary transition-colors" />
                  <p className="text-base text-slate-300 leading-relaxed font-bold italic tracking-tight antialiased">{note.content}</p>
                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5">
                     <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.3em]">
                       DATA REF: {new Date(note.createdAt).toLocaleDateString()}
                     </p>
                     <div className="flex gap-1">
                       {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 rounded-full bg-primary/20 group-hover/note:bg-primary/60 transition-colors" />)}
                     </div>
                  </div>
               </div>
             ))}
          </div>
       </div>

       <div className="grid grid-cols-3 gap-3">
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-xl group hover:border-primary/20 transition-all">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest tracking-[0.2em]">Latihan</p>
             <p className="text-3xl font-black text-white italic tracking-tighter">24</p>
          </div>
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-xl group hover:border-primary/20 transition-all">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest tracking-[0.2em]">Fans</p>
             <p className="text-3xl font-black text-white italic tracking-tighter">1.2k</p>
          </div>
          <div className="bg-surface p-6 rounded-[32px] border border-white/5 text-center shadow-xl group hover:border-primary/20 transition-all">
             <p className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest tracking-[0.2em]">Kcal</p>
             <p className="text-3xl font-black text-white italic tracking-tighter">12k</p>
          </div>
       </div>

       <div className="space-y-4">
          {profile?.role === 'admin' && (
            <button 
              onClick={() => onNavigate('admin_dashboard')}
              className="w-full flex items-center justify-between p-6 bg-primary/5 border border-primary/20 rounded-[32px] hover:bg-primary/10 transition-all group relative overflow-hidden"
            >
               <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:rotate-12 transition-transform duration-700">
                 <LayoutDashboard size={80} className="text-primary" />
               </div>
               <div className="flex items-center gap-5 text-left relative z-10">
                  <div className="p-4 rounded-2xl bg-primary text-white shadow-2xl shadow-primary/30 group-hover:scale-110 transition-transform">
                    <LayoutDashboard size={22} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h4 className="font-black text-white text-base italic uppercase tracking-tight">Admin Dashboard</h4>
                    <p className="text-[10px] text-primary/80 font-black uppercase tracking-[0.2em]">Authority Level: System Overseer</p>
                  </div>
               </div>
               <ChevronRight size={22} className="text-primary group-hover:translate-x-2 transition-all relative z-10" />
            </button>
          )}

          {[
            { label: 'Target Kebugaran', val: 'Elite Physique Evolution', icon: Trophy, color: 'text-primary' },
            { label: 'Aplikasi Terhubung', val: 'HealthKit • Strava • Garmin', icon: Zap, color: 'text-secondary' },
            { label: 'Pengaturan', val: 'Privasi & Konfigurasi', icon: Settings, color: 'text-slate-400' },
          ].map((item, i) => (
            <button key={i} className="w-full flex items-center justify-between p-6 bg-surface rounded-[32px] border border-white/5 hover:bg-surface/80 transition-all group">
               <div className="flex items-center gap-5 text-left">
                  <div className="p-4 rounded-2xl bg-black/40 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                    <item.icon size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm uppercase italic tracking-tight">{item.label}</h4>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{item.val}</p>
                  </div>
               </div>
               <ChevronRight size={20} className="text-slate-700 group-hover:translate-x-2 group-hover:text-primary transition-all" />
            </button>
          ))}
       </div>

       <Button variant="outline" onClick={onLogout} className="w-full h-20 rounded-[32px] bg-red-500/5 text-red-500 border-red-500/10 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all font-black uppercase tracking-[0.4em] shadow-xl italic">
         <LogOut size={22} className="mr-3" /> Terminate Session
       </Button>
    </div>
  );
}

function AdminDashboardScreen({ onBack }: { onBack: () => void }) {
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'workouts' | 'users' | 'broadcast'>('workouts');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [sendingNotif, setSendingNotif] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [workoutsData, usersData] = await Promise.all([
        api.getWorkouts(),
        api.getAdminUsers()
      ]);
      setWorkouts(workoutsData);
      setUsers(usersData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBroadcast = async () => {
    if (!notifTitle || !notifMsg) return;
    setSendingNotif(true);
    try {
      await api.broadcastNotification({ title: notifTitle, message: notifMsg });
      setNotifTitle('');
      setNotifMsg('');
      alert('Notifikasi disebarkan!');
    } catch (err) {
      alert('Gagal menyebarkan');
    } finally {
      setSendingNotif(false);
    }
  };

  const handleDeleteWorkout = async (id: number) => {
    if (confirm('Hapus latihan ini?')) {
      try {
        await api.deleteWorkout(id);
        fetchData();
      } catch (err) {
        alert('Gagal menghapus');
      }
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (confirm('Hapus pengguna ini? Semua data mereka akan hilang.')) {
      try {
        await api.deleteAdminUser(id);
        fetchData();
      } catch (err) {
        alert('Gagal menghapus user');
      }
    }
  };

  const handleCreateMock = async () => {
    const mockWorkouts = [
      {
        title: "Home Full Body HIIT",
        category: "Cardio",
        duration: "15 min",
        calories: "200",
        level: "Beginner",
        image: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHY5bHF0bnR6bXp0bmZ4bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKSjPqcK0p9N59W/giphy.gif",
        description: "Latihan intensitas tinggi untuk membakar lemak dengan cepat di rumah."
      },
      {
        title: "Upper Body Strength",
        category: "Muscle",
        duration: "30 min",
        calories: "300",
        level: "Intermediate",
        image: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHY5bHF0bnR6bXp0bmZ4bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6bmZ6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/l41lTfuxx48W331m0/giphy.gif",
        description: "Fokus pada penguatan otot dada, bahu, dan lengan."
      }
    ];

    try {
      const workout = mockWorkouts[Math.floor(Math.random() * mockWorkouts.length)];
      await api.createWorkout(workout);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 pt-12 space-y-8 pb-32">
       <header className="flex items-center gap-4 bg-surface/30 p-6 rounded-[32px] border border-white/5">
         <button onClick={onBack} className="p-3 bg-white/5 rounded-2xl hover:bg-primary/20 transition-all text-white border border-white/5">
           <ChevronRight size={20} className="rotate-180" />
         </button>
         <div>
           <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Authority Access</p>
           <h2 className="text-2xl font-black text-white italic uppercase antialiased tracking-tight">Admin Terminal</h2>
         </div>
       </header>

       <div className="flex gap-2 p-1.5 bg-surface/50 rounded-[28px] border border-white/5">
          {(['workouts', 'users', 'broadcast'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 px-6 rounded-[22px] text-[10px] font-black uppercase tracking-[0.2em] transition-all italic ${
                activeTab === tab ? 'bg-primary text-white shadow-2xl shadow-primary/20 scale-[1.02]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab === 'workouts' ? 'Latihan' : tab === 'users' ? 'Pengguna' : 'Siaran'}
            </button>
          ))}
       </div>

       {activeTab === 'broadcast' && (
         <div className="bg-surface p-8 rounded-[40px] border border-white/5 space-y-6 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-all duration-700">
               <Bell size={120} className="text-primary" />
            </div>
            <div className="flex justify-between items-center relative z-10">
               <div>
                 <h3 className="text-xl font-black text-white italic uppercase tracking-tight">Sebarkan Berita</h3>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Komunikasi Massa Atlet</p>
               </div>
               <Bell size={24} className="text-primary" />
            </div>
            <div className="space-y-4 relative z-10">
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Broadcast Title</label>
                 <input 
                   value={notifTitle}
                   onChange={(e) => setNotifTitle(e.target.value)}
                   placeholder="Headline pengumuman..."
                   className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white focus:ring-2 focus:ring-primary/20 outline-none"
                 />
               </div>
               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Detailed Content</label>
                 <textarea 
                   value={notifMsg}
                   onChange={(e) => setNotifMsg(e.target.value)}
                   placeholder="Deskripsi pengumuman lengkap..."
                   className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 text-sm font-bold text-white min-h-[120px] focus:ring-2 focus:ring-primary/20 outline-none"
                 />
               </div>
               <Button 
                 className="w-full py-5 text-[10px] font-black uppercase tracking-[0.4em] shadow-2xl shadow-primary/30 h-20 rounded-[32px] bg-primary active:scale-95 transition-all italic mt-4" 
                 disabled={sendingNotif}
                 onClick={handleBroadcast}
               >
                 {sendingNotif ? 'EXECUTING...' : 'INITIALIZE BROADCAST'}
               </Button>
            </div>
         </div>
       )}

       {activeTab === 'workouts' && (
         <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Workout Repository</h3>
              <Button size="sm" className="rounded-2xl px-6 h-12 text-[10px] font-black uppercase tracking-widest italic" onClick={handleCreateMock}>
                <Plus size={18} className="mr-2" /> ADD DATA
              </Button>
            </div>

            <div className="grid gap-4">
               {loading ? (
                 <div className="text-center py-20 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Accessing Database...</div>
               ) : workouts.map((w) => (
                 <div key={w.id} className="bg-surface p-5 rounded-[32px] border border-white/5 flex items-center justify-between shadow-xl group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-inner ring-1 ring-white/10 group-hover:scale-105 transition-transform">
                        <img src={w.image} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-black text-white text-sm uppercase italic tracking-tight">{w.title}</h4>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">{w.category} • {w.level} Protocol</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="w-12 h-12 bg-black/40 text-slate-500 rounded-2xl hover:text-primary hover:bg-black/60 transition-all flex items-center justify-center">
                        <Edit3 size={20} />
                      </button>
                      <button 
                        onClick={() => handleDeleteWorkout(w.id)}
                        className="w-12 h-12 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center shadow-inner"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                 </div>
               ))}
            </div>
         </div>
       )}

       {activeTab === 'users' && (
         <div className="space-y-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Authorized Personnel ({users.length})</h3>
            <div className="grid gap-4">
               {loading ? (
                 <div className="text-center py-20 text-slate-500 font-bold uppercase tracking-widest text-[10px]">Querying Identity Records...</div>
               ) : users.map((u) => (
                 <div key={u.id} className="bg-surface p-5 rounded-[32px] border border-white/5 flex items-center justify-between shadow-xl group">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-inner ring-1 ring-white/10 flex-shrink-0 group-hover:scale-110 transition-transform">
                        <img src={u.photoURL || `https://i.pravatar.cc/100?u=${u.id}`} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h4 className="font-black text-white text-sm uppercase italic tracking-tight">{u.displayName}</h4>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-0.5">{u.email} • {u.role?.toUpperCase()}</p>
                      </div>
                    </div>
                    {u.role !== 'admin' && (
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        className="w-12 h-12 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                 </div>
               ))}
            </div>
         </div>
       )}
    </div>
  );
}
