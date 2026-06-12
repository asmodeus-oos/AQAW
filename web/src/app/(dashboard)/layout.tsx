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
    <div className="flex flex-col min-h-screen bg-background">
      {/* Modern Top Navigation Bar */}
      <header className="sticky top-0 z-50 h-[72px] bg-white/80 backdrop-blur-xl border-b border-border w-full flex items-center justify-between px-4 md:px-8">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-3 w-1/3">
          <Link href="/inbox" className="flex items-center gap-2 group outline-none rounded-lg focus-visible:ring-2 focus-visible:ring-info">
            <div className="h-8 w-8 bg-textPrimary rounded-xl flex items-center justify-center transition-transform group-active:scale-95">
              <span className="text-white font-bold text-lg leading-none">A</span>
            </div>
            <span className="font-bold text-lg tracking-tight hidden md:block">AQA</span>
          </Link>
        </div>

        {/* Center: Segmented Navigation (Desktop) */}
        <nav className="hidden md:flex items-center justify-center w-1/3 bg-background p-1 rounded-full border border-border">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-6 py-1.5 text-[14px] font-medium transition-colors outline-none rounded-full focus-visible:ring-2 focus-visible:ring-info",
                  isActive ? "text-textPrimary" : "text-textSecondary hover:text-textPrimary"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="top-nav-active"
                    className="absolute inset-0 bg-white rounded-full shadow-sm border border-black/5"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions & Profile */}
        <div className="flex items-center justify-end gap-2 md:gap-4 w-1/3">
          <button className="hidden md:flex items-center gap-2 h-9 px-3 rounded-lg bg-background border border-border text-textSecondary hover:text-textPrimary transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info">
            <Search className="h-4 w-4" />
            <span className="text-[13px] font-medium">Search</span>
            <kbd className="ml-2 hidden lg:inline-flex h-5 items-center gap-1 rounded bg-white px-1.5 font-mono text-[10px] font-medium text-textSecondary shadow-sm border border-border">
              <Command className="h-3 w-3" /> K
            </kbd>
          </button>
          
          <button className="relative h-9 w-9 flex items-center justify-center rounded-lg text-textSecondary hover:text-textPrimary hover:bg-background transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2 w-2 bg-info rounded-full ring-2 ring-white" />
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 h-9 pl-1 pr-3 rounded-full hover:bg-background transition-colors outline-none focus-visible:ring-2 focus-visible:ring-info"
            >
              <Avatar className="h-7 w-7 border border-border">
                <AvatarImage src={profile?.avatar_url} />
                <AvatarFallback className="bg-textPrimary text-white text-xs font-medium">
                  {profile?.username?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-64 bg-white rounded-[20px] shadow-lg border border-border overflow-hidden z-50"
                >
                  <div className="p-4 border-b border-border bg-background/50">
                    <p className="font-semibold text-[15px] truncate text-textPrimary">{profile?.display_name || profile?.username}</p>
                    <p className="text-[13px] font-medium text-textSecondary truncate">@{profile?.username}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <Link 
                      href="/settings" 
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 w-full px-3 py-2 text-[14px] font-medium text-textSecondary hover:text-textPrimary hover:bg-background rounded-[12px] transition-colors"
                    >
                      <Settings className="h-4 w-4" /> Settings
                    </Link>
                    <button 
                      className="flex items-center gap-3 w-full px-3 py-2 text-[14px] font-medium text-textSecondary hover:text-textPrimary hover:bg-background rounded-[12px] transition-colors"
                    >
                      <LifeBuoy className="h-4 w-4" /> Help & Support
                    </button>
                  </div>
                  <div className="p-2 border-t border-border">
                    <button 
                      onClick={() => { setIsDropdownOpen(false); handleLogout(); }}
                      className="flex items-center gap-3 w-full px-3 py-2 text-[14px] font-medium text-danger hover:bg-danger/10 rounded-[12px] transition-colors"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden sticky bottom-0 z-50 w-full bg-white/80 backdrop-blur-xl border-t border-border flex items-center justify-around px-2 pb-safe pt-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 w-16 py-2 rounded-xl transition-colors",
                isActive ? "text-textPrimary" : "text-textSecondary hover:bg-background"
              )}
            >
              <div className="relative">
                <item.icon className={cn("h-6 w-6 transition-all", isActive ? "stroke-[2.5px]" : "stroke-[2px]")} />
                {isActive && (
                  <motion.div layoutId="mobile-nav-active" className="absolute -bottom-3 left-1/2 -translate-x-1/2 h-1 w-1 bg-textPrimary rounded-full" />
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
