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
  Plus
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
    <div className="flex h-screen bg-[#F2F2F7] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          "hidden md:flex flex-col border-r border-[#C6C6C8]/30 bg-[#F2F2F7] transition-all duration-300 ease-in-out relative z-30",
          isSidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        <div className="h-16 flex items-center px-6 mb-4">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          {!isSidebarCollapsed && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="ml-3 font-bold text-xl tracking-tight"
            >
              AQA
            </motion.span>
          )}
        </div>

        <div className="px-3 mb-6">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary/60 transition-colors group-focus-within:text-primary" />
            <input 
              type="text" 
              placeholder={isSidebarCollapsed ? "" : "Search..."}
              className={cn(
                "w-full bg-[#E3E3E8] rounded-[10px] py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all",
                isSidebarCollapsed && "pl-0 pr-0 text-center placeholder:opacity-0 cursor-default"
              )}
              disabled={isSidebarCollapsed}
            />
          </div>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          <div className="ios-section-title px-3 mb-2">
            {!isSidebarCollapsed ? "Menu" : "•••"}
          </div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[15px] font-medium transition-all group relative",
                pathname === item.href
                  ? "bg-white text-primary shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                  : "text-[#1C1C1E]/70 hover:bg-black/5 hover:text-[#1C1C1E]"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 shrink-0 transition-colors",
                pathname === item.href ? "text-primary" : "text-[#1C1C1E]/50 group-hover:text-[#1C1C1E]"
              )} />
              {!isSidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {item.label}
                </motion.span>
              )}
              {pathname === item.href && isSidebarCollapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-full" />
              )}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-[#C6C6C8]/30">
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2.5 rounded-[12px] text-[15px] font-medium text-destructive transition-all hover:bg-destructive/5",
              isSidebarCollapsed && "justify-center"
            )}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!isSidebarCollapsed && <span>Logout</span>}
          </button>
          
          <div className={cn(
            "mt-4 flex items-center bg-white p-2 rounded-[16px] shadow-sm",
            isSidebarCollapsed ? "justify-center" : "gap-3"
          )}>
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {profile?.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0 overflow-hidden">
                <p className="text-[13px] font-bold truncate leading-tight">{profile?.display_name || profile?.username}</p>
                <p className="text-[11px] text-secondary truncate">@{profile?.username}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F2F2F7]">
        {/* Desktop Header */}
        <header className="hidden md:flex h-16 items-center justify-between px-8 bg-[#F2F2F7]/80 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="p-2 hover:bg-black/5 rounded-lg transition-colors"
            >
              <div className="w-5 h-5 flex flex-col justify-between items-start">
                <div className="w-full h-0.5 bg-[#1C1C1E] rounded-full" />
                <div className="w-3/4 h-0.5 bg-[#1C1C1E] rounded-full" />
                <div className="w-full h-0.5 bg-[#1C1C1E] rounded-full" />
              </div>
            </button>
            <h1 className="font-bold text-xl tracking-tight">
              {navItems.find(item => item.href === pathname)?.label || 'AQA'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="h-9 rounded-full bg-white gap-2 border-[#C6C6C8]/40">
              <Plus className="h-4 w-4" /> New Question
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-white/50 border-[#C6C6C8]/30">
              <Bell className="h-4 w-4 text-[#1C1C1E]" />
            </Button>
          </div>
        </header>

        {/* Mobile Header */}
        <header className="md:hidden flex h-14 items-center justify-between px-4 bg-[#F2F2F7] sticky top-0 z-20">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <h1 className="font-bold text-lg tracking-tight">
            {navItems.find(item => item.href === pathname)?.label || 'AQA'}
          </h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
              <Bell className="h-5 w-5" />
            </Button>
            <Avatar className="h-8 w-8 border border-white">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback>{profile?.username?.[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
          <div className="max-w-[1200px] mx-auto p-4 md:p-8 pb-24 md:pb-8">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden flex h-16 items-center justify-around px-2 bg-white/80 backdrop-blur-xl border-t border-[#C6C6C8]/30 fixed bottom-0 left-0 right-0 z-50">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-all min-w-[64px]",
                pathname === item.href ? "text-primary" : "text-[#8E8E93]"
              )}
            >
              <item.icon className={cn(
                "h-6 w-6",
                pathname === item.href ? "stroke-[2.5px]" : "stroke-[1.5px]"
              )} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
