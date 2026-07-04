'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MessageSquare, 
  Trash2, 
  ExternalLink, 
  Copy, 
  CheckCircle, 
  ShieldCheck, 
  Heart, 
  Share, 
  Sparkles, 
  Loader2, 
  Link2,
  Search, 
  X as CloseIcon, 
  Download,
  Flame,
  Star,
  Undo,
  Archive
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut';

// Custom Social Icon Components for high-fidelity branding
const XIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const FacebookIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const BlueskyIcon = (props: any) => (
  <svg viewBox="0 0 512 512" fill="currentColor" {...props}>
    <path d="M111.8 62.2C170.2 105.9 233 189.7 256 224c23-34.3 85.8-118.1 144.2-161.8C448.5 26.1 512 40.7 512 99.7c0 23.3-15.1 155.6-24.1 190.2-13.4 51.5-62.1 66.2-110.3 56.6-43-8.6-105.3-25.2-121.6-29.4-16.3 4.2-78.6 20.8-121.6 29.4-48.2 9.6-96.9-5.1-110.3-56.6C15.1 255.4 0 123 0 99.7c0-59 63.5-73.6 111.8-37.5zM256 320c17.7 0 32 14.3 32 32v12.8c0 47-38.3 85.1-85.3 85.1-10.4 0-20.7-3.9-28.7-10.8L144 416H96v-48h160z" />
  </svg>
);

const ThreadsIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm2.146 13.916c-.462.193-.974.316-1.52.365-.183.017-.367.025-.55.025-2.072 0-3.72-1.396-3.72-3.564 0-2.203 1.637-3.612 3.821-3.612 1.488 0 2.584.779 2.584 1.834 0 .746-.462 1.258-1.107 1.258-.33 0-.61-.174-.727-.471l-.107-.29c-.198-.53-.562-.845-1.124-.845-.893 0-1.554.811-1.554 1.954 0 1.093.62 1.888 1.48 1.888.52 0 .934-.24 1.157-.646.124-.223.23-.554.23-1.018V9.123h1.124v3.13c0 2.658-1.545 4.314-3.87 4.314-2.827 0-4.945-1.921-4.945-4.78 0-3.048 2.24-5.118 5.482-5.118 3.125 0 5.143 1.954 5.176 4.67-.025 3.031-1.745 5.093-4.225 5.093-.24 0-.472-.016-.695-.049z" />
  </svg>
);

const WhatsAppIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.458L0 24zm6.59-4.846c1.6.95 3.18 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.59 2.028 14.11 1.002 11.99 1.002c-5.436 0-9.859 4.37-9.863 9.8c0 1.902.5 3.754 1.458 5.378L2.52 21.053l4.127-1.899zm11.758-5.326c-.328-.164-1.945-.96-2.245-1.07-.3-.109-.519-.164-.738.164-.219.329-.848 1.07-1.039 1.29-.19.219-.382.246-.71.082-1.128-.567-2.128-1.156-2.92-2.527-.208-.36.208-.335.596-.712.3-.29.382-.41.574-.683.19-.274.096-.519-.048-.683-.144-.164-1.285-3.093-1.757-4.227-.46-.1.109-.82-.246-1.15-.328-.33-.656-.33-.875-.33-.219-.01-.47-.01-.738-.01-.268 0-.705.109-1.07.502-.364.393-1.39 1.356-1.39 3.308 0 1.952 1.42 3.837 1.62 4.11.2 2.73 1.258 4.167 2.766 4.82.784.34 1.396.543 1.875.696.885.28 1.69.24 2.327.145.71-.106 2.19-.894 2.5-1.76.31-.865.31-1.609.218-1.76-.092-.15-.328-.242-.656-.406z" />
  </svg>
);

const TelegramIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-1-.65-.35-1 .22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.12.02-1.96 1.25-5.54 3.69-.52.36-1 .53-1.42.52-.47-.01-1.37-.26-2.03-.48-.82-.27-1.47-.42-1.42-.88.03-.24.38-.49 1.07-.76 4.17-1.82 6.96-3.02 8.35-3.59 3.96-1.62 4.78-1.9 5.32-1.9.12 0 .38.03.55.17.14.12.18.28.2.45-.02.07 0 .15-.02.22z" />
  </svg>
);

const MessengerIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2C6.36 2 2 6.13 2 11.4c0 2.9 1.31 5.52 3.4 7.23V22l3.24-1.78c1.04.29 2.16.45 3.36.45 5.64 0 10-4.13 10-9.4S17.64 2 12 2zm1.2 12.5L10.5 11.7l-4.1 3.2 4.5-4.8 2.7 2.8 4.1-3.2-4.5 4.8z" />
  </svg>
);

const LinkedInIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z" />
  </svg>
);

const DiscordIcon = (props: any) => (
  <svg viewBox="0 0 127.14 96.36" fill="currentColor" {...props}>
    <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.95,54.65,1,77.53a105.53,105.53,0,0,0,32,16.29,80.7,80.7,0,0,0,6.85-11.19,68.44,68.44,0,0,1-10.85-5.22c.91-.67,1.8-1.37,2.65-2.1a75.14,75.14,0,0,0,62.82,0c.85.73,1.74,1.43,2.65,2.1a68.7,68.7,0,0,1-10.85,5.22,80.74,80.74,0,0,0,6.85,11.19,105.37,105.37,0,0,0,32-16.29C129.24,48.26,123.32,25.43,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.9,46,53.9,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.14,46,96.14,53,91,65.69,84.69,65.69Z" />
  </svg>
);

const SnapchatIcon = (props: any) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2c-.93 0-1.81.16-2.58.45C6.72 3.39 4.5 5.86 4.5 9.07c0 1.25.32 2.37.89 3.28.18.29.28.62.28.96 0 1.35-1.09 2.05-2.45 2.05-.18 0-.35-.02-.52-.06-.5-.12-.91.27-.91.78 0 .43.29.8.69.95.83.31 1.77.5 2.77.56.24.01.45.16.53.39.46 1.31 1.62 2.35 3.07 2.76.73.2 1.48.29 2.22.31.25.01.5.01.76.01s.51 0 .76-.01c.74-.02 1.49-.11 2.22-.31 1.45-.41 2.61-1.45 3.07-2.76.08-.23.29-.38.53-.39 1-.06 1.94-.25 2.77-.56.4-.15.69-.52.69-.95 0-.51-.41-.9-.91-.78-.17.04-.34.06-.52.06-1.36 0-2.45-.7-2.45-2.05 0-.34.1-.67.28-.96.57-.91.89-2.03.89-3.28 0-3.21-2.22-5.68-4.92-6.62C13.81 2.16 12.93 2 12 2z" />
  </svg>
);

// Gradient presets for sharing card creation
const GRADIENTS = [
  { name: 'Sunset Glow', style: 'linear-gradient(135deg, #ec4899, #f43f5e, #f59e0b)', text: 'text-white' },
  { name: 'Midnight Neon', style: 'linear-gradient(135deg, #312e81, #581c87, #9d174d)', text: 'text-white' },
  { name: 'Cyberpunk', style: 'linear-gradient(135deg, #7c3aed, #d946ef, #06b6d4)', text: 'text-white' },
  { name: 'Mint Breeze', style: 'linear-gradient(135deg, #34d399, #14b8a6, #0891b2)', text: 'text-white' },
  { name: 'Minimal Ink', style: 'linear-gradient(135deg, #0f172a, #1e293b, #000000)', text: 'text-white' },
  { name: 'Sweet Candy', style: 'linear-gradient(135deg, #fbcfe8, #e9d5ff, #c7d2fe)', text: 'text-textPrimary' },
  { name: 'Glass Ice', style: 'linear-gradient(135deg, #ffffff, #f8fafc, #f1f5f9)', text: 'text-textPrimary', border: 'border border-border' }
];

// Helper functions for dynamic text sizing and padding scaling to prevent text overflow
const getStoryMessageStyle = (messageText: string, hasReply: boolean) => {
  const len = messageText.length;
  let fontSize = 'text-[14px]';
  let padding = 'p-4.5';
  
  if (len > 450) {
    fontSize = hasReply ? 'text-[7px]' : 'text-[8px]';
    padding = 'p-1.5';
  } else if (len > 350) {
    fontSize = hasReply ? 'text-[8px]' : 'text-[9px]';
    padding = 'p-2';
  } else if (len > 220) {
    fontSize = hasReply ? 'text-[9px]' : 'text-[10px]';
    padding = 'p-2.5';
  } else if (len > 120) {
    fontSize = hasReply ? 'text-[10.5px]' : 'text-[12px]';
    padding = 'p-3';
  } else if (len > 60) {
    fontSize = hasReply ? 'text-[13px]' : 'text-[14px]';
    padding = 'p-3.5';
  }
  return { fontSize, padding };
};

