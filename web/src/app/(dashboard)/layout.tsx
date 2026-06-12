'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  LayoutDashboard,
  Inbox,
  BarChart3,
  User,
  Settings,
  LogOut,
  Bell,
  Search,
  Plus,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Inbox', icon: Inbox, href: '/inbox' },
  { label: 'Analytics', icon: BarChart3, href: '/analytics' },
  { label: 'Profile', icon: User, href: '/profile' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<any>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      setProfile(data);
    };

    fetchProfile();
  }, [supabase, router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div className="flex h-[100dvh] bg-mesh overflow-hidden text-[#0F172A] selection:bg-primary/10 selection:text-primary">
      {/* High-Fidelity Sidebar */}
      <aside 
        className={cn(
          "hidden lg:flex flex-col border-r border-slate-200/50 bg-white/40 backdrop-blur-xl transition-all duration-700 cubic-bezier(0.2, 0.8, 0.2, 1) relative z-30 shadow-[10px_0_40px_rgba(0,0,0,0.02)]",
          isSidebarCollapsed ? "w-24" : "w-80"
        )}
      >
        <div className="h-24 flex items-center px-8 mb-4">
          <div className="h-12 w-12 bg-gradient-to-br from-primary to-[#818CF8] rounded-[18px] flex items-center justify-center shrink-0 shadow-2xl shadow-primary/20">
            <Layers className="text-white h-7 w-7" />
          </div>
          {!isSidebarCollapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="ml-5"
            >
              <span className="font-black text-3xl tracking-tighter block leading-none">AQA</span>
              <span className="text-[11px] font-black text-primary uppercase tracking-[0.3em] mt-1 block">Studio</span>
            </motion.div>
          )}
        </div>

        <nav className="flex-1 px-5 space-y-2 overflow-y-auto pt-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-5 px-5 py-4 rounded-[22px] text-[16px] font-black transition-all group relative",
                pathname === item.href
                  ? "bg-white text-primary shadow-premium scale-[1.02]"
                  : "text-slate-400 hover:text-primary hover:bg-white/50"
              )}
            >
              <item.icon className={cn(
                "h-6 w-6 shrink-0 transition-all duration-500",
                pathname === item.href ? "text-primary scale-110" : "group-hover:scale-110"
              )} />
              {!isSidebarCollapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {item.label}
                </motion.span>
              )}
              {pathname === item.href && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute right-3 w-1.5 h-6 bg-primary rounded-full" 
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-200/50">
          <div className={cn(
            "flex items-center bg-white/80 p-4 rounded-[28px] shadow-sm border border-white transition-all",
            isSidebarCollapsed ? "justify-center" : "gap-5"
          )}>
            <div className="relative">
              <Avatar className="h-12 w-12 shrink-0 shadow-lg ring-2 ring-white">
                <AvatarImage src={profile?.avatar_url} />
                <AvatarFallback className="bg-primary text-white font-black">
                  {profile?.username?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white shadow-sm" />
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-black truncate leading-tight">{profile?.display_name || profile?.username}</p>
                <p className="text-[12px] text-slate-400 font-bold tracking-tight uppercase">Dashboard</p>
              </div>
            )}
            {!isSidebarCollapsed && (
              <button onClick={handleLogout} className="p-3 hover:bg-slate-100 rounded-full transition-all text-slate-300 hover:text-destructive active:scale-90">
                <LogOut className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Dynamic Content Region */}
      <div className="flex-1 flex flex-col min-w-0 bg-transparent relative">
        {/* Floating Header */}
        <header className="h-24 flex items-center justify-between px-8 md:px-16 z-20">
          <div className="flex items-center gap-8">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden lg:flex h-12 w-12 items-center justify-center bg-white rounded-[16px] shadow-premium hover:scale-110 active:scale-90 transition-all border border-slate-100"
            >
              <div className="w-6 h-5 flex flex-col justify-between items-start">
                <div className="w-full h-[3px] bg-primary rounded-full" />
                <div className="w-2/3 h-[3px] bg-primary rounded-full" />
                <div className="w-full h-[3px] bg-primary rounded-full" />
              </div>
            </button>
            <div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-[#0F172A] leading-none">
                {navItems.find(item => item.href === pathname)?.label || 'AQA'}
              </h1>
              <p className="text-[13px] font-bold text-slate-400 uppercase tracking-widest mt-1 ml-1">Live Interface</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center bg-white rounded-full pl-6 pr-3 py-3 shadow-premium border border-slate-100 group transition-all focus-within:ring-4 focus-within:ring-primary/5">
              <Search className="h-5 w-5 text-slate-300" />
              <input type="text" placeholder="Global search..." className="bg-transparent border-none text-[15px] font-bold ml-3 outline-none w-48 focus:w-64 transition-all placeholder:text-slate-300" />
              <div className="h-8 w-8 bg-slate-50 rounded-full flex items-center justify-center text-[10px] font-black text-slate-400 border border-slate-100 ml-2">/</div>
            </div>
            <Button variant="outline" size="icon" className="rounded-full h-14 w-14 bg-white border-none shadow-premium relative group">
              <Bell className="h-6 w-6 text-slate-400 group-hover:text-primary transition-colors" />
              <span className="absolute top-4 right-4 h-3 w-3 bg-primary rounded-full ring-4 ring-white animate-pulse" />
            </Button>
            <Button className="rounded-full px-8 h-14 shadow-2xl shadow-primary/20 font-black tracking-tight text-[16px] group overflow-hidden">
              <Plus className="h-6 w-6 mr-2 transition-transform group-hover:rotate-90 duration-500" /> 
              <span>Create</span>
            </Button>
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto custom-scrollbar px-8 md:px-16 pb-32 md:pb-12 pt-6">
          <div className="max-w-[1600px] mx-auto">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Floating Mobile Dock */}
        <nav className="lg:hidden flex h-24 items-center justify-around px-6 bg-white/70 backdrop-blur-2xl border border-white/50 fixed bottom-6 left-6 right-6 z-50 rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1.5 min-w-[70px] transition-all relative",
                pathname === item.href ? "text-primary scale-110" : "text-slate-400"
              )}
            >
              <item.icon className={cn(
                "h-7 w-7",
                pathname === item.href ? "stroke-[3px]" : "stroke-[2.5px]"
              )} />
              {pathname === item.href && (
                <motion.div 
                  layoutId="mobile-dock-active"
                  className="h-1.5 w-1.5 bg-primary rounded-full absolute -bottom-3" 
                />
              )}
            </Link>
          ))}
          <Avatar className="h-12 w-12 border-4 border-white shadow-xl ring-2 ring-primary/5">
            <AvatarImage src={profile?.avatar_url} />
            <AvatarFallback className="bg-primary text-white font-black text-sm">
              {profile?.username?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </nav>
      </div>
    </div>
  );
}
