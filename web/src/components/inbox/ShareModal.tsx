import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Sparkles, X, Download, Loader2, CheckCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import html2canvas from 'html2canvas';
import { cn } from '@/lib/utils';
import { getSharePlatforms } from './SocialIcons';
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut';

// Gradient presets
export const GRADIENTS = [
  { name: 'Sunset Glow', style: 'linear-gradient(135deg, #ec4899, #f43f5e, #f59e0b)', text: 'text-white' },
  { name: 'Midnight Neon', style: 'linear-gradient(135deg, #312e81, #581c87, #9d174d)', text: 'text-white' },
  { name: 'Cyberpunk', style: 'linear-gradient(135deg, #7c3aed, #d946ef, #06b6d4)', text: 'text-white' },
  { name: 'Mint Breeze', style: 'linear-gradient(135deg, #34d399, #14b8a6, #0891b2)', text: 'text-white' },
  { name: 'Minimal Ink', style: 'linear-gradient(135deg, #0f172a, #1e293b, #000000)', text: 'text-white' },
  { name: 'Sweet Candy', style: 'linear-gradient(135deg, #fbcfe8, #e9d5ff, #c7d2fe)', text: 'text-textPrimary' },
  { name: 'Glass Ice', style: 'linear-gradient(135deg, #ffffff, #f8fafc, #f1f5f9)', text: 'text-textPrimary', border: 'border border-border' }
];

