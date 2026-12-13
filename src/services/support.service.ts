import { generateId, ordersStorage, supportStorage, usersStorage } from '@/lib/storage';
import { notificationService } from './notification.service';
import type { SupportTicket, TicketPriority, TicketStatus, UserRole } from '@/types';

function nextTicketNumber(): string {
  const existing = supportStorage.getAll();
  const maxNum = existing.reduce((max, t) => {
    const match = /(\d+)$/.exec(t.ticketNumber);
    const n = match ? Number(match[1]) : 3000;
    return Number.isFinite(n) && n > max ? n : max;
  }, 3000);
  return `SUP-${maxNum + 1}`;
}

export const supportService = {
  getAll(): SupportTicket[] {
    return supportStorage.getAll();
  },

  getByCustomer(customerId: string): SupportTicket[] {
    return supportStorage.getAll().filter((t) => t.customerId === customerId);
  },

  getById(id: string): SupportTicket | undefined {
    return supportStorage.findById(id);
  },

  createTicket(input: {
    customerId: string;
    customerName: string;
    orderId?: string;
    subject: string;
    category: SupportTicket['category'];
    priority: TicketPriority;
    initialMessage: string;
    senderRole: UserRole;
    senderId: string;
    senderName: string;
  }): SupportTicket {
    const now = new Date().toISOString();
    const order = input.orderId ? ordersStorage.findById(input.orderId) : undefined;
    const defaultAgent = usersStorage
      .getAll()
      .find((u) => u.role === 'SUPPORT' && u.status === 'ACTIVE');

    const ticket: SupportTicket = {
      id: generateId('tkt'),
      ticketNumber: nextTicketNumber(),
      customerId: input.customerId,
      customerName: input.customerName,
      orderId: order?.id,
      orderNumber: order?.orderNumber,
      subject: input.subject.trim(),
      category: input.category,
      priority: input.priority,
      status: 'OPEN',
      assignedToId: defaultAgent?.id,
      assignedToName: defaultAgent?.name ?? 'Support Desk',
      messages: [
        {
          id: generateId('msg'),
          senderId: input.senderId,
          senderName: input.senderName,
          senderRole: input.senderRole,
          message: input.initialMessage.trim(),
          isInternalNote: false,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    supportStorage.upsert(ticket);

    notificationService.notify({
      recipientRole: 'SUPPORT',
      title: `New Ticket ${ticket.ticketNumber}`,
      message: `${ticket.subject} (${ticket.priority})`,
      type: 'SUPPORT',
      linkUrl: '/support/tickets',
    });

    return ticket;
  },

  addMessage(
    ticketId: string,
    input: {
      senderId: string;
      senderName: string;
      senderRole: UserRole;
      message: string;
      isInternalNote?: boolean;
    }
  ): SupportTicket | null {
    const now = new Date().toISOString();
    const updated = supportStorage.update(ticketId, (t) => ({
      ...t,
      status: t.status === 'OPEN' && input.senderRole === 'SUPPORT' ? 'IN_PROGRESS' : t.status,
      messages: [
        ...t.messages,
        {
          id: generateId('msg'),
          senderId: input.senderId,
          senderName: input.senderName,
          senderRole: input.senderRole,
          message: input.message.trim(),
          isInternalNote: Boolean(input.isInternalNote),
          createdAt: now,
        },
      ],
      updatedAt: now,
    }));

    if (updated && !input.isInternalNote && input.senderRole === 'SUPPORT') {
      notificationService.notify({
        recipientUserId: updated.customerId,
        recipientRole: 'BUYER',
        title: `Support Reply on ${updated.ticketNumber}`,
        message: input.message.trim().slice(0, 100),
        type: 'SUPPORT',
        linkUrl: '/tickets',
      });
    }

    if (updated && input.senderRole === 'BUYER') {
      notificationService.notify({
        recipientRole: 'SUPPORT',
        title: `Customer Reply on ${updated.ticketNumber}`,
        message: `${input.senderName}: ${input.message.trim().slice(0, 90)}`,
        type: 'SUPPORT',
        linkUrl: '/support/tickets',
      });
    }

    return updated;
  },

  updateStatus(ticketId: string, status: TicketStatus): SupportTicket | null {
    return supportStorage.update(ticketId, (t) => ({
      ...t,
      status,
      updatedAt: new Date().toISOString(),
    }));
  },

  updatePriority(ticketId: string, priority: TicketPriority): SupportTicket | null {
    return supportStorage.update(ticketId, (t) => ({
      ...t,
      priority,
      updatedAt: new Date().toISOString(),
    }));
  },

  assignAgent(ticketId: string, agentId: string): SupportTicket | null {
    const agent = usersStorage.findById(agentId);
    return supportStorage.update(ticketId, (t) => ({
      ...t,
      assignedToId: agentId,
      assignedToName: agent?.name ?? 'Support Agent',
      updatedAt: new Date().toISOString(),
    }));
  },
};
