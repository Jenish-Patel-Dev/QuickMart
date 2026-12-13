'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { supportService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuInput } from '@/components/ui';

export default function SupportChatDemoPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const tickets = supportService.getAll();
  const [selectedId, setSelectedId] = useState(tickets[0]?.id ?? '');
  const [msg, setMsg] = useState('');

  void revision;

  const active = tickets.find((t) => t.id === selectedId) ?? tickets[0];

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !msg.trim()) return;
    supportService.addMessage(active.id, {
      senderId: session?.userId ?? 'usr_support_1',
      senderName: session?.name ?? 'Divya Iyer',
      senderRole: 'SUPPORT',
      message: msg.trim(),
      isInternalNote: false,
    });
    setMsg('');
    refresh();
    toast.success('Demo chat reply sent & buyer notified!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Live Chat Console (Demo)</h2>
        <p className="text-sm text-[var(--qm-text-muted)]">
          Simulated customer conversation console synced to ticket threads.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left p-3.5 rounded-[16px] cursor-pointer transition-all ${
                active?.id === t.id ? 'neu-inset-sm border border-[var(--qm-primary)]' : 'neu-raised-sm'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--qm-primary)]">
                  {t.ticketNumber}
                </span>
                <NeuBadge tone={t.status === 'RESOLVED' ? 'success' : 'warning'}>{t.status}</NeuBadge>
              </div>
              <p className="text-sm font-bold text-[var(--qm-text)] mt-1 truncate">{t.customerName}</p>
              <p className="text-xs text-[var(--qm-text-muted)] truncate">{t.subject}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {active ? (
            <NeuCard variant="raised" padding="md" className="flex flex-col h-[480px]">
              <div className="pb-3 mb-3 border-b border-[var(--qm-border-subtle)] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold">{active.customerName}</h3>
                  <p className="text-xs text-[var(--qm-text-muted)]">{active.subject}</p>
                </div>
                <NeuBadge tone="info">{active.ticketNumber}</NeuBadge>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {active.messages
                  .filter((m) => !m.isInternalNote)
                  .map((m) => {
                    const isSupport = m.senderRole === 'SUPPORT';
                    return (
                      <div
                        key={m.id}
                        className={`max-w-[80%] rounded-[16px] p-3 text-xs ${
                          isSupport
                            ? 'ml-auto neu-btn-primary'
                            : 'mr-auto neu-inset-sm text-[var(--qm-text)]'
                        }`}
                      >
                        <p className="font-bold mb-1">{m.senderName}</p>
                        <p>{m.message}</p>
                        <p className="text-[10px] opacity-75 mt-1">{formatDateTime(m.createdAt)}</p>
                      </div>
                    );
                  })}
              </div>

              <form onSubmit={sendChat} className="pt-3 mt-3 border-t border-[var(--qm-border-subtle)] flex gap-2.5">
                <NeuInput
                  placeholder="Type a simulated reply..."
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                />
                <NeuButton type="submit" variant="primary" className="h-11 shrink-0">
                  <Send className="h-4 w-4" /> Send
                </NeuButton>
              </form>
            </NeuCard>
          ) : (
            <NeuCard variant="inset" padding="lg">
              <p className="text-sm text-[var(--qm-text-muted)]">Select a ticket to open chat.</p>
            </NeuCard>
          )}
        </div>
      </div>
    </div>
  );
}