// Helper functions for dynamic text sizing
const getStoryMessageStyle = (messageText: string, hasReply: boolean) => {
  const len = messageText.length;
  let fontSize = 'text-[14px]';
  let padding = 'p-4.5';
  if (len > 450) { fontSize = hasReply ? 'text-[7px]' : 'text-[8px]'; padding = 'p-1.5'; }
  else if (len > 350) { fontSize = hasReply ? 'text-[8px]' : 'text-[9px]'; padding = 'p-2'; }
  else if (len > 220) { fontSize = hasReply ? 'text-[9px]' : 'text-[10px]'; padding = 'p-2.5'; }
  else if (len > 120) { fontSize = hasReply ? 'text-[10.5px]' : 'text-[12px]'; padding = 'p-3'; }
  else if (len > 60) { fontSize = hasReply ? 'text-[13px]' : 'text-[14px]'; padding = 'p-3.5'; }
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

const getPostMessageStyle = (messageText: string, hasReply: boolean) => {
  const len = messageText.length;
  let fontSize = 'text-[14px]';
  let padding = 'p-3';
  if (len > 450) { fontSize = hasReply ? 'text-[7px]' : 'text-[8.5px]'; padding = 'p-1.5'; }
  else if (len > 350) { fontSize = hasReply ? 'text-[8px]' : 'text-[10px]'; padding = 'p-2'; }
  else if (len > 220) { fontSize = hasReply ? 'text-[9.5px]' : 'text-[11.5px]'; padding = 'p-2.5'; }
  else if (len > 120) { fontSize = hasReply ? 'text-[11.5px]' : 'text-[13.5px]'; padding = 'p-3'; }
  else if (len > 60) { fontSize = hasReply ? 'text-[14.5px]' : 'text-[16.5px]'; padding = 'p-3.5'; }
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

export default function ShareModal({
  isOpen,
  onClose,
  activeShareQuestion,
  profile,
  appUrl,
  replyText,
  setReplyText,
  shareFormat,
  setShareFormat,
  selectedGradient,
  setSelectedGradient,
  gradientStart,
  setGradientStart,
  gradientEnd,
  setGradientEnd,
  isCustomGradient,
  setIsCustomGradient,
  isGeneratingImage,
  shareAsImage,
  copiedPlatform
}: any) {
  useKeyboardShortcut(
    { key: 'Escape', preventDefault: true },
    () => { if (isOpen) onClose(); }
  );

  if (!isOpen || !activeShareQuestion) return null;
  const sharePlatforms = getSharePlatforms();

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-y-auto bg-[#111827]/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={(e, info) => {
          if (info.offset.y > 100 && isOpen) {
            onClose();
          }
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-surface rounded-[32px] shadow-2xl border border-border w-full max-w-[900px] overflow-hidden my-auto flex flex-col md:flex-row max-h-[90vh] md:max-h-[85vh] h-auto"
      >
        <button 
          className="absolute top-5 right-5 h-9 w-9 rounded-full bg-surface-secondary hover:bg-slate-100 hidden md:flex items-center justify-center transition-colors z-20 shadow-sm border border-border"
          onClick={onClose}
          aria-label="Close modal"
        >
          <span className="text-textSecondary">X</span>
        </button>

        <div className="md:w-[45%] bg-[#F8FAFC] flex flex-col items-center justify-center p-6 md:p-8 border-b md:border-b-0 md:border-r border-border shrink-0 min-h-[380px] md:min-h-0 relative select-none">
          <button 
            className="absolute top-5 right-5 h-9 w-9 rounded-full bg-surface hover:bg-slate-100 md:hidden flex items-center justify-center transition-colors z-20 shadow-sm border border-border"
            onClick={onClose}
            aria-label="Close modal"
          >
            <span className="text-textSecondary">X</span>
          </button>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#94A3B8] mb-4">Live Card Preview</span>
          
          {shareFormat === 'story' ? (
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
                  <div className="flex justify-center z-10">
                    <div className="bg-surface/15 backdrop-blur-md border border-white/25 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <ShieldCheck className="h-3.5 w-3.5 text-white" />
                      <span className="text-[8px] font-black text-white uppercase tracking-widest">Anonymous Message</span>
                    </div>
                  </div>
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
                  <div className="flex items-center justify-between z-10 w-full text-white/80 text-[9.5px] font-bold border-t border-white/15 pt-2">
                    <span>aqa.app/ask/{profile?.username}</span>
                    <span className="opacity-90">Send anonymous questions</span>
                  </div>
                </div>
              );
            })()
          )}
        </div>

        <div className="md:w-[55%] flex flex-col justify-between overflow-y-auto p-6 md:p-8 space-y-6 max-h-none md:max-h-[85vh]">
          <div className="pr-0 md:pr-10">
            <h3 className="text-2xl font-black text-textPrimary tracking-tight">
              {activeShareQuestion.isProfileShare ? 'Share Ask Link' : 'Share Message'}
            </h3>
            <p className="text-sm font-semibold text-textSecondary mt-1">Design a premium card to post on socials</p>
          </div>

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
            </div>
          )}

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
              <div className="flex gap-2.5 flex-wrap max-h-[90px] overflow-y-auto pr-1">
                {GRADIENTS.map((gradient, idx) => (
                  <button
                    key={gradient.name}
                    onClick={() => { setSelectedGradient(idx); setIsCustomGradient(false); }}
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
              <div className="flex items-center gap-6 p-4 bg-surface-secondary border border-border rounded-2xl transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[9px] font-black uppercase text-[#94A3B8]">Start</span>
                    <div className="relative w-11 h-11 rounded-full border-2 border-white shadow-md cursor-pointer overflow-hidden group">
                      <input type="color" value={gradientStart} onChange={(e) => { setGradientStart(e.target.value); setIsCustomGradient(true); }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      <div className="w-full h-full rounded-full transition-transform duration-200 group-hover:scale-110" style={{ backgroundColor: gradientStart }} />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[9px] font-black uppercase text-[#94A3B8]">End</span>
                    <div className="relative w-11 h-11 rounded-full border-2 border-white shadow-md cursor-pointer overflow-hidden group">
                      <input type="color" value={gradientEnd} onChange={(e) => { setGradientEnd(e.target.value); setIsCustomGradient(true); }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                      <div className="w-full h-full rounded-full transition-transform duration-200 group-hover:scale-110" style={{ backgroundColor: gradientEnd }} />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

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
            {copiedPlatform && (
              <div className="p-4 bg-emerald-50/50 border border-emerald-100/80 rounded-2xl flex items-start gap-3 shadow-sm mt-3">
                <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-xs font-extrabold text-emerald-950">Image Copied to Clipboard!</p>
                  <p className="text-[10px] font-semibold text-emerald-800 leading-relaxed mt-0.5">
                    Paste (<kbd className="bg-emerald-100 px-1 py-0.5 rounded text-[9px] font-mono">Ctrl+V</kbd> or long-press) directly in the opened social tab to attach and share your card image!
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-border flex flex-col gap-2.5">
            <motion.button 
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => shareAsImage('Device Download')}
              disabled={isGeneratingImage}
              className="w-full h-14 rounded-2xl text-sm font-bold bg-[#111827] hover:bg-black text-white transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-black/10 hover:shadow-xl hover:shadow-black/15 disabled:opacity-50 disabled:pointer-events-none"
            >
              {isGeneratingImage ? (
                <><Loader2 className="h-4.5 w-4.5 animate-spin" /> Generating High-Res Image...</>
              ) : (
                <><Download className="h-4.5 w-4.5" /> Download Image</>
              )}
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.01, backgroundColor: '#F1F5F9' }}
              whileTap={{ scale: 0.99 }}
              onClick={onClose} 
              className="w-full h-11 rounded-2xl text-xs font-semibold text-textSecondary hover:text-textPrimary hover:bg-surface-secondary transition-colors flex items-center justify-center"
            >
              Cancel
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
