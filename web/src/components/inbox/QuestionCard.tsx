import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, Share2, Trash2, Archive, ArchiveRestore, Clock, MessageCircle, 
  Send, Edit2, X, AlertCircle 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

interface QuestionCardProps {
  question: any;
  isLiked: boolean;
  isSelected?: boolean;
  onSelect?: (id: string, checked: boolean) => void;
  onReadToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleLike: (id: string) => void;
  onShare: (question: any) => void;
  onArchive: (id: string) => void;
  onRestore: (id: string) => void;
  onReplyChange: (questionId: string, replyText: string) => Promise<void>;
  onReplyDelete: (questionId: string, replyId: string) => Promise<void>;
  formatTimestamp: (dateString: string) => string;
  isSelectionMode?: boolean;
}

export default function QuestionCard({
  question,
  isLiked,
  isSelected = false,
  onSelect,
  onReadToggle,
  onDelete,
  onToggleLike,
  onShare,
  onArchive,
  onRestore,
  onReplyChange,
  onReplyDelete,
  formatTimestamp,
  isSelectionMode = false
}: QuestionCardProps) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [isEditingReply, setIsEditingReply] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine if we have an existing reply (assuming question.replies is an array)
  const existingReply = question.replies && question.replies.length > 0 ? question.replies[0] : null;

  const handleReplySubmit = async () => {
    if (!replyDraft.trim()) return;
    setIsSubmitting(true);
    try {
      await onReplyChange(question.id, replyDraft);
      setIsReplying(false);
      setIsEditingReply(false);
      setReplyDraft('');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = () => {
    setReplyDraft(existingReply.reply);
    setIsEditingReply(true);
  };

  const cancelEditing = () => {
    setReplyDraft('');
    setIsEditingReply(false);
    setIsReplying(false);
  };

  const handleDeleteReply = async () => {
    if (!existingReply) return;
    if (confirm('Are you sure you want to delete this reply?')) {
      await onReplyDelete(question.id, existingReply.id);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      className={cn(
        "group relative overflow-hidden transition-all duration-300",
        "aqa-card glass-panel rounded-3xl p-5 md:p-6",
        question.is_read ? "opacity-75 hover:opacity-100" : "ring-1 ring-primary/20",
        isSelected && "ring-2 ring-primary bg-primary/5"
      )}
    >
      <div className="flex items-start gap-4">
        {isSelectionMode && onSelect && (
          <div className="pt-1" onClick={(e) => e.stopPropagation()}>
            <Checkbox 
              checked={isSelected}
              onCheckedChange={(checked) => onSelect(question.id, checked as boolean)}
              className="h-5 w-5 rounded border-slate-300 data-[state=checked]:bg-primary"
            />
          </div>
        )}
        
        <div className="flex-1 min-w-0" onClick={() => !question.is_read && onReadToggle(question.id)}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                question.is_read ? "bg-slate-100 text-textSecondary" : "bg-primary/10 text-primary"
              )}>
                {question.is_read ? 'Read' : 'New'}
              </span>
              {question.is_archived && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-100 text-orange-600">
                  <Archive className="h-3 w-3" /> Archived
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {formatTimestamp(question.created_at)}
            </div>
          </div>

          <p className={cn(
            "text-base md:text-lg leading-relaxed break-words",
            question.is_read ? "text-textSecondary font-medium" : "text-textPrimary font-bold"
          )}>
            {question.message}
          </p>

          {/* Existing Reply Display */}
          {existingReply && !isEditingReply && (
            <div className="mt-4 bg-surface-secondary border border-border rounded-2xl p-4 relative group/reply">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-black uppercase tracking-wider text-textSecondary">Your Reply</span>
                <div className="flex gap-1 opacity-0 group-hover/reply:opacity-100 transition-opacity">
                  <button aria-label="Edit reply" onClick={startEditing} className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button aria-label="Delete reply" onClick={handleDeleteReply} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700 font-medium whitespace-pre-wrap">{existingReply.reply}</p>
            </div>
          )}

          {/* Reply Input Area */}
          <AnimatePresence>
            {(isReplying || isEditingReply) && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 overflow-hidden"
              >
                <div className="relative">
                  <textarea
                    autoFocus
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        if (replyDraft.trim() && !isSubmitting) {
                          handleReplySubmit();
                        }
                      }
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelEditing();
                      }
                    }}
                    placeholder="Write your reply... (Cmd/Ctrl + Enter to send)"
                    className="w-full bg-surface-secondary border border-border rounded-2xl p-4 pr-24 text-sm font-medium text-textPrimary placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all"
                    rows={3}
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <button
                      aria-label="Cancel editing"
                      onClick={cancelEditing}
                      className="p-2 text-slate-400 hover:text-textSecondary hover:bg-slate-200 rounded-xl transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleReplySubmit}
                      disabled={!replyDraft.trim() || isSubmitting}
                      className="px-4 py-2 bg-primary text-white font-bold text-sm rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSubmitting ? '...' : (isEditingReply ? 'Save' : 'Send')}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 mt-5 pt-4 border-t border-border">
            <button
              onClick={(e) => { e.stopPropagation(); onToggleLike(question.id); }}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                isLiked 
                  ? "bg-pink-50 text-pink-600 hover:bg-pink-100" 
                  : "bg-surface-secondary text-textSecondary hover:bg-slate-100 hover:text-slate-700"
              )}
            >
              <Heart className={cn("h-4 w-4 transition-transform", isLiked && "fill-current scale-110")} />
              <span>{isLiked ? 'Loved' : 'Love'}</span>
            </button>

            <button
              onClick={(e) => { e.stopPropagation(); onShare(question); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-secondary text-textSecondary hover:bg-primary/10 hover:text-primary transition-all ml-auto"
            >
              <Share2 className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </button>

            {!existingReply && !isReplying && (
              <button
                onClick={(e) => { e.stopPropagation(); setIsReplying(true); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-secondary text-textSecondary hover:bg-primary/10 hover:text-primary transition-all"
              >
                <MessageCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Reply</span>
              </button>
            )}

            {question.is_archived ? (
              <button
                onClick={(e) => { e.stopPropagation(); onRestore(question.id); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-secondary text-textSecondary hover:bg-emerald-50 hover:text-emerald-600 transition-all"
                title="Restore from Archive"
              >
                <ArchiveRestore className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={(e) => { e.stopPropagation(); onArchive(question.id); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-secondary text-textSecondary hover:bg-orange-50 hover:text-orange-600 transition-all"
                title="Archive"
              >
                <Archive className="h-4 w-4" />
              </button>
            )}

            <button
              onClick={(e) => { e.stopPropagation(); onDelete(question.id); }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-secondary text-textSecondary hover:bg-red-50 hover:text-red-600 transition-all group/btn"
              title="Delete permanently"
            >
              <Trash2 className="h-4 w-4 group-hover/btn:hidden" />
              <AlertCircle className="h-4 w-4 hidden group-hover/btn:block text-red-600" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