const getStoryReplyStyle = (replyText: string, messageLength: number) => {
  const len = replyText.length;
  if (messageLength > 350) {
    if (len > 80) return 'text-[7px] px-2 py-1 rounded-lg';
    if (len > 40) return 'text-[8.5px] px-2.5 py-1.5 rounded-lg';
    return 'text-[10px] px-3 py-2 rounded-xl';
  }
  if (len > 80) return 'text-[8px] px-2.5 py-1.5 rounded-lg';
  if (len > 40) return 'text-[10px] px-3 py-2 rounded-xl';
  return 'text-[12.5px] px-3.5 py-2.5 rounded-2xl';
};

const getExportStoryMessageStyle = (messageText: string, hasReply: boolean) => {
  const len = messageText.length;
  let fontSize = 'text-[36px]';
  let padding = 'p-10';
  
  if (len > 450) {
    fontSize = hasReply ? 'text-[13px]' : 'text-[15px]';
    padding = 'p-3';
  } else if (len > 350) {
    fontSize = hasReply ? 'text-[15px]' : 'text-[17px]';
    padding = 'p-4';
  } else if (len > 220) {
    fontSize = hasReply ? 'text-[17px]' : 'text-[20px]';
    padding = 'p-5';
  } else if (len > 120) {
    fontSize = hasReply ? 'text-[21px]' : 'text-[24px]';
    padding = 'p-6';
  } else if (len > 60) {
    fontSize = hasReply ? 'text-[26px]' : 'text-[29px]';
    padding = 'p-8';
  }
  return { fontSize, padding };
};

const getExportStoryReplyStyle = (replyText: string, messageLength: number) => {
  const len = replyText.length;
  if (messageLength > 350) {
    if (len > 80) return 'text-[13px] p-3 rounded-[12px]';
    if (len > 40) return 'text-[16px] p-4 rounded-[14px]';
    return 'text-[19px] p-4.5 rounded-[16px]';
  }
  if (len > 80) return 'text-[15px] p-4 rounded-[16px]';
  if (len > 40) return 'text-[19px] p-5 rounded-[20px]';
  return 'text-[24px] p-6 rounded-[28px]';
};

const getPostMessageStyle = (messageText: string, hasReply: boolean) => {
  const len = messageText.length;
  let fontSize = 'text-[14px]';
  let padding = 'p-3';
  
  if (len > 450) {
    fontSize = hasReply ? 'text-[7px]' : 'text-[8.5px]';
    padding = 'p-1.5';
  } else if (len > 350) {
    fontSize = hasReply ? 'text-[8px]' : 'text-[10px]';
    padding = 'p-2';
  } else if (len > 220) {
    fontSize = hasReply ? 'text-[9.5px]' : 'text-[11.5px]';
    padding = 'p-2.5';
  } else if (len > 120) {
    fontSize = hasReply ? 'text-[11.5px]' : 'text-[13.5px]';
    padding = 'p-3';
  } else if (len > 60) {
    fontSize = hasReply ? 'text-[14.5px]' : 'text-[16.5px]';
    padding = 'p-3.5';
  }
  return { fontSize, padding };
};

const getPostReplyStyle = (replyText: string, messageLength: number) => {
  const len = replyText.length;
  if (messageLength > 350) {
    if (len > 80) return 'text-[7.5px] px-2 py-1 rounded-lg';
    if (len > 40) return 'text-[8.5px] px-2.5 py-1.5 rounded-lg';
    return 'text-[10px] px-3 py-2 rounded-xl';
  }
  if (len > 80) return 'text-[8.5px] px-2.5 py-1.5 rounded-lg';
  if (len > 40) return 'text-[10px] px-3 py-2 rounded-xl';
  return 'text-[12.5px] px-3.5 py-2.5 rounded-2xl';
};

const getExportPostMessageStyle = (messageText: string, hasReply: boolean) => {
  const len = messageText.length;
  let fontSize = 'text-[36px]';
  let padding = 'p-10';
  
  if (len > 450) {
    fontSize = hasReply ? 'text-[18px]' : 'text-[22px]';
    padding = 'p-4';
  } else if (len > 350) {
    fontSize = hasReply ? 'text-[21px]' : 'text-[25px]';
    padding = 'p-5';
  } else if (len > 220) {
    fontSize = hasReply ? 'text-[25px]' : 'text-[29px]';
    padding = 'p-7';
  } else if (len > 120) {
    fontSize = hasReply ? 'text-[30px]' : 'text-[34px]';
    padding = 'p-8';
  } else if (len > 60) {
    fontSize = hasReply ? 'text-[38px]' : 'text-[42px]';
    padding = 'p-9';
  }
  return { fontSize, padding };
};

const getExportPostReplyStyle = (replyText: string, messageLength: number) => {
  const len = replyText.length;
  if (messageLength > 350) {
    if (len > 80) return 'text-[18px] px-5 py-2.5 rounded-[12px]';
    if (len > 40) return 'text-[21px] px-6 py-3 rounded-[14px]';
    return 'text-[24px] px-8 py-4 rounded-[18px]';
  }
  if (len > 80) return 'text-[20px] px-6 py-3 rounded-[16px]';
  if (len > 40) return 'text-[25px] px-8 py-4 rounded-[20px]';
  return 'text-[32px] px-10 py-5 rounded-[24px]';
};

