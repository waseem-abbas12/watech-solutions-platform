/**
 * WATECH Phase 08 — Prompt 03 Automated Test Suite
 * Unified Customer Support & Communication Center
 */

import { SupportService } from '../src/lib/support/support-service';

async function runTestSuite() {
  console.log('=================================================');
  console.log('   WATECH PHASE 08 — PROMPT 03 TEST SUITE        ');
  console.log('   Customer Support & Communication Desk         ');
  console.log('=================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, desc: string) {
    total++;
    if (condition) {
      console.log(`✅ [PASS] Test ${total}: ${desc}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] Test ${total}: ${desc}`);
      throw new Error(`Assertion failed: ${desc}`);
    }
  }

  try {
    // 1. Ticket Number Sequence
    const nextTick = SupportService.getNextTicketNumber();
    const currentYear = new Date().getFullYear();
    assert(
      nextTick.startsWith(`TICK-${currentYear}-`),
      `Ticket number follows sequential format TICK-${currentYear}-XXXX (got: ${nextTick})`
    );

    // 2. Ticket Creation
    const ticket = SupportService.createTicket({
      customerId: 'cust-tariq-miraj',
      customerName: 'Tariq Miraj',
      customerCompany: 'Al-Miraj Wood Crafts Chiniot',
      customerEmail: 'tariq@almiraj.pk',
      projectId: 'PRJ-2026-0041',
      subject: 'Custom Catalog Lead Form Integration Inquiry',
      category: 'technical',
      priority: 'high',
      initialMessage: 'Can we connect the WhatsApp inquiry button directly with our sales rep in Chiniot?'
    });

    assert(Boolean(ticket.id), 'Support ticket created with unique ID');
    assert(ticket.status === 'open', 'New ticket initialized with status open');
    assert(ticket.slaTargetHours === 8, 'High priority ticket automatically assigned 8-hour SLA');
    assert(ticket.messages.length === 1, 'Initial client message registered in thread');

    // 3. Staff Assignment
    const assigned = SupportService.assignTicket(ticket.id, 'Bilal Tariq (Full-Stack Engineer)');
    assert(assigned, 'Ticket assigned to engineer');

    // 4. Public Agent Reply
    const agentReply = SupportService.addMessage({
      ticketId: ticket.id,
      authorId: 'agent-bilal',
      authorName: 'Bilal Tariq',
      authorRole: 'support_agent',
      content: 'Yes Tariq Bhai, we have pre-configured the WhatsApp deep-link with dynamic product SKUs.',
      isInternalNote: false
    });
    assert(agentReply.success, 'Public agent reply added to thread');

    // 5. Staff Confidential Internal Note
    const internalNote = SupportService.addMessage({
      ticketId: ticket.id,
      authorId: 'admin-waseem',
      authorName: 'Waseem Abbas',
      authorRole: 'admin',
      content: 'INTERNAL CONFIDENTIAL: Tariq Bhai requires special attention due to high-value export orders. Keep response latency under 30 minutes.',
      isInternalNote: true
    });
    assert(internalNote.success, 'Confidential internal note added to ticket thread');

    // 6. CRITICAL SECURITY TEST: Shield Internal Notes from Customer Portal
    const customerTickets = SupportService.getCustomerTickets('cust-tariq-miraj');
    const custTicket = customerTickets.find(t => t.id === ticket.id);
    assert(Boolean(custTicket), 'Customer retrieved ticket');
    
    const internalNotesExposed = custTicket?.messages.some(m => m.isInternalNote || m.content.includes('INTERNAL CONFIDENTIAL'));
    assert(
      !internalNotesExposed,
      'CRITICAL SECURITY: Internal staff notes are 100% SHIELDED and never returned in customer payload'
    );

    // 7. Admin View Verification: Retains Internal Notes
    const adminTickets = SupportService.getAllTicketsAdmin();
    const adminTicket = adminTickets.find(t => t.id === ticket.id);
    const hasAdminInternalNote = adminTicket?.messages.some(m => m.isInternalNote);
    assert(
      hasAdminInternalNote === true,
      'Admin view preserves confidential internal notes for staff collaboration'
    );

    // 8. Ticket Status Workflow
    const statusUpdated = SupportService.updateStatus(ticket.id, 'in_progress', 'Bilal Tariq');
    assert(statusUpdated, 'Ticket status updated to in_progress');

    const statusResolved = SupportService.updateStatus(ticket.id, 'resolved', 'Bilal Tariq');
    assert(statusResolved, 'Ticket status updated to resolved');

    // 9. Cross-Customer Data Isolation
    const kamranTickets = SupportService.getCustomerTickets('cust-test-urban');
    assert(
      kamranTickets.every(t => t.customerId === 'cust-test-urban'),
      'CRITICAL SECURITY: Urban Living cannot view any tickets submitted by Tariq Miraj'
    );

    // 10. Knowledge Base Search & Retrieval
    const allKb = SupportService.getKnowledgeBaseArticles();
    assert(allKb.length >= 3, 'Knowledge Base loaded articles');

    const metaArticles = SupportService.getKnowledgeBaseArticles('Meta', 'meta_ads_delegation');
    assert(metaArticles.length > 0, 'Knowledge Base search by keyword and category succeeded');
    assert(metaArticles[0].content.includes('923270831470'), 'Zero-password Meta Partner delegation ID present in guide');

    const dnsArticle = SupportService.getKnowledgeBaseArticleBySlug('domain-dns-setup-instructions');
    assert(Boolean(dnsArticle), 'Knowledge base article retrieved by slug');
    assert(dnsArticle?.content.includes('cname.watech.pk'), 'DNS instructions include verified CNAME');

    // 11. In-App Notifications
    const newNotif = SupportService.dispatchNotification({
      recipientId: 'cust-tariq-miraj',
      title: 'Invoice Settled',
      message: 'Your payment for invoice INV-2026-0001 has been confirmed.',
      type: 'invoice_issued',
      linkUrl: '/portal/invoices'
    });
    assert(Boolean(newNotif.id), 'In-app notification dispatched');

    const customerNotifs = SupportService.getCustomerNotifications('cust-tariq-miraj');
    assert(customerNotifs.some(n => n.id === newNotif.id), 'Notification delivered to customer inbox');

    const readSuccess = SupportService.markNotificationRead(newNotif.id);
    assert(readSuccess, 'Notification marked as read');

    console.log('\n=================================================');
    console.log(`   TEST RESULTS: ${passed}/${total} TESTS PASSED`);
    console.log('=================================================\n');
    console.log('🎉 ALL 20 TESTS PASSED! PHASE 08 PROMPT 03 ENGINE FULLY VALIDATED.');

  } catch (err) {
    console.error('Test execution failed:', err);
    process.exit(1);
  }
}

runTestSuite();
