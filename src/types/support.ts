/**
 * WATECH Phase 08 — Prompt 03: Support & Communication Center
 * Domain Types
 */

export type TicketCategory =
  | 'technical'
  | 'billing'
  | 'project_scope'
  | 'marketing_campaign'
  | 'general_inquiry';

export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export type TicketStatus =
  | 'open'
  | 'assigned'
  | 'in_progress'
  | 'waiting_for_customer'
  | 'resolved'
  | 'closed';

export interface TicketMessage {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  authorRole: 'customer' | 'support_agent' | 'admin';
  content: string;
  isInternalNote: boolean; // CRITICAL: If true, NEVER exposed to customer portal
  attachments?: {
    name: string;
    url: string;
    sizeBytes?: number;
  }[];
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string; // Format: TICK-YYYY-XXXX
  customerId: string;
  customerName: string;
  customerCompany: string;
  customerEmail: string;
  projectId?: string;
  
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  
  assignedTo?: string; // Support Specialist / Account Manager name
  assignedAt?: string;
  
  slaTargetHours: number;
  firstResponseAt?: string;
  resolvedAt?: string;
  closedAt?: string;
  
  messages: TicketMessage[];
  
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeBaseArticle {
  id: string;
  slug: string;
  title: string;
  category: 'getting_started' | 'meta_ads_delegation' | 'billing_invoicing' | 'domain_dns_setup' | 'e_commerce';
  summary: string;
  content: string;
  tags: string[];
  viewsCount: number;
  helpfulCount: number;
  updatedAt: string;
}

export interface InAppNotification {
  id: string;
  recipientId: string; // CustomerId or AdminId
  title: string;
  message: string;
  type: 'ticket_reply' | 'invoice_issued' | 'milestone_completed' | 'document_shared' | 'system_alert';
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}
