/**
 * WATECH Unified Support & Communication Center
 * Core Service Layer
 */

import fs from 'fs';
import path from 'path';
import {
  SupportTicket,
  TicketMessage,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  KnowledgeBaseArticle,
  InAppNotification
} from '@/types/support';

const DATA_DIR = path.join(process.cwd(), 'data', 'support');
const TICKETS_FILE = path.join(DATA_DIR, 'tickets.json');
const KB_FILE = path.join(DATA_DIR, 'knowledge-base.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON<T>(file: string, fallback: T): T {
  ensureDir();
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(fallback, null, 2), 'utf-8');
    return fallback;
  }
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(file: string, data: T) {
  ensureDir();
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmp, file);
}

// Seed initialization
function initializeSeedData() {
  const existingTickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
  if (existingTickets.length === 0) {
    const seedTickets: SupportTicket[] = [
      {
        id: 'tick-seed-01',
        ticketNumber: 'TICK-2026-0001',
        customerId: 'cust-tariq-miraj',
        customerName: 'Tariq Miraj',
        customerCompany: 'Al-Miraj Wood Crafts Chiniot',
        customerEmail: 'tariq@almiraj.pk',
        projectId: 'PRJ-2026-0041',
        subject: 'Facebook Pixel Conversion Event Setup for Chinioti Dining Sets',
        category: 'marketing_campaign',
        priority: 'high',
        status: 'in_progress',
        assignedTo: 'Hamza Farooq (Senior Ad Ops Engineer)',
        assignedAt: '2026-11-06T10:00:00Z',
        slaTargetHours: 8,
        firstResponseAt: '2026-11-06T10:45:00Z',
        messages: [
          {
            id: 'msg-01',
            ticketId: 'tick-seed-01',
            authorId: 'cust-tariq-miraj',
            authorName: 'Tariq Miraj',
            authorRole: 'customer',
            content: 'Assalam o Alaikum, we need custom conversion events configured on our new catalog so we can track inquiries specifically for high-ticket carved walnut dining tables.',
            isInternalNote: false,
            createdAt: '2026-11-06T09:30:00Z'
          },
          {
            id: 'msg-02',
            ticketId: 'tick-seed-01',
            authorId: 'agent-hamza',
            authorName: 'Hamza Farooq',
            authorRole: 'support_agent',
            content: 'Walaykum Assalam Tariq Bhai! We have received your request. We will inject the Meta Standard Event `Lead` with item parameter `dining_luxury` directly through Next.js GTM container.',
            isInternalNote: false,
            createdAt: '2026-11-06T10:45:00Z'
          },
          {
            id: 'msg-03-internal',
            ticketId: 'tick-seed-01',
            authorId: 'admin-waseem',
            authorName: 'Waseem Abbas',
            authorRole: 'admin',
            content: 'INTERNAL NOTE: Ensure client does not send raw Facebook credentials. Hamza, request partner asset delegation via Meta Business ID 923270831470.',
            isInternalNote: true, // SENSITIVE INTERNAL STAFF NOTE
            createdAt: '2026-11-06T11:00:00Z'
          }
        ],
        createdAt: '2026-11-06T09:30:00Z',
        updatedAt: '2026-11-06T11:00:00Z'
      }
    ];
    writeJSON(TICKETS_FILE, seedTickets);
  }

  const existingKB = readJSON<KnowledgeBaseArticle[]>(KB_FILE, []);
  if (existingKB.length === 0) {
    const seedKB: KnowledgeBaseArticle[] = [
      {
        id: 'kb-01',
        slug: 'meta-asset-delegation-guide',
        title: 'Zero-Password Meta Business Manager Partner Delegation',
        category: 'meta_ads_delegation',
        summary: 'How to safely grant WATECH advertising access to your Facebook Page and Instagram without sharing account passwords.',
        content: `### Why Zero-Password Delegation?
At WATECH, security and client protection are non-negotiable. We never ask for your personal Facebook or Instagram login passwords.

### Step-by-Step Instructions:
1. Open your **Meta Business Suite** (business.facebook.com).
2. Go to **Settings** > **Users** > **Partners**.
3. Click **Add Partner** > **Give a partner access to your assets**.
4. Enter WATECH Partner Business ID: \`923270831470\`.
5. Assign your Facebook Page and Instagram Account with **Content** and **Ads** permissions.
6. Click **Save Changes**.

Your assets will instantly connect to our certified marketing desk safely!`,
        tags: ['meta', 'facebook', 'security', 'zero-password', 'instagram'],
        viewsCount: 142,
        helpfulCount: 28,
        updatedAt: '2026-11-01T00:00:00Z'
      },
      {
        id: 'kb-02',
        slug: 'domain-dns-setup-instructions',
        title: 'Connecting Your Custom Domain via DNS (CNAME & A Records)',
        category: 'domain_dns_setup',
        summary: 'Instructions for pointing your .pk or .com domain to WATECH Next.js high-performance cloud hosting.',
        content: `### DNS Configuration Guide
Point your domain registrar (GoDaddy, PKNIC, Namecheap, Cloudflare) using these verified records:

- **Type:** \`CNAME\`
  - **Host / Name:** \`www\`
  - **Value:** \`cname.watech.pk\`
  - **TTL:** Automatic or 3600

- **Type:** \`A\`
  - **Host / Name:** \`@\` (root)
  - **Value:** \`76.76.21.21\`
  - **TTL:** Automatic or 3600

SSL certificates are provisioned automatically with HTTP/3 support within 15 minutes.`,
        tags: ['dns', 'domain', 'cloudflare', 'hosting', 'ssl'],
        viewsCount: 98,
        helpfulCount: 19,
        updatedAt: '2026-11-02T00:00:00Z'
      },
      {
        id: 'kb-03',
        slug: 'bank-transfer-and-invoice-reconciliation',
        title: 'How Bank Transfer Settlements and Retainers Work',
        category: 'billing_invoicing',
        summary: 'Details on HBL IBFT, Raast instant settlements, and why transaction reference IDs are required.',
        content: `### Payment Verification Protocol
All payments made to WATECH must be recorded with a valid bank transaction reference ID (UTR / Raast Reference).

- **HBL Corporate Account:** IBAN \`PK36HABB0001234567890123\`
- **Raast ID:** \`raast@watech.pk\`

Once transferred, submit your transaction ID via the Client Portal Invoices tab. Our accounts team validates the entry against live HBL statement feeds within 2 to 4 business hours.`,
        tags: ['billing', 'hbl', 'raast', 'invoices', 'receipts'],
        viewsCount: 76,
        helpfulCount: 14,
        updatedAt: '2026-11-03T00:00:00Z'
      }
    ];
    writeJSON(KB_FILE, seedKB);
  }

  const existingNotifs = readJSON<InAppNotification[]>(NOTIFICATIONS_FILE, []);
  if (existingNotifs.length === 0) {
    const seedNotifs: InAppNotification[] = [
      {
        id: 'notif-01',
        recipientId: 'cust-tariq-miraj',
        title: 'Milestone 1 Completed',
        message: 'Sprint 1 UI showcase for Chinioti furniture catalog is live on staging.',
        type: 'milestone_completed',
        linkUrl: '/portal/projects',
        isRead: false,
        createdAt: '2026-11-07T12:00:00Z'
      },
      {
        id: 'notif-02',
        recipientId: 'cust-tariq-miraj',
        title: 'Support Ticket Update',
        message: 'Hamza Farooq replied to ticket TICK-2026-0001 (Facebook Pixel Setup).',
        type: 'ticket_reply',
        linkUrl: '/portal/support',
        isRead: false,
        createdAt: '2026-11-06T10:45:00Z'
      }
    ];
    writeJSON(NOTIFICATIONS_FILE, seedNotifs);
  }
}

