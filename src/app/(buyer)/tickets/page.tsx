'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageSquare, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { orderService, supportService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  EmptyState,
  NeuBadge,
  NeuButton,
  NeuCard,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuSkeleton,
  NeuTextarea,
} from '@/components/ui';
import type { SupportTicket } from '@/types';

export default function BuyerSupportTicketsPage() {
  const hydrated = useQuickMartStore((s) => s.hydrated);
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('');
  const [replyText, setReplyText] = useState('');
  const [form, setForm] = useState({
    orderId: '',
    subject: '',
    category: 'DELIVERY_DELAY' as SupportTicket['category'],
    priority: 'MEDIUM' as SupportTicket['priority'],
    initialMessage: '',
  });

  void revision;

  if (!hydrated) {
    return <NeuSkeleton className="h-80 w-full rounded-[24px]" />;
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto py-12">
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="Sign in to view your support tickets"
          description="Track support agent replies or raise an issue for any order."
          action={
            <Link href="/login">
              <NeuButton variant="primary">Customer Login</NeuButton>
            </Link>
          }
        />
      </div>
    );
  }

  const tickets = supportService.getByCustomer(session.userId);
  const orders = orderService.getByCustomer(session.userId);
  const activeTicket = tickets.find((t) => t.id === selectedId) ?? tickets[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = supportService.createTicket({
      customerId: session.userId,
      customerName: session.name,
      orderId: form.orderId || undefined,
      subject: form.subject,
      category: form.category,
      priority: form.priority,
      initialMessage: form.initialMessage,
      senderRole: 'BUYER',
      senderId: session.userId,
      senderName: session.name,
    });
    setCreateOpen(false);
    setSelectedId(created.id);
    setForm({ orderId: '', subject: '', category: 'DELIVERY_DELAY', priority: 'MEDIUM', initialMessage: '' });
    refresh();
    toast.success(`Support ticket ${created.ticketNumber} created!`);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    supportService.addMessage(activeTicket.id, {
      senderId: session.userId,
      senderName: session.name,
      senderRole: 'BUYER',
      message: replyText.trim(),
      isInternalNote: false,
    });
    setReplyText('');
    refresh();
    toast.success('Reply sent to Customer Support');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--qm-text)]">My Support Tickets</h1>
          <p className="text-sm text-[var(--qm-text-muted)]">
            View agent responses and chat with QuickMart Support.
          </p>
        </div>
        <NeuButton variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Raise Support Ticket
        </NeuButton>
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="No support tickets yet"
          description="Need help with an order, refund, or delivery? Raise a ticket anytime."
          action={
            <NeuButton variant="primary" onClick={() => setCreateOpen(true)}>
              Create First Ticket
            </NeuButton>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2.5">
            {tickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left p-4 rounded-[16px] cursor-pointer transition-all ${
                  activeTicket?.id === t.id
                    ? 'neu-inset-sm border border-[var(--qm-primary)]'
                    : 'neu-raised-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--qm-primary)]">
                    {t.ticketNumber}
                  </span>
                  <NeuBadge tone={t.status === 'RESOLVED' ? 'success' : 'warning'}>
                    {t.status}
                  </NeuBadge>
                </div>
                <p className="text-sm font-bold text-[var(--qm-text)] mt-1 truncate">{t.subject}</p>
                {t.orderNumber && (
                  <p className="text-[11px] font-mono text-[var(--qm-text-muted)] mt-0.5">
                    Order: {t.orderNumber}
                  </p>
                )}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8">
            {activeTicket && (
              <NeuCard variant="raised" padding="md" className="flex flex-col h-[480px]">
                <div className="pb-3 mb-3 border-b border-[var(--qm-border-subtle)] flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold">{activeTicket.subject}</h2>
                    <p className="text-xs text-[var(--qm-text-muted)]">
                      {activeTicket.ticketNumber} · Assigned to {activeTicket.assignedToName ?? 'Support Desk'}
                    </p>
                  </div>
                  <NeuBadge tone="info">{activeTicket.priority}</NeuBadge>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {activeTicket.messages
                    .filter((m) => !m.isInternalNote)
                    .map((m) => {
                      const isMe = m.senderRole === 'BUYER';
                      return (
                        <div
                          key={m.id}
                          className={`max-w-[82%] rounded-[16px] p-3 text-xs ${
                            isMe
                              ? 'ml-auto neu-btn-primary'
                              : 'mr-auto neu-inset-sm text-[var(--qm-text)]'
                          }`}
                        >
                          <p className="font-bold mb-1">
                            {m.senderName} ({m.senderRole === 'BUYER' ? 'You' : 'Support'})
                          </p>
                          <p>{m.message}</p>
                          <p className="text-[10px] opacity-75 mt-1">
                            {formatDateTime(m.createdAt)}
                          </p>
                        </div>
                      );
                    })}
                </div>

                <form
                  onSubmit={handleReply}
                  className="pt-3 mt-3 border-t border-[var(--qm-border-subtle)] flex gap-2.5"
                >
                  <NeuInput
                    placeholder="Write a message to support..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <NeuButton type="submit" variant="primary" className="h-11 shrink-0">
                    <Send className="h-4 w-4" /> Send
                  </NeuButton>
                </form>
              </NeuCard>
            )}
          </div>
        </div>
      )}

      <NeuModal open={createOpen} onClose={() => setCreateOpen(false)} title="Raise Support Ticket">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <NeuSelect
            label="Related Order (Optional)"
            value={form.orderId}
            onChange={(e) => setForm({ ...form, orderId: e.target.value })}
          >
            <option value="">General Inquiry</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} (₹{o.totalAmount})
              </option>
            ))}
          </NeuSelect>
          <NeuInput
            label="Subject"
            placeholder="Missing item or delivery query"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
          />
          <NeuSelect
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as SupportTicket['category'] })}
          >
            <option value="DELIVERY_DELAY">Delivery Delay</option>
            <option value="MISSING_ITEM">Missing Item</option>
            <option value="REFUND">Refund</option>
            <option value="QUALITY">Quality Issue</option>
            <option value="PAYMENT">Payment</option>
            <option value="OTHER">Other</option>
          </NeuSelect>
          <NeuTextarea
            label="Message"
            placeholder="Describe how we can help..."
            value={form.initialMessage}
            onChange={(e) => setForm({ ...form, initialMessage: e.target.value })}
            required
          />
          <NeuButton type="submit" variant="primary" className="w-full">
            Submit Ticket
          </NeuButton>
        </form>
      </NeuModal>
    </div>
  );
}
