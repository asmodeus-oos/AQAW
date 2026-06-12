'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Inbox, Settings, Search, Bell, LogOut, Command, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { label: 'Inbox', icon: Inbox, href: '/inbox' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<any>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background text-textPrimary">
      {/* Apple-style Floating Top Navigation */}
      <div className="w-full px-4 pt-4 md:px-8 md:pt-6 sticky top-0 z-50">
        <header className="h-[64px] md:h-[72px] lg:h-[80px] w-full max-w-[1280px] mx-auto bg-white/80 backdrop-blur-xl border border-border shadow-[0_4px_24px_-8px_rgba(0,0,0,0.04)] rounded-[24px] flex items-center justify-between px-6 transition-all duration-300">
          
          {/* Left: Logo */}
          <div className="flex items-center gap-3 w-1/3">
            <Link href="/inbox" className="flex items-center gap-3 group outline-none rounded-xl focus-visible:ring-2 focus-visible:ring-info transition-transform active:scale-95">
              <div className="h-10 w-10 bg-primary rounded-[14px] flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-xl leading-none">A</span>
              </div>
              <span className="font-bold text-xl tracking-tight hidden md:block">AQA</span>
            </Link>
          </div>

          {/* Center: Segmented Navigation */}
          <nav className="hidden md:flex items-center justify-center bg-surface-secondary p-1 rounded-full border border-border shadow-inner">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-6 py-2 text-[15px] font-semibold transition-colors outline-none rounded-full focus-visible:ring-2 focus-visible:ring-info",
                    isActive ? "text-textPrimary" : "text-textSecondary hover:text-textPrimary"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="top-nav-active"
                      className="absolute inset-0 bg-white rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.05)] border border-border/50"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions & Profile */}
          <div className="flex items-center justify-end gap-3 w-1/3">
            <button className="hidden lg:flex items-center gap-3 h-10 px-4 rounded-[14px] bg-surface-secondary border border-border text-textSecondary hover:text-textPrimary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info shadow-sm hover:shadow-md">
              <Search className="h-4 w-4" />
              <span className="text-[14px] font-medium">Search commands</span>
              <kbd className="ml-4 flex h-5 items-center gap-1 rounded bg-white px-1.5 font-mono text-[11px] font-bold text-textSecondary shadow-sm border border-border">
                <Command className="h-3 w-3" /> K
              </kbd>
            </button>
            
            <button className="relative h-10 w-10 flex items-center justify-center rounded-[14px] text-textSecondary hover:text-textPrimary hover:bg-surface-secondary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info active:scale-95">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-info rounded-full ring-2 ring-white" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 h-10 pl-1 pr-3 rounded-full hover:bg-surface-secondary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info active:scale-95"
              >
                <Avatar className="h-8 w-8 border border-border shadow-sm">
                  <AvatarImage src={profile?.avatar_url} className="object-cover" />
                  <AvatarFallback className="bg-textPrimary text-white text-xs font-bold">
                    {profile?.username?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                    className="absolute right-0 top-full mt-3 w-72 bg-white rounded-[24px] shadow-[0_12px_40px_-8px_rgba(0,0,0,0.12)] border border-border overflow-hidden z-50 p-2"
                  >
                    <div className="p-4 bg-surface-secondary rounded-[16px] mb-2 flex items-center gap-3">
                      <Avatar className="h-10 w-10 border border-white shadow-sm">
                        <AvatarImage src={profile?.avatar_url} className="object-cover" />
                        <AvatarFallback className="bg-primary text-white text-sm font-bold">
                          {profile?.username?.[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[15px] truncate text-textPrimary">{profile?.display_name || profile?.username}</p>
                        <p className="text-[13px] font-medium text-textSecondary truncate">@{profile?.username}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <Link 
                        href="/settings" 
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary rounded-[14px] transition-colors"
                      >
                        <Settings className="h-5 w-5" /> Settings & Profile
                      </Link>
                      <button 
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary rounded-[14px] transition-colors"
                      >
                        <LifeBuoy className="h-5 w-5" /> Help & Support
                      </button>
                    </div>
                    
                    <div className="mt-2 pt-2 border-t border-border">
                      <button 
                        onClick={() => { setIsDropdownOpen(false); handleLogout(); }}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-danger hover:bg-danger/10 rounded-[14px] transition-colors"
                      >
                        <LogOut className="h-5 w-5" /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 md:px-8 pt-8 pb-32">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation - Replaced Sidebar for Mobile */}
      <nav className="md:hidden fixed bottom-6 left-4 right-4 z-50 bg-white/90 backdrop-blur-xl border border-border shadow-[0_8px_32px_rgba(0,0,0,0.08)] rounded-[24px] flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-16 py-2 rounded-2xl transition-colors relative",
                isActive ? "text-primary" : "text-textSecondary hover:bg-surface-secondary"
              )}
            >
              {isActive && (
                <motion.div layoutId="mobile-nav-bg" className="absolute inset-0 bg-primary/10 rounded-2xl -z-10" />
              )}
              <item.icon className={cn("h-6 w-6 transition-transform", isActive ? "scale-110" : "scale-100")} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