initializeSeedData();

export class SupportService {
  /**
   * Generates next sequential ticket number format TICK-YYYY-XXXX
   */
  static getNextTicketNumber(): string {
    const tickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
    const year = new Date().getFullYear();
    const prefix = `TICK-${year}-`;
    
    let maxSeq = 0;
    for (const t of tickets) {
      if (t.ticketNumber && t.ticketNumber.startsWith(prefix)) {
        const seqNum = parseInt(t.ticketNumber.replace(prefix, ''), 10);
        if (!isNaN(seqNum) && seqNum > maxSeq) {
          maxSeq = seqNum;
        }
      }
    }
    return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
  }

  /**
   * Creates a new support ticket
   */
  static createTicket(params: {
    customerId: string;
    customerName: string;
    customerCompany: string;
    customerEmail: string;
    projectId?: string;
    subject: string;
    category: TicketCategory;
    priority?: TicketPriority;
    initialMessage: string;
  }): SupportTicket {
    const tickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
    const ticketId = `tick-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const initialMsg: TicketMessage = {
      id: `msg-${Date.now()}-1`,
      ticketId,
      authorId: params.customerId,
      authorName: params.customerName,
      authorRole: 'customer',
      content: params.initialMessage,
      isInternalNote: false,
      createdAt: now
    };

    const newTicket: SupportTicket = {
      id: ticketId,
      ticketNumber: this.getNextTicketNumber(),
      customerId: params.customerId,
      customerName: params.customerName,
      customerCompany: params.customerCompany,
      customerEmail: params.customerEmail,
      projectId: params.projectId,
      subject: params.subject,
      category: params.category,
      priority: params.priority || 'normal',
      status: 'open',
      slaTargetHours: params.priority === 'urgent' ? 2 : params.priority === 'high' ? 8 : 24,
      messages: [initialMsg],
      createdAt: now,
      updatedAt: now
    };

    tickets.unshift(newTicket);
    writeJSON(TICKETS_FILE, tickets);

    // Notify support team
    this.dispatchNotification({
      recipientId: 'admin',
      title: `New Ticket: ${newTicket.ticketNumber}`,
      message: `${params.customerCompany}: ${params.subject}`,
      type: 'ticket_reply',
      linkUrl: `/admin/support`
    });

    return newTicket;
  }

  /**
   * Adds a message to a ticket thread.
   * Can be customer response, agent response, or confidential internal note.
   */
  static addMessage(params: {
    ticketId: string;
    authorId: string;
    authorName: string;
    authorRole: TicketMessage['authorRole'];
    content: string;
    isInternalNote: boolean;
  }): { success: boolean; message?: TicketMessage; error?: string } {
    const tickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
    const index = tickets.findIndex(t => t.id === params.ticketId || t.ticketNumber === params.ticketId);
    if (index === -1) {
      return { success: false, error: 'Ticket not found.' };
    }

    const ticket = tickets[index];
    const now = new Date().toISOString();

    const msg: TicketMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ticketId: ticket.id,
      authorId: params.authorId,
      authorName: params.authorName,
      authorRole: params.authorRole,
      content: params.content,
      isInternalNote: params.isInternalNote,
      createdAt: now
    };

    ticket.messages.push(msg);
    ticket.updatedAt = now;

    // Status transitions
    if (!params.isInternalNote) {
      if (params.authorRole === 'customer') {
        if (ticket.status === 'waiting_for_customer' || ticket.status === 'resolved') {
          ticket.status = 'in_progress';
        }
      } else {
        if (!ticket.firstResponseAt) {
          ticket.firstResponseAt = now;
        }
        ticket.status = 'waiting_for_customer';

        // Notify client
        this.dispatchNotification({
          recipientId: ticket.customerId,
          title: `Reply on Ticket ${ticket.ticketNumber}`,
          message: `${params.authorName} replied to your inquiry: "${ticket.subject}"`,
          type: 'ticket_reply',
          linkUrl: '/portal/support'
        });
      }
    }

    tickets[index] = ticket;
    writeJSON(TICKETS_FILE, tickets);

    return { success: true, message: msg };
  }

  /**
   * CRITICAL SECURITY FUNCTION:
   * Returns tickets for a customer with ALL internal notes STRICTLY SHIELDED.
   */
  static getCustomerTickets(customerId: string): SupportTicket[] {
    const tickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
    const customerTickets = tickets.filter(t => t.customerId === customerId);

    // Deep clone and sanitize: Strip all isInternalNote: true messages
    return customerTickets.map(t => ({
      ...t,
      messages: t.messages
        .filter(m => !m.isInternalNote)
        .map(m => ({ ...m }))
    }));
  }

  /**
   * Retrieves single ticket for customer with internal notes shielded and customer isolation
   */
  static getCustomerTicketById(ticketId: string, customerId: string): SupportTicket | null {
    const tickets = this.getCustomerTickets(customerId);
    return tickets.find(t => t.id === ticketId || t.ticketNumber === ticketId) || null;
  }

  /**
   * Admin view: returns tickets with full details including internal notes
   */
  static getAllTicketsAdmin(): SupportTicket[] {
    return readJSON<SupportTicket[]>(TICKETS_FILE, []);
  }

  /**
   * Updates ticket status
   */
  static updateStatus(ticketId: string, status: TicketStatus, staffName: string): boolean {
    const tickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
    const index = tickets.findIndex(t => t.id === ticketId || t.ticketNumber === ticketId);
    if (index === -1) return false;

    const t = tickets[index];
    t.status = status;
    t.updatedAt = new Date().toISOString();
    if (status === 'resolved') {
      t.resolvedAt = new Date().toISOString();
    } else if (status === 'closed') {
      t.closedAt = new Date().toISOString();
    }

    tickets[index] = t;
    writeJSON(TICKETS_FILE, tickets);
    return true;
  }

  /**
   * Assigns ticket to staff member
   */
  static assignTicket(ticketId: string, agentName: string): boolean {
    const tickets = readJSON<SupportTicket[]>(TICKETS_FILE, []);
    const index = tickets.findIndex(t => t.id === ticketId || t.ticketNumber === ticketId);
    if (index === -1) return false;

    tickets[index].assignedTo = agentName;
    tickets[index].assignedAt = new Date().toISOString();
    if (tickets[index].status === 'open') {
      tickets[index].status = 'assigned';
    }
    tickets[index].updatedAt = new Date().toISOString();

    writeJSON(TICKETS_FILE, tickets);
    return true;
  }

  /**
   * Knowledge Base Search & Retrieval
   */
  static getKnowledgeBaseArticles(query?: string, category?: string): KnowledgeBaseArticle[] {
    const articles = readJSON<KnowledgeBaseArticle[]>(KB_FILE, []);
    return articles.filter(a => {
      const matchCat = !category || category === 'all' || a.category === category;
      const matchQ = !query ||
        a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.summary.toLowerCase().includes(query.toLowerCase()) ||
        a.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()));
      return matchCat && matchQ;
    });
  }

  static getKnowledgeBaseArticleBySlug(slug: string): KnowledgeBaseArticle | null {
    const articles = readJSON<KnowledgeBaseArticle[]>(KB_FILE, []);
    return articles.find(a => a.slug === slug || a.id === slug) || null;
  }

  /**
   * In-App Notifications
   */
  static dispatchNotification(notif: Omit<InAppNotification, 'id' | 'isRead' | 'createdAt'>): InAppNotification {
    const notifs = readJSON<InAppNotification[]>(NOTIFICATIONS_FILE, []);
    const newNotif: InAppNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    notifs.unshift(newNotif);
    writeJSON(NOTIFICATIONS_FILE, notifs);
    return newNotif;
  }

  static getCustomerNotifications(recipientId: string): InAppNotification[] {
    const notifs = readJSON<InAppNotification[]>(NOTIFICATIONS_FILE, []);
    return notifs.filter(n => n.recipientId === recipientId);
  }

  static markNotificationRead(notifId: string): boolean {
    const notifs = readJSON<InAppNotification[]>(NOTIFICATIONS_FILE, []);
    const n = notifs.find(item => item.id === notifId);
    if (n) {
      n.isRead = true;
      writeJSON(NOTIFICATIONS_FILE, notifs);
      return true;
    }
    return false;
  }
}
