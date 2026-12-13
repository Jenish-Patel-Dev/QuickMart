'use client';

import { useState } from 'react';
import { MessageSquare, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { usersStorage } from '@/lib/storage';
import { orderService, supportService } from '@/services';
import { formatDateTime } from '@/lib/utils/format';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import {
  NeuBadge,
  NeuButton,
  NeuInput,
  NeuModal,
  NeuSelect,
  NeuTable,
  NeuTextarea,
} from '@/components/ui';
import type { SupportTicket, TicketPriority, TicketStatus } from '@/types';

export default function SupportTicketsPage() {
  const session = useQuickMartStore((s) => s.session);
  const revision = useQuickMartStore((s) => s.revision);
  const refresh = useQuickMartStore((s) => s.refresh);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  const buyers = usersStorage.getAll().filter((u) => u.role === 'BUYER');
  const orders = orderService.getAll();

  const [newForm, setNewForm] = useState({
    customerId: buyers[0]?.id ?? 'usr_buyer_1',
    orderId: orders[0]?.id ?? '',
    subject: '',
    category: 'DELIVERY_DELAY' as SupportTicket['category'],
    priority: 'MEDIUM' as TicketPriority,
    initialMessage: '',
  });

  void revision;

  const tickets = supportService
    .getAll()
    .filter((t) => statusFilter === 'ALL' || t.status === statusFilter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = buyers.find((b) => b.id === newForm.customerId);
    const created = supportService.createTicket({
      customerId: newForm.customerId,
      customerName: cust?.name ?? 'Customer',
      orderId: newForm.orderId || undefined,
      subject: newForm.subject,
      category: newForm.category,
      priority: newForm.priority,
      initialMessage: newForm.initialMessage,
      senderRole: 'SUPPORT',
      senderId: session?.userId ?? 'usr_support_1',
      senderName: session?.name ?? 'Support Agent',
    });
    setCreateOpen(false);
    setNewForm({ ...newForm, subject: '', initialMessage: '' });
    refresh();
    toast.success(`Created ticket ${created.ticketNumber}`);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    const updated = supportService.addMessage(activeTicket.id, {
      senderId: session?.userId ?? 'usr_support_1',
      senderName: session?.name ?? 'Support Agent',
      senderRole: 'SUPPORT',
      message: replyText,
      isInternalNote: isInternal,
    });
    setReplyText('');
    if (updated) setActiveTicket(updated);
    refresh();
    toast.success(isInternal ? 'Internal note saved' : 'Reply sent to customer');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--qm-text)]">Ticket Management</h2>
          <p className="text-sm text-[var(--qm-text-muted)]">
            Manage priorities, escalations, customer replies &amp; internal notes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-44">
            <NeuSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All Tickets</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="ESCALATED">Escalated</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </NeuSelect>
          </div>
          <NeuButton variant="primary" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Ticket
          </NeuButton>
        </div>
      </div>

      <NeuTable
        data={tickets}
        keyExtractor={(t) => t.id}
        columns={[
          {
            key: 'num',
            header: 'Ticket #',
            render: (t) => <span className="font-mono font-bold text-[var(--qm-primary)]">{t.ticketNumber}</span>,
          },
          {
            key: 'subj',
            header: 'Subject',
            render: (t) => (
              <div>
                <p className="font-bold text-sm">{t.subject}</p>
                <p className="text-xs text-[var(--qm-text-muted)]">
                  {t.customerName} {t.orderNumber ? `· ${t.orderNumber}` : ''}
                </p>
              </div>
            ),
          },
          {
            key: 'prio',
            header: 'Priority',
            render: (t) => (
              <NeuBadge tone={t.priority === 'URGENT' || t.priority === 'HIGH' ? 'danger' : 'info'}>
                {t.priority}
              </NeuBadge>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (t) => (
              <NeuBadge tone={t.status === 'RESOLVED' ? 'success' : t.status === 'ESCALATED' ? 'danger' : 'warning'}>
                {t.status}
              </NeuBadge>
            ),
          },
          {
            key: 'action',
            header: 'Open',
            render: (t) => (
              <NeuButton size="sm" variant="secondary" onClick={() => setActiveTicket(t)}>
                <MessageSquare className="h-3.5 w-3.5" /> Thread ({t.messages.length})
              </NeuButton>
            ),
          },
        ]}
      />

      <NeuModal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Support Ticket">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <NeuSelect label="Customer" value={newForm.customerId} onChange={(e) => setNewForm({ ...newForm, customerId: e.target.value })}>
            {buyers.map((b) => (
              <option key={b.id} value={b.id}>{b.name} ({b.email})</option>
            ))}
          </NeuSelect>
          <NeuSelect label="Related Order (Optional)" value={newForm.orderId} onChange={(e) => setNewForm({ ...newForm, orderId: e.target.value })}>
            <option value="">None</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>{o.orderNumber} — {o.customerName}</option>
            ))}
          </NeuSelect>
          <NeuInput label="Subject" value={newForm.subject} onChange={(e) => setNewForm({ ...newForm, subject: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <NeuSelect label="Category" value={newForm.category} onChange={(e) => setNewForm({ ...newForm, category: e.target.value as SupportTicket['category'] })}>
              <option value="DELIVERY_DELAY">Delivery Delay</option>
              <option value="MISSING_ITEM">Missing Item</option>
              <option value="REFUND">Refund</option>
              <option value="QUALITY">Quality Issue</option>
              <option value="PAYMENT">Payment</option>
              <option value="OTHER">Other</option>
            </NeuSelect>
            <NeuSelect label="Priority" value={newForm.priority} onChange={(e) => setNewForm({ ...newForm, priority: e.target.value as TicketPriority })}>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
            </NeuSelect>
          </div>
          <NeuTextarea label="Initial Description" value={newForm.initialMessage} onChange={(e) => setNewForm({ ...newForm, initialMessage: e.target.value })} required />
          <NeuButton type="submit" variant="primary" className="w-full">
            Create Ticket
          </NeuButton>
        </form>
      </NeuModal>

      <NeuModal
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        title={activeTicket ? `${activeTicket.ticketNumber} — ${activeTicket.subject}` : ''}
        size="lg"
      >
        {activeTicket && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <NeuSelect
                label="Status"
                value={activeTicket.status}
                onChange={(e) => {
                  const updated = supportService.updateStatus(
                    activeTicket.id,
                    e.target.value as TicketStatus
                  );
                  if (updated) setActiveTicket(updated);
                  refresh();
                  toast.success('Ticket status updated');
                }}
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="ESCALATED">ESCALATED</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </NeuSelect>
              <NeuSelect
                label="Priority"
                value={activeTicket.priority}
                onChange={(e) => {
                  const updated = supportService.updatePriority(
                    activeTicket.id,
                    e.target.value as TicketPriority
                  );
                  if (updated) setActiveTicket(updated);
                  refresh();
                }}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </NeuSelect>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {activeTicket.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-[14px] p-3 text-xs ${
                    m.isInternalNote
                      ? 'bg-amber-500/10 border border-amber-500/30'
                      : 'neu-inset-sm'
                  }`}
                >
                  <div className="flex justify-between mb-1">
                    <span className="font-bold">
                      {m.senderName} ({m.senderRole})
                      {m.isInternalNote && ' · INTERNAL NOTE'}
                    </span>
                    <span className="text-[10px] text-[var(--qm-text-muted)]">
                      {formatDateTime(m.createdAt)}
                    </span>
                  </div>
                  <p>{m.message}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendReply} className="space-y-2.5 pt-2 border-t border-[var(--qm-border-subtle)]">
              <NeuTextarea
                placeholder="Write a customer reply or internal note..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                required
              />
              <div className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(e) => setIsInternal(e.target.checked)}
                    className="accent-amber-600"
                  />
                  Save as Internal Note (hidden from buyer)
                </label>
                <NeuButton type="submit" variant="primary" size="sm">
                  <Send className="h-3.5 w-3.5" /> {isInternal ? 'Add Note' : 'Send Reply'}
                </NeuButton>
              </div>
            </form>
          </div>
        )}
      </NeuModal>
    </div>
  );
}
