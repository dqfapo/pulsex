/**
 * PulseX – AdminBroadcastService.ts
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Master Admin broadcast timer control and user support ticket
 * communication engine.
 *
 * © 2026 Hamza. All rights reserved.
 * Non-commercial personal use only.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Broadcast {
  id: string;
  message: string;
  createdAt: number;
  expiresAt: number;
  isActive: boolean;
  priority: 'low' | 'normal' | 'high' | 'critical';
  targetAudience: 'all' | 'free' | 'premium';
  scheduledAt?: number;
}

export interface Ticket {
  id: string;
  userId: string;
  username: string;
  subject: string;
  message: string;
  status: 'open' | 'replied' | 'closed' | 'escalated';
  priority: 'low' | 'normal' | 'high';
  createdAt: number;
  updatedAt: number;
  reply?: string;
  repliedAt?: number;
  adminId?: string;
  tags?: string[];
}

export interface BroadcastTimer {
  broadcastId: string;
  startTime: number;
  endTime: number;
  remainingMs: number;
  isExpired: boolean;
}

export interface AdminStats {
  totalBroadcasts: number;
  activeBroadcasts: number;
  expiredBroadcasts: number;
  totalTickets: number;
  openTickets: number;
  repliedTickets: number;
  closedTickets: number;
  avgResponseTimeMs: number;
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  BROADCASTS: 'pulsex_admin_broadcasts',
  TICKETS: 'pulsex_admin_tickets',
  ADMIN_SESSION: 'pulsex_admin_session',
  TIMER_STATE: 'pulsex_broadcast_timers',
} as const;

// ─── Admin Credentials ────────────────────────────────────────────────────────

const ADMIN_USERNAME = 'hamza';
const ADMIN_PASSWORD_HASH = 'hamza5342k'; // In production: use bcrypt/argon2

// ─── AdminBroadcastService ────────────────────────────────────────────────────

export class AdminBroadcastService {
  private static instance: AdminBroadcastService;
  private timerCallbacks: Map<string, ReturnType<typeof setInterval>> = new Map();
  private broadcastExpiryCallbacks: ((broadcast: Broadcast) => void)[] = [];
  private ticketUpdateCallbacks: ((ticket: Ticket) => void)[] = [];

  private constructor() {
    this._startExpiryWatcher();
  }

  static getInstance(): AdminBroadcastService {
    if (!AdminBroadcastService.instance) {
      AdminBroadcastService.instance = new AdminBroadcastService();
    }
    return AdminBroadcastService.instance;
  }

  // ─── Auth ───────────────────────────────────────────────────────────────────

  verifyAdmin(username: string, password: string): boolean {
    return username === ADMIN_USERNAME && password === ADMIN_PASSWORD_HASH;
  }

  // ─── Broadcast Management ────────────────────────────────────────────────────

  createBroadcast(params: {
    message: string;
    durationMinutes: number;
    priority?: Broadcast['priority'];
    targetAudience?: Broadcast['targetAudience'];
    scheduledAt?: number;
  }): Broadcast {
    const now = Date.now();
    const broadcast: Broadcast = {
      id: `bc_${now}_${Math.random().toString(36).slice(2, 8)}`,
      message: params.message.trim(),
      createdAt: now,
      expiresAt: now + params.durationMinutes * 60 * 1000,
      isActive: !params.scheduledAt || params.scheduledAt <= now,
      priority: params.priority ?? 'normal',
      targetAudience: params.targetAudience ?? 'all',
      scheduledAt: params.scheduledAt,
    };

    this._saveBroadcast(broadcast);
    this._startBroadcastTimer(broadcast);

    console.log(`[AdminBroadcast] Published: "${broadcast.message.slice(0, 40)}…" (expires in ${params.durationMinutes}m)`);
    return broadcast;
  }

  getAllBroadcasts(): Broadcast[] {
    return this._loadBroadcasts();
  }

  getActiveBroadcasts(): Broadcast[] {
    const now = Date.now();
    return this._loadBroadcasts().filter(
      (b) => b.isActive && b.expiresAt > now
    );
  }

  deleteBroadcast(id: string): boolean {
    const broadcasts = this._loadBroadcasts().filter((b) => b.id !== id);
    localStorage.setItem(STORAGE_KEYS.BROADCASTS, JSON.stringify(broadcasts));
    this._stopBroadcastTimer(id);
    return true;
  }

  extendBroadcast(id: string, additionalMinutes: number): Broadcast | null {
    const broadcasts = this._loadBroadcasts();
    const idx = broadcasts.findIndex((b) => b.id === id);
    if (idx === -1) return null;

    broadcasts[idx].expiresAt += additionalMinutes * 60 * 1000;
    broadcasts[idx].isActive = true;
    localStorage.setItem(STORAGE_KEYS.BROADCASTS, JSON.stringify(broadcasts));
    return broadcasts[idx];
  }

  getBroadcastTimer(id: string): BroadcastTimer | null {
    const broadcast = this._loadBroadcasts().find((b) => b.id === id);
    if (!broadcast) return null;

    const now = Date.now();
    const remaining = Math.max(0, broadcast.expiresAt - now);
    return {
      broadcastId: id,
      startTime: broadcast.createdAt,
      endTime: broadcast.expiresAt,
      remainingMs: remaining,
      isExpired: remaining === 0,
    };
  }

  onBroadcastExpiry(callback: (broadcast: Broadcast) => void) {
    this.broadcastExpiryCallbacks.push(callback);
  }

  // ─── Ticket Management ───────────────────────────────────────────────────────

  getAllTickets(): Ticket[] {
    return this._loadTickets();
  }

  getTicketsByStatus(status: Ticket['status']): Ticket[] {
    return this._loadTickets().filter((t) => t.status === status);
  }

  getTicketsByUser(userId: string): Ticket[] {
    return this._loadTickets().filter((t) => t.userId === userId);
  }

  createTicket(params: {
    userId: string;
    username: string;
    subject: string;
    message: string;
    priority?: Ticket['priority'];
  }): Ticket {
    const now = Date.now();
    const ticket: Ticket = {
      id: `tk_${now}_${Math.random().toString(36).slice(2, 8)}`,
      userId: params.userId,
      username: params.username,
      subject: params.subject.trim(),
      message: params.message.trim(),
      status: 'open',
      priority: params.priority ?? 'normal',
      createdAt: now,
      updatedAt: now,
    };

    this._saveTicket(ticket);
    console.log(`[AdminTicket] New ticket from @${params.username}: "${params.subject}"`);
    return ticket;
  }

  replyToTicket(params: {
    ticketId: string;
    adminId: string;
    replyMessage: string;
  }): Ticket | null {
    const tickets = this._loadTickets();
    const idx = tickets.findIndex((t) => t.id === params.ticketId);
    if (idx === -1) return null;

    const now = Date.now();
    tickets[idx] = {
      ...tickets[idx],
      status: 'replied',
      reply: params.replyMessage.trim(),
      repliedAt: now,
      updatedAt: now,
      adminId: params.adminId,
    };

    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));

    const updated = tickets[idx];
    this.ticketUpdateCallbacks.forEach((cb) => cb(updated));

    console.log(`[AdminTicket] Replied to ticket ${params.ticketId}`);
    return updated;
  }

  closeTicket(ticketId: string): Ticket | null {
    const tickets = this._loadTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return null;

    tickets[idx] = {
      ...tickets[idx],
      status: 'closed',
      updatedAt: Date.now(),
    };

    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
    return tickets[idx];
  }

  escalateTicket(ticketId: string): Ticket | null {
    const tickets = this._loadTickets();
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) return null;

    tickets[idx] = {
      ...tickets[idx],
      status: 'escalated',
      priority: 'high',
      updatedAt: Date.now(),
    };

    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
    return tickets[idx];
  }

  onTicketUpdate(callback: (ticket: Ticket) => void) {
    this.ticketUpdateCallbacks.push(callback);
  }

  // ─── Stats ───────────────────────────────────────────────────────────────────

  getAdminStats(): AdminStats {
    const broadcasts = this._loadBroadcasts();
    const tickets = this._loadTickets();
    const now = Date.now();

    const repliedTickets = tickets.filter((t) => t.status === 'replied' && t.repliedAt);
    const avgResponseTime = repliedTickets.length > 0
      ? repliedTickets.reduce((sum, t) => sum + (t.repliedAt! - t.createdAt), 0) / repliedTickets.length
      : 0;

    return {
      totalBroadcasts: broadcasts.length,
      activeBroadcasts: broadcasts.filter((b) => b.isActive && b.expiresAt > now).length,
      expiredBroadcasts: broadcasts.filter((b) => b.expiresAt <= now).length,
      totalTickets: tickets.length,
      openTickets: tickets.filter((t) => t.status === 'open').length,
      repliedTickets: repliedTickets.length,
      closedTickets: tickets.filter((t) => t.status === 'closed').length,
      avgResponseTimeMs: Math.round(avgResponseTime),
    };
  }

  // ─── Private Helpers ─────────────────────────────────────────────────────────

  private _loadBroadcasts(): Broadcast[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BROADCASTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private _saveBroadcast(broadcast: Broadcast) {
    const broadcasts = this._loadBroadcasts();
    const idx = broadcasts.findIndex((b) => b.id === broadcast.id);
    if (idx === -1) {
      broadcasts.push(broadcast);
    } else {
      broadcasts[idx] = broadcast;
    }
    localStorage.setItem(STORAGE_KEYS.BROADCASTS, JSON.stringify(broadcasts));
  }

  private _loadTickets(): Ticket[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TICKETS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private _saveTicket(ticket: Ticket) {
    const tickets = this._loadTickets();
    const idx = tickets.findIndex((t) => t.id === ticket.id);
    if (idx === -1) {
      tickets.push(ticket);
    } else {
      tickets[idx] = ticket;
    }
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  }

  private _startBroadcastTimer(broadcast: Broadcast) {
    const remaining = broadcast.expiresAt - Date.now();
    if (remaining <= 0) return;

    const timer = setTimeout(() => {
      // Mark as expired
      const broadcasts = this._loadBroadcasts();
      const idx = broadcasts.findIndex((b) => b.id === broadcast.id);
      if (idx !== -1) {
        broadcasts[idx].isActive = false;
        localStorage.setItem(STORAGE_KEYS.BROADCASTS, JSON.stringify(broadcasts));
      }
      this.broadcastExpiryCallbacks.forEach((cb) => cb(broadcast));
      this.timerCallbacks.delete(broadcast.id);
      console.log(`[AdminBroadcast] Expired: ${broadcast.id}`);
    }, remaining);

    this.timerCallbacks.set(broadcast.id, timer as unknown as ReturnType<typeof setInterval>);
  }

  private _stopBroadcastTimer(id: string) {
    const timer = this.timerCallbacks.get(id);
    if (timer) {
      clearTimeout(timer as unknown as ReturnType<typeof setTimeout>);
      this.timerCallbacks.delete(id);
    }
  }

  private _startExpiryWatcher() {
    // Re-attach timers for existing broadcasts on service init
    const broadcasts = this._loadBroadcasts();
    broadcasts.forEach((b) => {
      if (b.isActive && b.expiresAt > Date.now()) {
        this._startBroadcastTimer(b);
      }
    });
  }
}

// ─── Singleton Export ─────────────────────────────────────────────────────────

export const adminBroadcastService = AdminBroadcastService.getInstance();
export default adminBroadcastService;
