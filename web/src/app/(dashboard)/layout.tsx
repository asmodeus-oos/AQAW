'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Inbox, Settings, Search, Bell, LogOut, LifeBuoy, X, BarChart2, Sun, Moon, Sparkles } from 'lucide-react';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut';
import { OnboardingModal } from '@/components/onboarding/OnboardingModal';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<any>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSearchClick = () => {
    if (pathname !== '/inbox') {
      router.push('/inbox?openSearch=true');
    } else {
      window.dispatchEvent(new CustomEvent('open-inbox-search'));
    }
  };

  useKeyboardShortcut(
    { key: 'k', metaKey: true, preventDefault: true },
    handleSearchClick
  );

  useKeyboardShortcut(
    { key: 'k', ctrlKey: true, preventDefault: true },
    handleSearchClick
  );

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

      const { count } = await supabase
        .from('questions')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('is_read', false);
        
      setUnreadCount(count || 0);
    };

    fetchProfile();
  }, [supabase, router]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [dropdownRef]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background text-textPrimary">
      {/* Full-width Top Navigation */}
      <header className="sticky top-0 z-50 h-[72px] lg:h-[80px] w-full bg-surface/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 md:px-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-300">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-3 w-auto md:w-1/3">
          <Link href="/inbox" className="flex items-center gap-3 group outline-none rounded-xl focus-visible:ring-2 focus-visible:ring-info transition-transform active:scale-95">
            <div className="h-10 w-10 bg-primary rounded-[14px] flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-xl leading-none">A</span>
            </div>
            <span className="font-bold text-xl tracking-tight hidden md:block">AQA</span>
          </Link>
        </div>

        {/* Center: Removed old nav, can be empty or hold search on desktop */}
        <div className="hidden md:flex items-center justify-center flex-1">
          <button 
            onClick={handleSearchClick}
            className="flex items-center gap-3 h-11 w-full max-w-md px-4 rounded-[16px] bg-surface-secondary border border-border text-textSecondary hover:text-textPrimary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info shadow-sm hover:shadow-md"
          >
            <Search className="h-5 w-5 text-textSecondary" />
            <span className="text-[15px] font-medium flex-1 text-left">Search messages...</span>
          </button>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center justify-end gap-3 w-auto md:w-1/3">
          
          <button 
            onClick={handleSearchClick}
            className="md:hidden relative h-10 w-10 flex items-center justify-center rounded-[14px] text-textSecondary hover:text-textPrimary hover:bg-surface-secondary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info active:scale-95"
          >
            <Search className="h-5 w-5" />
          </button>
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="relative h-10 w-10 flex items-center justify-center rounded-[14px] text-textSecondary hover:text-textPrimary hover:bg-surface-secondary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info active:scale-95"
          >
            {mounted && (theme === 'dark' ? <Moon className="h-5 w-5 text-accent" /> : <Sun className="h-5 w-5 text-warning" />)}
          </button>
          
          <button className="relative h-10 w-10 flex items-center justify-center rounded-[14px] text-textSecondary hover:text-textPrimary hover:bg-surface-secondary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info active:scale-95">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-danger rounded-full ring-2 ring-background" />
            )}
          </button>

          {/* Profile Dropdown Trigger */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-3 h-12 pl-1.5 pr-4 rounded-[16px] hover:bg-surface-secondary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info active:scale-95"
            >
              <Avatar className="h-9 w-9 border border-border shadow-sm">
                <AvatarImage src={profile?.avatar_url} className="object-cover" />
                <AvatarFallback className="bg-primary text-white text-sm font-bold">
                  {profile?.username?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:flex flex-col items-start text-left">
                <span className="text-[13px] font-bold text-textPrimary leading-none mb-0.5">{profile?.display_name || profile?.username}</span>
                <span className="text-[11px] font-semibold text-primary leading-none">@{profile?.username}</span>
              </div>
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                  className="absolute right-0 top-full mt-3 w-64 bg-surface rounded-[24px] shadow-[0_12px_40px_-8px_rgba(0,0,0,0.12)] border border-border overflow-hidden z-50 p-2"
                >
                  <div className="space-y-1">
                    <Link 
                      href="/profile" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary rounded-[14px] transition-colors"
                    >
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-textPrimary text-white text-[10px]">P</AvatarFallback>
                      </Avatar>
                      Profile
                    </Link>
                    <Link 
                      href="/analytics" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary rounded-[14px] transition-colors"
                    >
                      <BarChart2 className="h-5 w-5" /> Analytics
                    </Link>
                    <Link 
                      href="/settings" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary rounded-[14px] transition-colors"
                    >
                      <Settings className="h-5 w-5" /> Settings
                    </Link>
                    <button 
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-[15px] font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary rounded-[14px] transition-colors"
                    >
                      <LifeBuoy className="h-5 w-5" /> Help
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

      {/* Modals */}
      {profile && (
        <OnboardingModal 
          userProfile={profile} 
          onComplete={() => setProfile({ ...profile, has_completed_onboarding: true })} 
        />
      )}

      {/* Main Content Area */}
      <main className={cn(
        "flex-1 w-full pt-8 pb-32 px-4 md:px-8",
        pathname === '/inbox' ? "max-w-none" : "max-w-[1280px] mx-auto"
      )}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-6 left-4 right-4 z-50 bg-surface/90 backdrop-blur-xl border border-border shadow-[0_8px_32px_rgba(0,0,0,0.08)] rounded-[24px] flex items-center justify-around px-2 py-2">
        {[
          { label: 'Inbox', icon: Inbox, href: '/inbox' },
          { label: 'Analytics', icon: BarChart2, href: '/analytics' },
          { label: 'AQA Pro', icon: Sparkles, href: '/pro' },
          { label: 'Settings', icon: Settings, href: '/settings' },
        ].map((item) => {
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

// Minimal icon since it's not imported above
function UserCircleIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
    </svg>
  );
}
