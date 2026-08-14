'use client';

import React, { useState, useEffect, useRef } from 'react';
import { api } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  ShieldCheck,
  Send,
  Lock,
  AlertTriangle,
  Clock,
  CheckCheck,
  User,
  Shield,
} from 'lucide-react';

interface MessageItem {
  id: string;
  senderUserId: string;
  senderRole?: string;
  body: string;
  isMasked?: boolean;
  createdAt: string;
  sender?: {
    id: string;
    fullName: string;
    globalRole: string;
  };
}

interface IntermediaryChatProps {
  conversationId: string;
  contextTitle?: string;
  channelType?: string; // BUYER_PLATFORM or SELLER_PLATFORM
  referenceCode?: string;
}

export function IntermediaryChat({
  conversationId,
  contextTitle,
  channelType = 'BUYER_PLATFORM',
  referenceCode,
}: IntermediaryChatProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [moderationNotice, setModerationNotice] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = React.useCallback(async () => {
    try {
      const res = await api.conversations.getMessages(conversationId);
      if (res.success && res.data?.messages) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      console.error('Failed to load messages', err);
    } finally {
      setIsLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 6000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isSending) return;

    setIsSending(true);
    setModerationNotice(null);

    try {
      const res = await api.conversations.sendMessage(conversationId, {
        body: text.trim(),
      });

      if (res.success) {
        setText('');
        await fetchMessages();
        if (res.data?.message?.isMasked) {
          setModerationNotice(
            'Notice: Direct private contact details (phone, email, URLs) were automatically masked in accordance with platform trust & safety guidelines.'
          );
        }
      }
    } catch (err: any) {
      setModerationNotice(err.message || 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      {/* Intermediary Trust Header */}
      <div className="border-b border-slate-200 bg-slate-900 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-slate-950">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                {contextTitle || 'Platform Managed Communication'}
                {referenceCode && (
                  <Badge variant="neutral" size="sm" className="bg-slate-800 text-slate-300 border-slate-700">
                    Ref: {referenceCode}
                  </Badge>
                )}
              </h3>
              <p className="text-[11px] text-emerald-400 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Intermediary Protected Channel • Verified Platform Staff
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Security Guidance Banner */}
      <div className="bg-emerald-50/90 border-b border-emerald-100 px-4 py-2 text-[11px] text-emerald-900 flex items-center gap-2">
        <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>
          <strong>Zero Direct Risk:</strong> You are communicating directly with platform specialists who verify all offers, documents, and transaction steps.
        </span>
      </div>

      {/* Moderation Alert Banner (if triggered) */}
      {moderationNotice && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{moderationNotice}</span>
          </div>
          <button
            onClick={() => setModerationNotice(null)}
            className="text-amber-700 font-bold hover:text-amber-950 text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {isLoading ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Loading secure conversation...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 text-slate-400">
            <div className="p-3 rounded-full bg-white border border-slate-200 mb-2 shadow-xs">
              <ShieldCheck className="w-6 h-6 text-emerald-600" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No messages yet</p>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              Start the dialogue with our platform specialists regarding this vehicle or transaction.
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.senderUserId === user?.id;
            const isPlatformStaff = ['SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATIONS_STAFF', 'SUPPORT_STAFF'].includes(
              m.sender?.globalRole || ''
            );

            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                {/* Sender Tag */}
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mb-1 px-1">
                  {isPlatformStaff ? (
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> AutoTrust Staff
                    </span>
                  ) : (
                    <span className="font-semibold text-slate-700">
                      {isMe ? 'You' : m.sender?.fullName || 'User'}
                    </span>
                  )}
                  <span>•</span>
                  <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                    isMe
                      ? 'bg-slate-900 text-white rounded-tr-xs'
                      : isPlatformStaff
                      ? 'bg-white border-2 border-emerald-500 text-slate-900 rounded-tl-xs shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-900 rounded-tl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                </div>

                {m.isMasked && (
                  <span className="text-[10px] text-amber-600 font-medium mt-0.5 px-1">
                    🛡️ Contact details masked by security filter
                  </span>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Composer */}
      <form onSubmit={handleSendMessage} className="border-t border-slate-200 bg-white p-3 flex gap-2">
        <Input
          placeholder="Type your message to platform team..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isSending}
          className="flex-1"
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSending}
          disabled={!text.trim()}
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
