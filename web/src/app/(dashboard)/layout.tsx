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
  Compass,
  Zap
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
    <div className="flex h-screen bg-[#F2F2F7] overflow-hidden text-[#111111]">
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          "hidden md:flex flex-col border-r border-[#E5E5EA] bg-white transition-all duration-500 cubic-bezier(0.2, 0.8, 0.2, 1) relative z-30 shadow-[4px_0_24px_rgba(0,0,0,0.02)]",
          isSidebarCollapsed ? "w-24" : "w-72"
        )}
      >
        <div className="h-20 flex items-center px-6 mb-4">
          <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-black/5">
            <Zap className="text-white h-6 w-6 fill-current" />
          </div>
          {!isSidebarCollapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="ml-4"
            >
              <span className="font-black text-2xl tracking-tighter block leading-none">AQA</span>
              <span className="text-[10px] font-black text-primary/40 uppercase tracking-[0.2em]">Platform</span>
            </motion.div>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <div className="ios-section-title px-4 mb-4 mt-4">
            {!isSidebarCollapsed ? "Workspace" : "•••"}
          </div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-4 px-4 py-3.5 rounded-[18px] text-[16px] font-bold transition-all group relative",
                pathname === item.href
                  ? "bg-[#F2F2F7] text-primary shadow-inner"
                  : "text-[#8E8E93] hover:text-[#111111] hover:bg-[#F2F2F7]/50"
              )}
            >
              <item.icon className={cn(
                "h-6 w-6 shrink-0 transition-transform duration-300 group-hover:scale-110",
                pathname === item.href ? "text-primary" : "text-[#8E8E93]"
              )} />
              {!isSidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {item.label}
                </motion.span>
              )}
              {pathname === item.href && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary rounded-full" 
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-[#E5E5EA]">
          <div className={cn(
            "flex items-center bg-[#F2F2F7] p-3 rounded-[22px] transition-all",
            isSidebarCollapsed ? "justify-center" : "gap-4"
          )}>
            <Avatar className="h-10 w-10 shrink-0 border-2 border-white shadow-sm">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback className="bg-white text-primary font-black">
                {profile?.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-black truncate">{profile?.display_name || profile?.username}</p>
                <p className="text-[11px] text-[#8E8E93] font-bold truncate tracking-tight">Pro Plan</p>
              </div>
            )}
            {!isSidebarCollapsed && (
              <button onClick={handleLogout} className="p-2 hover:bg-white rounded-full transition-colors text-[#8E8E93] hover:text-destructive">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F2F2F7]">
        {/* Top Floating Header */}
        <header className="h-20 flex items-center justify-between px-8 md:px-12 z-20">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden md:flex h-10 w-10 items-center justify-center bg-white rounded-full shadow-sm hover:scale-105 active:scale-95 transition-all"
            >
              <div className="w-5 h-4 flex flex-col justify-between items-start">
                <div className="w-full h-[2.5px] bg-[#111111] rounded-full" />
                <div className="w-2/3 h-[2.5px] bg-[#111111] rounded-full" />
                <div className="w-full h-[2.5px] bg-[#111111] rounded-full" />
              </div>
            </button>
            <h1 className="text-2xl font-black tracking-tighter">
              {navItems.find(item => item.href === pathname)?.label || 'AQA'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center bg-white rounded-full px-4 py-2 shadow-sm border border-[#E5E5EA]/50">
              <Search className="h-4 w-4 text-[#8E8E93]" />
              <input type="text" placeholder="Search..." className="bg-transparent border-none text-sm font-bold ml-2 outline-none w-32 focus:w-48 transition-all" />
            </div>
            <Button variant="outline" size="icon" className="rounded-full h-11 w-11 bg-white border-none shadow-sm relative">
              <Bell className="h-5 w-5 text-[#111111]" />
              <span className="absolute top-3 right-3 h-2 w-2 bg-primary rounded-full ring-2 ring-white" />
            </Button>
            <Button className="rounded-full px-6 h-11 shadow-lg shadow-black/5 font-black tracking-tight">
              <Plus className="h-5 w-5 mr-1" /> New
            </Button>
          </div>
        </header>

        {/* Content Scrolling Region */}
        <main className="flex-1 overflow-y-auto custom-scrollbar relative px-6 md:px-12 pb-24 md:pb-12">
          <div className="max-w-[1400px] mx-auto pt-4">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Mobile Bottom Navigation (Glass Effect) */}
        <nav className="md:hidden flex h-20 items-center justify-around px-4 bg-white/80 backdrop-blur-2xl border-t border-[#E5E5EA] fixed bottom-0 left-0 right-0 z-50 rounded-t-[32px] shadow-[0_-8px_24px_rgba(0,0,0,0.04)]">
          {navItems.slice(0, 4).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 min-w-[64px] transition-all",
                pathname === item.href ? "text-primary scale-110" : "text-[#8E8E93]"
              )}
            >
              <item.icon className={cn(
                "h-6 w-6",
                pathname === item.href ? "stroke-[3px]" : "stroke-[2px]"
              )} />
              <span className="text-[10px] font-black uppercase tracking-widest">{item.label.substring(0, 4)}</span>
              {pathname === item.href && (
                <motion.div layoutId="mobile-dot" className="h-1 w-1 bg-primary rounded-full absolute -bottom-1" />
              )}
            </Link>
          ))}
          <Avatar className="h-10 w-10 border-2 border-white shadow-md">
            <AvatarImage src={profile?.avatar_url} />
            <AvatarFallback className="bg-primary text-white font-black text-xs">
              {profile?.username?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </nav>
      </div>
    </div>
  );
}