export default function InboxPage() {
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [filterTab, setFilterTab] = useState<'all' | 'unread' | 'liked' | 'archived'>('all');
  const [likedMessages, setLikedMessages] = useState<Record<string, boolean>>({});
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Share Card Creator States
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [activeShareQuestion, setActiveShareQuestion] = useState<any>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [shareFormat, setShareFormat] = useState<'story' | 'post'>('story');
  const [replyText, setReplyText] = useState('');
  const [replyVisibility, setReplyVisibility] = useState<'public' | 'private'>('public');
  const [selectedGradient, setSelectedGradient] = useState(0);
  const [gradientStart, setGradientStart] = useState('#4F46E5');
  const [gradientEnd, setGradientEnd] = useState('#7C3AED');
  const [isCustomGradient, setIsCustomGradient] = useState(false);

  const exportStoryRef = useRef<HTMLDivElement>(null);
  const exportPostRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Load favorites from local storage
  useEffect(() => {
    const saved = localStorage.getItem('aqa_liked_messages');
    if (saved) {
      try {
        setLikedMessages(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Listen to the custom event triggered by navbar search on the same page
  useEffect(() => {
    const handleOpenSearch = () => {
      setIsSearchModalOpen(true);
    };
    window.addEventListener('open-inbox-search', handleOpenSearch);
    return () => {
      window.removeEventListener('open-inbox-search', handleOpenSearch);
    };
  }, []);

  // Check for openSearch query parameter when arriving from other pages
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('openSearch') === 'true') {
        setIsSearchModalOpen(true);
        // Clean URL parameters without reloading
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, []);

  // Fetch initial notes & profile details
  useEffect(() => {
    const fetchInitialData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, questionsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('questions').select('*, replies(*)').eq('receiver_id', user.id).order('created_at', { ascending: false })
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (questionsRes.data) setQuestions(questionsRes.data);
      
      setLoading(false);
    };

    fetchInitialData();

    // Listen to real-time additions & updates in Supabase
    const subscription = supabase
      .channel('inbox_changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'questions' }, (payload) => {
        setQuestions((prev) => [payload.new, ...prev]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'questions' }, (payload) => {
        setQuestions((prev) => prev.map(q => q.id === payload.new.id ? payload.new : q));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [supabase]);

  // Database operations
  const markAllAsRead = async () => {
    if (!profile) return;
    const unreadIds = questions.filter(q => !q.is_read).map(q => q.id);
    if (unreadIds.length === 0) return;

    setQuestions(prev => prev.map(q => ({ ...q, is_read: true })));
    await supabase.from('questions').update({ is_read: true }).in('id', unreadIds);
  };

  const toggleReadStatus = async (q: any) => {
    const newStatus = !q.is_read;
    setQuestions(prev => prev.map(item => item.id === q.id ? { ...item, is_read: newStatus } : item));
    await supabase.from('questions').update({ is_read: newStatus }).eq('id', q.id);
  };

  const markAsRead = async (id: string) => {
    const q = questions.find(item => item.id === id);
    if (!q || q.is_read) return;
    setQuestions(prev => prev.map(item => item.id === id ? { ...item, is_read: true } : item));
    await supabase.from('questions').update({ is_read: true }).eq('id', id);
  };

  const deleteMessage = async (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
    await supabase.from('questions').delete().eq('id', id);
  };

  const archiveMessage = async (id: string) => {
    setQuestions(prev => prev.map(item => item.id === id ? { ...item, status: 'archived', is_archived: true } : item));
    await supabase.from('questions').update({ status: 'archived', is_archived: true, archived_at: new Date().toISOString() }).eq('id', id);
  };

  const restoreMessage = async (id: string) => {
    setQuestions(prev => prev.map(item => item.id === id ? { ...item, status: 'approved', is_archived: false } : item));
    await supabase.from('questions').update({ status: 'approved', is_archived: false, archived_at: null }).eq('id', id);
  };

  const toggleLike = (id: string) => {
    setLikedMessages(prev => {
      const updated = { ...prev, [id]: !prev[id] };
      localStorage.setItem('aqa_liked_messages', JSON.stringify(updated));
      return updated;
    });
  };

  const handleShareClick = (question: any) => {
    const existingReply = question.replies && question.replies.length > 0 ? question.replies[0] : null;
    setReplyText(existingReply ? existingReply.reply : '');
    setReplyVisibility(existingReply && existingReply.visibility ? existingReply.visibility : 'public');
    setSelectedGradient(0);
    setShareFormat('story');
    setActiveShareQuestion(question);
    setIsShareModalOpen(true);
  };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'aqaw.vercel.app';
  const shareLink = `${appUrl.replace(/^https?:\/\//, '')}/ask/${profile?.username}`;

  const copyToClipboard = () => {
    const fullUrl = appUrl.startsWith('http') ? `${appUrl}/ask/${profile?.username}` : `https://${appUrl}/ask/${profile?.username}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlatformShare = (platform: any) => {
    const fullUrl = appUrl.startsWith('http') ? `${appUrl}/ask/${profile?.username}` : `https://${appUrl}/ask/${profile?.username}`;
    const shareText = `💬 Send me anonymous questions on AQA! Ask me anything here:`;

    if (platform.name === 'Instagram') {
      handleProfileShareSetup();
    } else if (platform.name === 'Copy Link') {
      copyToClipboard();
    } else if (platform.shareUrl) {
      const url = platform.shareUrl(fullUrl, shareText);
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      navigator.clipboard.writeText(fullUrl);
      setCopiedPlatform(platform.name);
      setTimeout(() => setCopiedPlatform(null), 3000);
    }
  };

  const handleProfileShareSetup = () => {
    setReplyText('');
    setSelectedGradient(0);
    setShareFormat('story');
    setActiveShareQuestion({ isProfileShare: true });
    setIsShareModalOpen(true);
  };

  const closeSearchModal = () => {
    setIsSearchModalOpen(false);
    setSearchQuery('');
  };

  const saveReplyToDb = async () => {
    if (!activeShareQuestion || activeShareQuestion.isProfileShare || !replyText.trim()) return;
    
    // Check if reply already exists
    const { data: existingReply } = await supabase
      .from('replies')
      .select('id')
      .eq('question_id', activeShareQuestion.id)
      .single();

    if (existingReply) {
      await supabase.from('replies').update({
        reply: replyText.trim(),
        visibility: replyVisibility,
        updated_at: new Date().toISOString()
      }).eq('id', existingReply.id);
    } else {
      await supabase.from('replies').insert({
        question_id: activeShareQuestion.id,
        reply: replyText.trim(),
        reply_hash: crypto.randomUUID(),
        visibility: replyVisibility
      });
    }
  };

  // Redesigned direct Share as Image function
  const shareAsImage = async (platformName: string) => {
    await saveReplyToDb();
    const exportEl = shareFormat === 'story' ? exportStoryRef.current : exportPostRef.current;
    if (!exportEl) return;
    
    setIsGeneratingImage(true);
    try {
      const canvas = await html2canvas(exportEl, {
        scale: 2,
        backgroundColor: null,
        logging: false,
        useCORS: true,
        allowTaint: false
      });
      
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsGeneratingImage(false);
          return;
        }
        
        const file = new File([blob], `aqa-message-${activeShareQuestion?.id || 'profile'}.png`, { type: 'image/png' });
        
        // Find the platform
        const platform = sharePlatforms.find(p => p.name === platformName);
        const fullUrl = appUrl.startsWith('http') ? `${appUrl}/ask/${profile?.username}` : `https://${appUrl}/ask/${profile?.username}`;
        const shareText = activeShareQuestion?.isProfileShare 
          ? `💬 Send me anonymous questions on AQA! Ask me anything here:`
          : `💬 Check out my anonymous message reply on AQA!`;

        // 1. Try Native Web Share API first (supported on mobile browsers like Safari iOS / Chrome Android)
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'AQA Anonymous Message',
              text: `${shareText} ${fullUrl}`
            });
            setIsGeneratingImage(false);
            return;
          } catch (shareErr) {
            console.log("Native share failed, falling back", shareErr);
          }
        }
        
        // 2. Try copying image directly to clipboard
        let copiedToClipboard = false;
        if (navigator.clipboard && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ [file.type]: blob })
            ]);
            copiedToClipboard = true;
          } catch (clipErr) {
            console.error("Clipboard image copy failed", clipErr);
          }
        }
        
        // 3. Download the image file ONLY if selected Device Download
        if (platformName === 'Device Download') {
          const image = canvas.toDataURL("image/png");
          const link = document.createElement('a');
          link.href = image;
          link.download = activeShareQuestion?.isProfileShare 
            ? `aqa-profile-${profile?.username}.png`
            : `aqa-reply-${activeShareQuestion?.id}.png`;
          link.click();
        }
        
        // 4. Open social media share URL intent if available
        if (platform && platform.shareUrl) {
          const url = platform.shareUrl(fullUrl, shareText);
          window.open(url, '_blank', 'noopener,noreferrer');
        }

        // 5. Show success toast message
        let toastMsg = '';
        if (platformName === 'Device Download') {
          toastMsg = 'Image downloaded successfully!';
        } else {
          toastMsg = copiedToClipboard 
            ? `${platformName} (Image copied! Paste Ctrl+V in the social tab to attach)`
            : `${platformName} (Social sharing opened!)`;
        }
        setCopiedPlatform(toastMsg);
        setTimeout(() => setCopiedPlatform(null), 4500);
        
        setIsGeneratingImage(false);
      }, 'image/png');
    } catch (err) {
      console.error("Failed to share image", err);
      setIsGeneratingImage(false);
    }
  };

  const sharePlatforms = [
    {
      name: 'Instagram',
      color: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
      icon: InstagramIcon
    },
    {
      name: 'X / Twitter',
      color: '#000000',
      icon: XIcon,
      shareUrl: (url: string, text: string) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    },
    {
      name: 'Threads',
      color: '#000000',
      icon: ThreadsIcon,
      shareUrl: (url: string, text: string) => `https://threads.net/intent/post?text=${encodeURIComponent(text + " " + url)}`
    },
    {
      name: 'WhatsApp',
      color: '#25D366',
      icon: WhatsAppIcon,
      shareUrl: (url: string, text: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(text + " " + url)}`
    },
    {
      name: 'Telegram',
      color: '#0088cc',
      icon: TelegramIcon,
      shareUrl: (url: string, text: string) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    },
    {
      name: 'Bluesky',
      color: '#0285FF',
      icon: BlueskyIcon,
      shareUrl: (url: string, text: string) => `https://bsky.app/intent/compose?text=${encodeURIComponent(text + " " + url)}`
    },
    {
      name: 'Facebook',
      color: '#1877F2',
      icon: FacebookIcon,
      shareUrl: (url: string, text: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    },
    {
      name: 'LinkedIn',
      color: '#0A66C2',
      icon: LinkedInIcon,
      shareUrl: (url: string, text: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
    },
    {
      name: 'Discord',
      color: '#5865F2',
      icon: DiscordIcon
    },
    {
      name: 'Snapchat',
      color: '#FFFC00',
      icon: SnapchatIcon
    },
    {
      name: 'Messenger',
      color: 'linear-gradient(45deg, #006AFF 0%, #00E4FF 100%)',
      icon: MessengerIcon
    },
    {
      name: 'Copy Link',
      color: '#6B7280',
      icon: Link2
    }
  ];

  if (loading) {
    return (
      <div className="w-full pb-20 px-4 md:px-8">
        {/* Header Skeleton */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 mb-12 animate-pulse">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 bg-slate-200 rounded-full" />
            <div className="space-y-2">
              <div className="h-8 w-48 bg-slate-200 rounded-lg" />
              <div className="h-5 w-24 bg-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="h-16 w-32 bg-slate-200 rounded-2xl" />
            <div className="h-16 w-32 bg-slate-200 rounded-2xl" />
            <div className="h-16 w-32 bg-slate-200 rounded-2xl" />
          </div>
        </div>

        {/* Link Card Skeleton */}
        <div className="h-44 w-full bg-slate-200 rounded-[32px] animate-pulse mb-12" />

        {/* Feed Control Skeleton */}
        <div className="flex justify-between items-center mb-8">
          <div className="h-8 w-36 bg-slate-200 rounded-lg" />
          <div className="h-10 w-80 bg-slate-200 rounded-full" />
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-[28px] p-6 flex flex-col gap-6 animate-pulse">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 bg-slate-200 rounded-full" />
                  <div className="space-y-1">
                    <div className="h-3 w-16 bg-slate-200 rounded" />
                    <div className="h-2 w-12 bg-slate-200 rounded" />
                  </div>
                </div>
                <div className="h-3 w-16 bg-slate-200 rounded" />
              </div>
              <div className="space-y-2 flex-1">
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-4 w-5/6 bg-slate-200 rounded" />
                <div className="h-4 w-4/6 bg-slate-200 rounded" />
              </div>
              <div className="pt-4 border-t border-border flex justify-between items-center">
                <div className="flex gap-2">
                  <div className="h-8 w-8 bg-slate-200 rounded-full" />
                  <div className="h-8 w-8 bg-slate-200 rounded-full" />
                </div>
                <div className="flex gap-2">
                  <div className="h-8 w-16 bg-slate-200 rounded-full" />
                  <div className="h-8 w-16 bg-slate-200 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const unreadCount = questions.filter(q => !q.is_read).length;

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.message.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterTab === 'archived') {
      return matchesSearch && q.status === 'archived';
    }
    
    // For other tabs, hide archived questions
    if (q.status === 'archived') return false;

    if (filterTab === 'unread') {
      return matchesSearch && !q.is_read;
    }
    if (filterTab === 'liked') {
      return matchesSearch && !!likedMessages[q.id];
    }
    return matchesSearch;
  }).sort((a, b) => {
    const timeA = new Date(a.created_at).getTime();
    const timeB = new Date(b.created_at).getTime();
    return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
  });

  return (
    <div className="w-full pb-20 px-2 md:px-6 relative">
      
      {/* 1. Hero Section & Stats */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 mb-12">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-tr from-[#4F46E5] to-[#7C3AED] rounded-full blur-md opacity-75 group-hover:opacity-100 transition duration-500 animate-pulse" />
            <Avatar className="h-20 w-20 border-4 border-white shadow-xl relative z-10 transition-transform duration-300 group-hover:scale-105">
              <AvatarImage src={profile?.avatar_url} className="object-cover" />
              <AvatarFallback className="bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white text-3xl font-extrabold shadow-inner flex items-center justify-center">
                {profile?.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="absolute bottom-1 right-1 h-5 w-5 bg-[#10B981] rounded-full border-4 border-white z-20 shadow-md animate-bounce" />
          </div>
          
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-textPrimary">
                {profile?.display_name || profile?.username}
              </h1>
              <span className="px-3 py-1 bg-primary/10 text-primary text-[12px] font-extrabold rounded-full uppercase tracking-wider">
                Creator
              </span>
            </div>
            <p className="text-xl text-textSecondary font-semibold mt-1">
              @{profile?.username}
            </p>
          </div>
        </div>

        {/* Dynamic Glassmorphic Stats Grid with elevated shadows */}
        <div className="grid grid-cols-3 gap-4 xl:w-auto w-full">
          <div className="bg-surface/70 backdrop-blur-md border border-border p-5 rounded-[24px] shadow-md flex flex-col justify-center min-w-[120px] text-center xl:text-left transition-all hover:shadow-lg hover:bg-surface">
            <div className="flex items-center justify-center xl:justify-start gap-1.5 text-textSecondary">
              <MessageSquare className="h-4 w-4" />
              <span className="text-[12px] font-bold uppercase tracking-wider">Messages</span>
            </div>
            <span className="text-3xl font-black text-textPrimary mt-1">{questions.length}</span>
          </div>
          
          <div className="bg-surface/70 backdrop-blur-md border border-border p-5 rounded-[24px] shadow-md flex flex-col justify-center min-w-[120px] text-center xl:text-left relative overflow-hidden transition-all hover:shadow-lg hover:bg-surface">
            {unreadCount > 0 && (
              <span className="absolute top-3 right-3 h-2.5 w-2.5 bg-primary rounded-full animate-pulse" />
            )}
            <div className="flex items-center justify-center xl:justify-start gap-1.5 text-primary">
              <Flame className="h-4 w-4 fill-primary/10 animate-bounce" />
              <span className="text-[12px] font-bold uppercase tracking-wider">Unread</span>
            </div>
            <span className="text-3xl font-black text-primary mt-1">{unreadCount}</span>
          </div>
          
          <div className="bg-surface/70 backdrop-blur-md border border-border p-5 rounded-[24px] shadow-md flex flex-col justify-center min-w-[120px] text-center xl:text-left transition-all hover:shadow-lg hover:bg-surface">
            <div className="flex items-center justify-center xl:justify-start gap-1.5 text-[#7C3AED]">
              <Star className="h-4 w-4 text-[#7C3AED] fill-[#7C3AED]/10" />
              <span className="text-[12px] font-bold uppercase tracking-wider">Starred</span>
            </div>
            <span className="text-3xl font-black text-[#7C3AED] mt-1">
              {Object.values(likedMessages).filter(Boolean).length}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Personal Link Card & Quick Share Section with elevated shadows */}
      <div className="bg-surface/60 backdrop-blur-lg border border-border rounded-[32px] p-8 md:p-10 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.06)] mb-12 relative overflow-hidden">
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-gradient-to-tr from-primary/10 to-[#7C3AED]/15 rounded-full blur-3xl -z-10" />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Copy Link Container */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-textPrimary mb-2">Personal Ask Link</h2>
              <p className="text-[15px] font-medium text-textSecondary">Share this link with your audience to get anonymous messages.</p>
            </div>

            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-[#7C3AED] rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300" />
              <div className="relative flex items-center justify-between bg-surface border border-border rounded-2xl p-5 shadow-inner">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="h-10 w-10 bg-[#F4F6FA] rounded-xl flex items-center justify-center text-primary shrink-0">
                    <ExternalLink className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-lg font-bold text-textPrimary truncate select-all">
                    {shareLink}
                  </span>
                </div>
                <Button
                  onClick={copyToClipboard}
                  className={cn(
                    "h-12 px-6 rounded-xl font-bold transition-all duration-300 shadow-sm active:scale-95 shrink-0 ml-4",
                    copied 
                      ? "bg-[#10B981] text-white hover:bg-[#10B981]" 
                      : "bg-[#111827] text-white hover:bg-black"
                  )}
                >
                  {copied ? (
                    <span className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5" /> Copied
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Copy className="h-5 w-5" /> Copy
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Quick Social Grid (Clean icon button row, no names, big logos, no crushing, elevated shadows) */}
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-lg font-extrabold tracking-tight text-textPrimary">Quick Share Socials</h3>
            <div className="flex flex-wrap gap-3.5 items-center justify-start w-full">
              {sharePlatforms.map((platform) => {
                return (
                  <button
                    key={platform.name}
                    onClick={() => handlePlatformShare(platform)}
                    className="group relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-[22px] text-white transition-all duration-300 shadow-[0_8px_25px_-5px_rgba(0,0,0,0.15)] hover:shadow-[0_12px_30px_-5px_rgba(0,0,0,0.25)] hover:-translate-y-1 active:scale-95 shrink-0 overflow-hidden"
                    style={{ background: platform.color }}
                    title={platform.name}
                  >
                    {/* Subtle hover overlay */}
                    <div className="absolute inset-0 bg-transparent group-hover:bg-surface/10 transition-colors duration-300" />
                    
                    {/* Explicitly sized SVG icon (flex-shrink-0 to prevent vertical crushing) */}
                    <platform.icon className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0 text-white transition-transform duration-300 group-hover:scale-110" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Messages Feed Title & Mark All Read */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight bg-gradient-to-r from-primary to-[#7C3AED] bg-clip-text text-transparent">
          Messages Feed
        </h2>
        <Button 
          onClick={markAllAsRead} 
          disabled={unreadCount === 0}
          variant="default" 
          className="h-10 px-5 rounded-full font-extrabold text-xs bg-slate-900 hover:bg-black text-white transition-all flex items-center gap-1.5 shadow-md hover:shadow-lg active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
        >
          <CheckCircle className="h-4 w-4 text-emerald-400 fill-emerald-400/20" /> Mark all read
        </Button>
      </div>

      {/* 3.1 Filter Controls & Search Popup Trigger with elevated shadows */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        {/* Filter Tabs */}
        <div className="bg-surface/60 backdrop-blur-md border border-border/60 p-1.5 rounded-full flex gap-1 shadow-md self-start">
          {(['all', 'unread', 'liked', 'archived'] as const).map((tab) => {
            const isActive = filterTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={cn(
                  "px-5 py-2 rounded-full text-xs font-extrabold capitalize transition-all duration-300 active:scale-95",
                  isActive 
                    ? "bg-[#111827] text-white shadow-sm" 
                    : "text-textSecondary hover:text-textPrimary hover:bg-surface-secondary"
                )}
              >
                {tab === 'all' ? 'All Messages' : tab === 'unread' ? `Unread (${unreadCount})` : tab === 'liked' ? 'Starred' : 'Archived'}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 self-stretch sm:self-auto">
          {/* Sort Order Toggle */}
          <Button
            onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
            variant="outline"
            className="h-11 px-5 rounded-full border-border bg-surface hover:bg-surface-secondary text-textSecondary hover:text-textPrimary flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 active:scale-95 font-bold text-xs"
          >
            Sort: {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
          </Button>

          {/* Search Messages Popup Trigger */}
          <Button
            onClick={() => setIsSearchModalOpen(true)}
            variant="outline"
            className="h-11 px-5 rounded-full border-border bg-surface hover:bg-surface-secondary text-textSecondary hover:text-textPrimary flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 active:scale-95 font-bold text-xs"
          >
            <Search className="h-4 w-4" />
            Search
          </Button>
        </div>
      </div>

      {/* 4. Received Messages Grid (Pure CSS Grid with items-start layout - no column stacking or empty margin bugs) */}
      {filteredQuestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-6 text-center bg-surface/60 backdrop-blur-md rounded-[32px] border border-border shadow-xl max-w-2xl mx-auto">
          <div className="w-24 h-24 bg-gradient-to-tr from-primary/10 to-[#7C3AED]/10 rounded-[32px] flex items-center justify-center mb-6 animate-bounce">
            <MessageSquare className="h-10 w-10 text-primary animate-pulse" />
          </div>
          <h3 className="text-3xl font-black tracking-tight mb-3 text-textPrimary">Your feed is empty</h3>
          <p className="text-[16px] font-semibold text-textSecondary max-w-sm leading-relaxed mb-8">
            No messages found. Share your personal link on Instagram, X, or Threads to get anonymous messages!
          </p>
          <Button 
            className="rounded-2xl h-14 px-8 bg-primary hover:bg-primary/95 text-white font-extrabold text-[16px] shadow-lg shadow-primary/20 active:scale-95 transition-all flex items-center gap-2" 
            onClick={copyToClipboard}
          >
            <Copy className="h-5 w-5" /> Copy Personal Link
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 min-[1600px]:grid-cols-5 min-[2200px]:grid-cols-6 gap-6 w-full items-start">
          <AnimatePresence mode="popLayout">
            {filteredQuestions.map((q) => {
              const isLiked = !!likedMessages[q.id];
              return (
                <motion.div
                  key={q.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
                  className="w-full shrink-0"
                  onViewportEnter={() => markAsRead(q.id)}
                >
                  <Card 
                    id={`question-${q.id}`}
                    onClick={() => markAsRead(q.id)}
                    className={cn(
                      "relative border transition-all duration-300 rounded-[28px] p-6 sm:p-8 flex flex-col group overflow-visible cursor-pointer bg-surface hover:-translate-y-1 hover:shadow-2xl",
                      !q.is_read 
                        ? "border-primary/25 shadow-[0_12px_40px_-8px_rgba(79,70,229,0.2)] bg-gradient-to-b from-white to-[#F8F9FF]" 
                        : "border-border/60 shadow-[0_10px_30px_rgba(0,0,0,0.04)] bg-surface hover:border-slate-300"
                    )}
                  >
                    {/* Glowing Accent for Unread Notes */}
                    {!q.is_read && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-1 bg-gradient-to-r from-primary to-[#7C3AED] rounded-full" />
                    )}
                    
                    {/* Header: Badge updated to say Message and subtitle is Anonymous */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2.5">
                        <div className={cn(
                          "h-9 w-9 rounded-full flex items-center justify-center shrink-0 shadow-inner",
                          !q.is_read ? "bg-primary/10 text-primary" : "bg-slate-100 text-textSecondary"
                        )}>
                          <ShieldCheck className="h-4.5 w-4.5" />
                        </div>
                        <div>
                          <span className="text-sm font-extrabold text-textPrimary block leading-none mb-0.5">Message</span>
                          <span className="text-[11px] font-bold text-textSecondary uppercase tracking-wider">Anonymous</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!q.is_read && (
                          <span className="h-2 w-2 bg-primary rounded-full animate-ping shadow-[0_0_8px_rgba(79,70,229,0.6)]" />
                        )}
                        <span className="text-[12px] font-bold text-textSecondary">
                          {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>

                    {/* Content (Fully Visible, sized dynamically by its text) */}
                    <div className="flex-1 mb-4">
                      <p className="text-[17px] leading-[1.7] text-textPrimary font-medium whitespace-pre-wrap break-words selection:bg-primary/20">
                        {q.message}
                      </p>
                    </div>

                    {/* Hints (Pro / Metadata) */}
                    {q.metadata?.hints && (
                      <div className="relative mb-6">
                        <div className={cn(
                          "bg-gradient-to-r from-primary/5 to-transparent border-l-2 border-primary/30 p-3 rounded-r-xl transition-all",
                          profile?.subscription_tier !== 'pro' ? "blur-[6px] opacity-70 select-none" : ""
                        )}>
                          <div className="flex items-center gap-4 text-xs font-semibold text-textSecondary">
                            <div className="flex items-center gap-1.5">
                              <Sparkles className="h-3 w-3 text-primary" />
                              <span>{q.metadata.hints.deviceType || 'Unknown Device'}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-slate-300" />
                              <span>{q.metadata.hints.location || 'Unknown Location'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Pro Gate Overlay */}
                        {profile?.subscription_tier !== 'pro' && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Link href="/pro">
                              <Button size="sm" className="h-8 text-xs font-bold rounded-full shadow-lg gap-1.5 px-4 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700">
                                <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
                                Unlock Hints
                              </Button>
                            </Link>
                          </div>
                        )}
                      </div>
                    )}

                    {q.replies && q.replies.length > 0 && (
                      <div className="bg-surface-secondary border border-border rounded-2xl p-4 mb-6 relative">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-black uppercase tracking-wider text-textSecondary">Your Reply</span>
                          {q.replies[0].visibility === 'public' 
                            ? <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md uppercase">Public</span>
                            : <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md uppercase">Private</span>
                          }
                        </div>
                        <p className="text-sm text-slate-700 font-medium whitespace-pre-wrap">{q.replies[0].reply}</p>
                      </div>
                    )}

                    {/* Actions: Removed Reply and Mark Read buttons, styled Star/Delete as animated icon box cards */}
                    <div className="pt-5 border-t border-slate-50 flex items-center justify-between mt-auto">
                      <div className="flex gap-2">
                        <motion.button 
                          whileHover={{ scale: 1.08, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => { e.stopPropagation(); deleteMessage(q.id); }}
                          className="w-11 h-11 rounded-[16px] bg-surface-secondary border border-border flex items-center justify-center text-textSecondary hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition-all duration-300 shadow-sm hover:shadow-md"
                          title="Delete Message"
                        >
                          <Trash2 className="h-5 w-5" />
                        </motion.button>
                        
                        <motion.button 
                          whileHover={{ scale: 1.08, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => { e.stopPropagation(); q.status === 'archived' ? restoreMessage(q.id) : archiveMessage(q.id); }}
                          className={cn(
                            "w-11 h-11 rounded-[16px] border flex items-center justify-center transition-all duration-300 shadow-sm hover:shadow-md",
                            q.status === 'archived'
                              ? "bg-emerald-50 text-emerald-500 border-emerald-100 hover:bg-emerald-100" 
                              : "bg-surface-secondary text-textSecondary border-border hover:bg-orange-50 hover:text-orange-500 hover:border-orange-100"
                          )}
                          title={q.status === 'archived' ? "Restore Message" : "Archive Message"}
                        >
                          {q.status === 'archived' ? <Undo className="h-5 w-5" /> : <Archive className="h-5 w-5" />}
                        </motion.button>

                        <motion.button 
                          whileHover={{ scale: 1.08, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => { e.stopPropagation(); toggleLike(q.id); }}
                          className={cn(
                            "w-11 h-11 rounded-[16px] border flex items-center justify-center transition-all duration-300 shadow-sm hover:shadow-md",
                            isLiked 
                              ? "bg-rose-50 text-rose-500 border-rose-100" 
                              : "bg-surface-secondary text-textSecondary border-border hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100"
                          )}
                          title="Favorite Message"
                        >
                          <Heart className={cn("h-5 w-5 transition-transform", isLiked && "fill-rose-500 scale-110")} />
                        </motion.button>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          onClick={(e) => { e.stopPropagation(); handleShareClick(q); }} 
                          variant="default" 
                          className="h-11 rounded-[16px] px-6 font-bold text-xs bg-primary text-white hover:bg-primary-dark shadow-sm hover:shadow active:scale-95 transition-all flex items-center gap-1.5"
                        >
                          <Share className="h-4 w-4" />
                          Share
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* 5. Custom Image Share Modal / Instagram Customizer (Dual-Pane Pro Redesign from scratch) */}
      <AnimatePresence>
        {isShareModalOpen && activeShareQuestion && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto bg-[#111827]/40 backdrop-blur-sm"
            onClick={() => setIsShareModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative bg-surface rounded-[32px] shadow-2xl border border-border w-full max-w-[900px] overflow-hidden my-auto flex flex-col md:flex-row md:max-h-[85vh] h-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button on Desktop */}
              <button 
                className="absolute top-5 right-5 h-9 w-9 rounded-full bg-surface-secondary hover:bg-slate-100 hidden md:flex items-center justify-center transition-colors z-20 shadow-sm border border-border"
                onClick={() => setIsShareModalOpen(false)}
              >
                <CloseIcon className="h-4.5 w-4.5 text-textSecondary" />
              </button>

              {/* LEFT PANE: Preview (Left) */}
              <div className="md:w-[45%] bg-[#F8FAFC] flex flex-col items-center justify-center p-6 md:p-8 border-b md:border-b-0 md:border-r border-border shrink-0 min-h-[380px] md:min-h-0 relative select-none">
                {/* Close Button on Mobile */}
                <button 
                  className="absolute top-5 right-5 h-9 w-9 rounded-full bg-surface hover:bg-slate-100 md:hidden flex items-center justify-center transition-colors z-20 shadow-sm border border-border"
                  onClick={() => setIsShareModalOpen(false)}
                >
                  <CloseIcon className="h-4.5 w-4.5 text-textSecondary" />
                </button>

                <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] mb-4">Live Card Preview</span>
                
                {shareFormat === 'story' ? (
                  /* Story Preview Layout (Redesigned from scratch NGL/Spotify wrapped style) */
                  (() => {
                    const storyMsgStyle = getStoryMessageStyle(
                      activeShareQuestion?.isProfileShare 
                        ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                        : activeShareQuestion?.message || '',
                      !activeShareQuestion?.isProfileShare && replyText.trim().length > 0
                    );
                    const storyReplyClass = getStoryReplyStyle(replyText, activeShareQuestion?.message?.length || 0);
                    return (
                      <div 
                        className="w-full max-w-[280px] aspect-[9/16] rounded-[28px] p-5 flex flex-col justify-between shadow-xl relative transition-all duration-300 select-none overflow-hidden border border-black/5"
                        style={{ 
                          background: isCustomGradient 
                            ? `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})` 
                            : GRADIENTS[selectedGradient].style 
                        }}
                      >
                        {/* Decorative background shapes */}
                        <div className="absolute -top-10 -left-10 w-28 h-28 bg-surface/10 rounded-full blur-xl pointer-events-none" />
                        <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-black/10 rounded-full blur-xl pointer-events-none" />

                        {/* Top capsule tag */}
                        <div className="flex justify-center z-10">
                          <div className="bg-surface/15 backdrop-blur-md border border-white/25 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                            <ShieldCheck className="h-3.5 w-3.5 text-white" />
                            <span className="text-[8px] font-black text-white uppercase tracking-widest">Anonymous Message</span>
                          </div>
                        </div>

                        {/* Messages Container (Fully visible without overflowing) */}
                        <div className="flex flex-col gap-2.5 my-auto z-10 w-full">
                          <div className={cn("bg-surface rounded-[24px] shadow-lg flex flex-col w-full border border-black/[0.03] relative transition-all duration-300", storyMsgStyle.padding)}>
                            <p className={cn("font-black leading-relaxed text-textPrimary text-center select-all py-1 break-words", storyMsgStyle.fontSize)}>
                              {activeShareQuestion?.isProfileShare 
                                ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                                : activeShareQuestion?.message}
                            </p>
                          </div>

                          {!activeShareQuestion?.isProfileShare && replyText.trim() && (
                            <div className="flex justify-end w-full animate-in slide-in-from-bottom-2 duration-300">
                              <div className={cn("max-w-[85%] bg-primary rounded-[20px] rounded-tr-[4px] text-white font-black leading-relaxed break-words shadow-md border border-white/10 transition-all duration-300", storyReplyClass)}>
                                {replyText}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Footer Details (QR Code Removed) */}
                        <div className="bg-surface/15 backdrop-blur-md border border-white/20 p-2.5 rounded-2xl flex items-center gap-2 z-10 w-full shadow-inner">
                          <Avatar className="h-8 w-8 border-2 border-white shrink-0 shadow-sm">
                            <AvatarImage src={profile?.avatar_url} className="object-cover" />
                            <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-[9px] font-black flex items-center justify-center">
                              {profile?.username?.[0]?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="leading-none min-w-0 flex-1 text-white">
                            <p className="text-[10px] font-black truncate">{profile?.display_name || profile?.username}</p>
                            <p className="text-[8px] font-bold opacity-80 mt-0.5">aqa.app/ask/{profile?.username}</p>
                          </div>
                          <Sparkles className="h-4 w-4 text-white/70 shrink-0" />
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  /* Post Preview Layout (Redesigned quote post card to Square 1:1) */
                  (() => {
                    const postMsgStyle = getPostMessageStyle(
                      activeShareQuestion?.isProfileShare 
                        ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                        : activeShareQuestion?.message || '',
                      !activeShareQuestion?.isProfileShare && replyText.trim().length > 0
                    );
                    const postReplyClass = getPostReplyStyle(replyText, activeShareQuestion?.message?.length || 0);
                    return (
                      <div 
                        className="w-full max-w-[280px] aspect-square rounded-[28px] p-5 flex flex-col justify-between shadow-xl relative transition-all duration-300 select-none overflow-hidden border border-black/5"
                        style={{ 
                          background: isCustomGradient 
                            ? `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})` 
                            : GRADIENTS[selectedGradient].style 
                        }}
                      >
                        <div className="absolute inset-0 bg-black/[0.02] pointer-events-none rounded-[28px]" />
                        
                        {/* Header */}
                        <div className="flex items-center justify-between z-10 w-full">
                          <div className="flex items-center gap-2.5 bg-surface/15 backdrop-blur-md border border-white/20 px-3 py-2 rounded-full shadow-sm">
                            <Avatar className="h-6 w-6 border border-white shrink-0 shadow-sm">
                              <AvatarImage src={profile?.avatar_url} className="object-cover" />
                              <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-[8px] font-black flex items-center justify-center">
                                {profile?.username?.[0]?.toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="leading-none text-white min-w-0">
                              <p className="text-[10px] font-black truncate max-w-[120px]">{profile?.display_name || profile?.username}</p>
                            </div>
                          </div>

                          <div className="bg-surface/15 backdrop-blur-md border border-white/25 px-3 py-2 rounded-full flex items-center gap-1 shadow-sm text-white">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span className="text-[9.5px] font-black uppercase tracking-wider">AQA</span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex flex-col gap-2.5 my-auto z-10 w-full items-center">
                          <div className={cn("bg-surface rounded-xl shadow-md flex flex-col w-[94%] border border-black/[0.02] relative transition-all duration-300", postMsgStyle.padding)}>
                            <p className={cn("font-black leading-relaxed text-textPrimary text-center select-all py-0.5 break-words", postMsgStyle.fontSize)}>
                              {activeShareQuestion?.isProfileShare 
                                ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                                : activeShareQuestion?.message}
                            </p>
                          </div>

                          {!activeShareQuestion?.isProfileShare && replyText.trim() && (
                            <div className="w-[94%] flex justify-end animate-in slide-in-from-bottom-1 duration-300">
                              <div className={cn("max-w-[88%] bg-primary rounded-xl rounded-tr-sm text-white font-black leading-normal break-words shadow-sm border border-white/10 transition-all duration-300", postReplyClass)}>
                                {replyText}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between z-10 w-full text-white/80 text-[9.5px] font-bold border-t border-white/15 pt-2">
                          <span>aqa.app/ask/{profile?.username}</span>
                          <span className="opacity-90">Send anonymous questions</span>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>

              {/* RIGHT PANE: Controls (Right) */}
              <div className="md:w-[55%] flex flex-col justify-between overflow-y-auto p-6 md:p-8 space-y-6 max-h-none md:max-h-[85vh]">
                
                {/* Header */}
                <div className="pr-0 md:pr-10">
                  <h3 className="text-2xl font-black text-textPrimary tracking-tight">
                    {activeShareQuestion.isProfileShare ? 'Share Ask Link' : 'Share Message'}
                  </h3>
                  <p className="text-sm font-semibold text-textSecondary mt-1">Design a premium card to post on socials</p>
                </div>

                {/* Format Toggle */}
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-wider text-textSecondary">Select Layout Format</label>
                  <div className="flex gap-2 p-1 bg-[#F4F6FA] rounded-2xl">
                    <button
                      onClick={() => setShareFormat('story')}
                      className={cn(
                        "flex-1 py-2.5 text-center text-xs font-black rounded-xl transition-all duration-300",
                        shareFormat === 'story' ? "bg-surface text-textPrimary shadow-sm" : "text-textSecondary hover:text-textPrimary"
                      )}
                    >
                      Insta Story (9:16)
                    </button>
                    <button
                      onClick={() => setShareFormat('post')}
                      className={cn(
                        "flex-1 py-2.5 text-center text-xs font-black rounded-xl transition-all duration-300",
                        shareFormat === 'post' ? "bg-surface text-textPrimary shadow-sm" : "text-textSecondary hover:text-textPrimary"
                      )}
                    >
                      Square Post (1:1)
                    </button>
                  </div>
                </div>

                {/* Optional Reply input */}
                {!activeShareQuestion.isProfileShare && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-black uppercase tracking-wider text-textSecondary">Write a Reply (Optional)</label>
                      <span className="text-[10px] font-bold text-[#94A3B8]">{replyText.length}/120</span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={120}
                      placeholder="Write your response to embed inside the card image..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full rounded-2xl border border-border p-3.5 text-sm font-semibold text-textPrimary placeholder:text-textSecondary focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none shadow-sm transition-all focus:bg-surface bg-surface-secondary/50"
                    />
                    {replyText.trim() && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => setReplyVisibility('public')}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5",
                            replyVisibility === 'public' 
                              ? "bg-emerald-50 text-emerald-600 border-emerald-200" 
                              : "bg-surface text-slate-400 border-border hover:bg-surface-secondary hover:text-textSecondary"
                          )}
                        >
                          🌍 Public
                        </button>
                        <button
                          onClick={() => setReplyVisibility('private')}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5",
                            replyVisibility === 'private' 
                              ? "bg-amber-50 text-amber-600 border-amber-200" 
                              : "bg-surface text-slate-400 border-border hover:bg-surface-secondary hover:text-textSecondary"
                          )}
                        >
                          🔒 Private
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Background Styling Panel */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black uppercase tracking-wider text-textSecondary">Background Style</label>
                    <div className="flex gap-1 bg-[#F4F6FA] p-0.5 rounded-lg">
                      <button
                        onClick={() => setIsCustomGradient(false)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all",
                          !isCustomGradient ? "bg-[#111827] text-white shadow-sm" : "text-textSecondary hover:text-textPrimary"
                        )}
                      >
                        Presets
                      </button>
                      <button
                        onClick={() => setIsCustomGradient(true)}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-wider transition-all",
                          isCustomGradient ? "bg-[#111827] text-white shadow-sm" : "text-textSecondary hover:text-textPrimary"
                        )}
                      >
                        Custom
                      </button>
                    </div>
                  </div>

                  {!isCustomGradient ? (
                    /* Preset Gradient List (Full circles using flex shrink parameters & custom inline background) */
                    <div className="flex gap-2.5 flex-wrap max-h-[90px] overflow-y-auto pr-1">
                      {GRADIENTS.map((gradient, idx) => (
                        <button
                          key={gradient.name}
                          onClick={() => {
                            setSelectedGradient(idx);
                            setIsCustomGradient(false);
                          }}
                          style={{ background: gradient.style }}
                          className={cn(
                            "w-9 h-9 rounded-full transition-all relative border border-black/5 hover:scale-110 active:scale-90 shrink-0",
                            selectedGradient === idx && !isCustomGradient && "ring-2 ring-primary ring-offset-2 scale-105"
                          )}
                          title={gradient.name}
                        />
                      ))}
                    </div>
                  ) : (
                    /* Custom Hex Color Pickers */
                    <div className="flex items-center gap-6 p-4 bg-surface-secondary border border-border rounded-2xl transition-all duration-300">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center gap-1.5">
                          <span className="text-[9px] font-black uppercase text-[#94A3B8]">Start</span>
                          <div className="relative w-11 h-11 rounded-full border-2 border-white shadow-md cursor-pointer overflow-hidden group">
                            <input 
                              type="color" 
                              value={gradientStart} 
                              onChange={(e) => {
                                setGradientStart(e.target.value);
                                setIsCustomGradient(true);
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div className="w-full h-full rounded-full transition-transform duration-200 group-hover:scale-110" style={{ backgroundColor: gradientStart }} />
                          </div>
                          <span className="text-[10px] font-mono font-bold text-[#475569]">{gradientStart.toUpperCase()}</span>
                        </div>

                        <div className="flex flex-col items-center gap-1.5">
                          <span className="text-[9px] font-black uppercase text-[#94A3B8]">End</span>
                          <div className="relative w-11 h-11 rounded-full border-2 border-white shadow-md cursor-pointer overflow-hidden group">
                            <input 
                              type="color" 
                              value={gradientEnd} 
                              onChange={(e) => {
                                setGradientEnd(e.target.value);
                                setIsCustomGradient(true);
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div className="w-full h-full rounded-full transition-transform duration-200 group-hover:scale-110" style={{ backgroundColor: gradientEnd }} />
                          </div>
                          <span className="text-[10px] font-mono font-bold text-[#475569]">{gradientEnd.toUpperCase()}</span>
                        </div>
                      </div>

                      <div className="flex-1 flex flex-col justify-center gap-0.5">
                        <span className="text-xs font-black text-textPrimary">Multi-Color Gradient</span>
                        <p className="text-[10px] font-semibold text-textSecondary">Click the colored circles to custom design your own background.</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Share Buttons Grid (Redesigned brand-colored card blocks) */}
                <div className="space-y-3">
                  <label className="text-xs font-black uppercase tracking-wider text-textSecondary block">Share Image Directly To</label>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-4 gap-3">
                    {sharePlatforms.filter(p => p.name !== 'Copy Link').map((platform) => (
                      <button
                        key={platform.name}
                        onClick={() => shareAsImage(platform.name)}
                        className="group relative flex items-center justify-center aspect-square rounded-[18px] transition-all duration-300 hover:scale-105 hover:shadow-md active:scale-95 text-white overflow-hidden shadow-sm"
                        style={{ background: platform.color }}
                        title={`Share image on ${platform.name}`}
                      >
                        <platform.icon className="w-6 h-6 sm:w-7 sm:h-7 flex-shrink-0 text-white transition-transform duration-300 group-hover:scale-115" />
                      </button>
                    ))}
                  </div>

                  {/* Image Copied Tip Callout Alert */}
                  <div className="p-4 bg-emerald-50/50 border border-emerald-100/80 rounded-2xl flex items-start gap-3 shadow-sm mt-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div className="text-left">
                      <p className="text-xs font-extrabold text-emerald-950">Image Copied to Clipboard!</p>
                      <p className="text-[10px] font-semibold text-emerald-800 leading-relaxed mt-0.5">
                        Paste (<kbd className="bg-emerald-100 px-1 py-0.5 rounded text-[9px] font-mono">Ctrl+V</kbd> or long-press) directly in the opened social tab to attach and share your card image!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Download and Cancel CTAs (Redesigned with animations, padding, and hover actions) */}
                <div className="pt-4 border-t border-border flex flex-col gap-2.5">
                  <motion.button 
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => shareAsImage('Device Download')}
                    disabled={isGeneratingImage}
                    className="w-full h-14 rounded-2xl text-sm font-bold bg-[#111827] hover:bg-black text-white transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-black/10 hover:shadow-xl hover:shadow-black/15 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isGeneratingImage ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                        Generating High-Res Image...
                      </>
                    ) : (
                      <>
                        <Download className="h-4.5 w-4.5" />
                        Download Image
                      </>
                    )}
                  </motion.button>
                  {!activeShareQuestion?.isProfileShare && replyText.trim() && (
                    <motion.button 
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={async () => {
                        setIsGeneratingImage(true);
                        await saveReplyToDb();
                        setIsGeneratingImage(false);
                        setCopiedPlatform('Reply saved to your public profile!');
                        setTimeout(() => setCopiedPlatform(null), 3000);
                      }}
                      disabled={isGeneratingImage}
                      className="w-full h-14 rounded-2xl text-sm font-bold bg-primary hover:bg-primary/90 text-white transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 disabled:opacity-50 disabled:pointer-events-none"
                    >
                      {isGeneratingImage ? (
                        <>
                          <Loader2 className="h-4.5 w-4.5 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4.5 w-4.5" />
                          Post Reply to Profile Only
                        </>
                      )}
                    </motion.button>
                  )}
                  <motion.button 
                    whileHover={{ scale: 1.01, backgroundColor: '#F1F5F9' }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setIsShareModalOpen(false)} 
                    className="w-full h-11 rounded-2xl text-xs font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary transition-colors flex items-center justify-center"
                  >
                    Cancel
                  </motion.button>
                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Spotlight Search Popup Modal (Centered responsive spotlight search) */}
      <AnimatePresence>
        {isSearchModalOpen && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto bg-[#111827]/40 backdrop-blur-sm"
            onClick={closeSearchModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
              className="relative bg-surface rounded-[32px] shadow-2xl border border-border w-full max-w-[600px] overflow-hidden my-auto flex flex-col max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-textPrimary tracking-tight">Search Messages</h3>
                  <p className="text-xs font-semibold text-textSecondary mt-0.5">Find questions instantly in your feed</p>
                </div>
                <button 
                  className="h-9 w-9 rounded-full bg-surface-secondary hover:bg-slate-100 flex items-center justify-center transition-colors shadow-sm border border-border"
                  onClick={closeSearchModal}
                >
                  <CloseIcon className="h-4.5 w-4.5 text-textSecondary" />
                </button>
              </div>

              {/* Large Input */}
              <div className="p-6 border-b border-slate-50 bg-surface-secondary/30 relative">
                <Search className="absolute left-10 top-1/2 -translate-y-1/2 h-5 w-5 text-textSecondary" />
                <input
                  type="text"
                  placeholder="Type to search content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="h-14 w-full pl-12 pr-4 bg-surface border border-border rounded-2xl text-[16px] font-semibold text-textPrimary placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm transition-all"
                />
              </div>

              {/* Scrollable Results Pane */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[200px]">
                {filteredQuestions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-textSecondary">
                    <CloseIcon className="h-10 w-10 text-rose-300 mb-3" />
                    <p className="text-sm font-bold">No matching messages found</p>
                  </div>
                ) : (
                  filteredQuestions.map((q) => {
                    const isLiked = !!likedMessages[q.id];
                    return (
                      <div
                        key={q.id}
                        onClick={() => {
                          closeSearchModal();
                          handleShareClick(q);
                        }}
                        className="p-5 rounded-2xl border border-border bg-surface hover:border-primary/20 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col gap-3 group text-left"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold text-textPrimary uppercase">Message</span>
                            <span className="h-1 w-1 bg-[#6B7280] rounded-full" />
                            <span className="text-[10px] font-bold text-textSecondary">
                              {formatDistanceToNow(new Date(q.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            {isLiked && <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />}
                            {!q.is_read && <span className="h-2 w-2 bg-primary rounded-full animate-pulse" />}
                          </div>
                        </div>
                        <p className="text-[14px] leading-relaxed text-textPrimary font-semibold break-words">
                          {q.message}
                        </p>
                        <div className="text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                          Click to design & share
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Toast Alerts for clipboard copy */}
      <AnimatePresence>
        {copiedPlatform && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-4.5 rounded-[20px] shadow-2xl border border-slate-800 flex items-center gap-3 z-[200] max-w-sm w-full mx-4"
          >
            <div className="h-8 w-8 bg-[#10B981]/20 text-[#10B981] rounded-full flex items-center justify-center shrink-0">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold">Share Action Successful!</p>
              <p className="text-xs font-semibold text-slate-400">{copiedPlatform}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================================================== */}
      {/* HIDDEN EXPORTABLE CONTAINERS (Rendered off-screen at fixed scale for crisp, high-res downloads - QR codes removed) */}
      <div className="fixed top-0 left-[-9999px] pointer-events-none select-none z-[-100]">
        
        {/* Story Card (720 x 1280) */}
        <div 
          ref={exportStoryRef}
          className="w-[720px] h-[1280px] p-16 flex flex-col justify-between relative"
          style={{ 
            background: isCustomGradient 
              ? `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})` 
              : GRADIENTS[selectedGradient].style 
          }}
        >
          <div className="absolute inset-0 bg-black/[0.03] pointer-events-none" />
          
          {/* Header */}
          <div className="flex items-center gap-4 z-10">
            <div className="h-14 w-14 bg-surface/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-md">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-[16px] font-black text-white/70 uppercase tracking-widest leading-none mb-1.5">Anonymous Message</p>
              <p className="text-[18px] font-bold text-white">Sent via AQA</p>
            </div>
          </div>

          {/* Core Q&A bubbles */}
          {(() => {
            const expStoryMsgStyle = getExportStoryMessageStyle(
              activeShareQuestion?.isProfileShare 
                ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                : activeShareQuestion?.message || '',
              !activeShareQuestion?.isProfileShare && replyText.trim().length > 0
            );
            const expStoryReplyClass = getExportStoryReplyStyle(replyText, activeShareQuestion?.message?.length || 0);
            return (
              <div className="flex flex-col gap-8 items-center justify-center z-10 flex-1 w-full">
                <div className={cn("w-[600px] bg-surface rounded-[32px] shadow-[0_20px_60px_-10px_rgba(0,0,0,0.1)] border border-white/20 flex flex-col relative", expStoryMsgStyle.padding)}>
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[16px] font-black text-textPrimary block">Message</span>
                      <span className="text-[12px] font-bold text-textSecondary">Anonymous</span>
                    </div>
                  </div>

                  <p className={cn("font-bold leading-[1.6] text-textPrimary whitespace-pre-wrap break-words text-center py-1.5", expStoryMsgStyle.fontSize)}>
                    {activeShareQuestion?.isProfileShare 
                      ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                      : activeShareQuestion?.message}
                  </p>
                </div>

                {/* Render speech bubble if reply exists */}
                {!activeShareQuestion?.isProfileShare && replyText.trim() && (
                  <div className="w-[600px] flex justify-end">
                    <div className={cn("max-w-[530px] bg-primary shadow-[0_15px_40px_-8px_rgba(79,70,229,0.2)] text-white font-black leading-snug break-words", expStoryReplyClass)}>
                      {replyText}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Footer details (No QR) */}
          <div className="bg-surface/15 backdrop-blur-md border border-white/20 p-4 rounded-[24px] flex items-center justify-between z-10 w-full shadow-inner">
            <div className="flex items-center gap-5">
              <div className="relative">
                {profile?.avatar_url ? (
                  <img 
                    src={profile.avatar_url} 
                    crossOrigin="anonymous" 
                    className="h-16 w-16 rounded-full border-2 border-white object-cover shadow-md"
                    alt="Avatar"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full border-2 border-white bg-gradient-to-tr from-primary to-secondary text-white text-[25px] font-black flex items-center justify-center shadow-md">
                    {profile?.username?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              <div className="space-y-0.5 text-white">
                <p className="text-[22px] font-black text-white">{profile?.display_name || profile?.username}</p>
                <p className="text-[18px] font-bold opacity-85">aqa.app/ask/{profile?.username}</p>
              </div>
            </div>
            
            <div className="flex flex-col text-right text-white">
              <p className="text-[16px] font-black leading-tight uppercase tracking-wider">AQA</p>
              <p className="text-[12px] font-bold opacity-70 mt-0.5">Ask anonymous questions</p>
            </div>
          </div>
        </div>

        {/* Post Card (720 x 720) */}
        <div 
          ref={exportPostRef}
          className="w-[720px] h-[720px] p-16 flex flex-col justify-between relative"
          style={{ 
            background: isCustomGradient 
              ? `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})` 
              : GRADIENTS[selectedGradient].style 
          }}
        >
          <div className="absolute inset-0 bg-black/[0.03] pointer-events-none" />
          
          {/* Header */}
          <div className="flex items-center justify-between z-10 w-full">
            <div className="flex items-center gap-4 bg-surface/15 backdrop-blur-md border border-white/20 px-5 py-3 rounded-full shadow-sm">
              {profile?.avatar_url ? (
                <img 
                  src={profile.avatar_url} 
                  crossOrigin="anonymous" 
                  className="h-14 w-14 rounded-full border-2 border-white object-cover shadow-md"
                  alt="avatar"
                />
              ) : (
                <div className="h-14 w-14 rounded-full border-2 border-white bg-gradient-to-tr from-primary to-secondary text-white text-[20px] font-black flex items-center justify-center shadow-md">
                  {profile?.username?.[0]?.toUpperCase()}
                </div>
              )}
              <div className="text-left text-white">
                <p className="text-[18px] font-black leading-none mb-0.5">{profile?.display_name || profile?.username}</p>
              </div>
            </div>

            <div className="bg-surface/15 backdrop-blur-md border border-white/25 px-5 py-3 rounded-full flex items-center gap-2.5 shadow-sm text-white">
              <Sparkles className="h-6 w-6" />
              <span className="text-[16px] font-black uppercase tracking-wider">AQA</span>
            </div>
          </div>

          {/* Core Q&A bubbles */}
          {(() => {
            const expPostMsgStyle = getExportPostMessageStyle(
              activeShareQuestion?.isProfileShare 
                ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                : activeShareQuestion?.message || '',
              !activeShareQuestion?.isProfileShare && replyText.trim().length > 0
            );
            const expPostReplyClass = getExportPostReplyStyle(replyText, activeShareQuestion?.message?.length || 0);
            return (
              <div className="flex flex-col gap-8 items-center justify-center z-10 flex-1 my-4 w-full">
                <div className={cn("w-[94%] bg-surface rounded-[32px] shadow-lg border border-white/10 flex flex-col relative", expPostMsgStyle.padding)}>
                  <p className={cn("font-black leading-snug text-textPrimary text-center py-0.5 break-words", expPostMsgStyle.fontSize)}>
                    {activeShareQuestion?.isProfileShare 
                      ? "💬 Ask me anything anonymously! Send your thoughts without leaving a name."
                      : activeShareQuestion?.message}
                  </p>
                </div>

                {/* Render speech bubble if reply exists */}
                {!activeShareQuestion?.isProfileShare && replyText.trim() && (
                  <div className="w-[94%] flex justify-end animate-in slide-in-from-bottom-1 duration-300">
                    <div className={cn("max-w-[88%] bg-primary rounded-[24px] rounded-tr-[6px] shadow-md text-white font-black leading-snug break-words border border-white/10", expPostReplyClass)}>
                      {replyText}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Footer (No QR) */}
          <div className="border-t border-white/15 pt-5 flex items-center justify-between z-10 w-full text-white text-[16px] font-bold">
            <span>aqa.app/ask/{profile?.username}</span>
            <span className="opacity-90">Send anonymous questions</span>
          </div>
        </div>

      </div>
      {/* ==================================================== */}

    </div>
  );
}
