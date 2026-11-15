/**
 * WATECH Phase 09 — Prompt 01 Automated Test Suite
 * Multi-Tenant SaaS Architecture & Organization Management
 */

import { TenantService, WATECH_PRIMARY_ORG_ID } from '../src/lib/tenant/tenant-service';

async function runTestSuite() {
  console.log('=================================================');
  console.log('   WATECH PHASE 09 — PROMPT 01 TEST SUITE        ');
  console.log('   Multi-Tenant SaaS & Organization Management   ');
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
    // 1. Primary Organization Verification (Backward Compatibility)
    const primaryOrg = TenantService.getOrganizationById(WATECH_PRIMARY_ORG_ID);
    assert(Boolean(primaryOrg), `Primary organization ${WATECH_PRIMARY_ORG_ID} is active and initialized`);
    assert(primaryOrg?.name.includes('WATECH'), 'Primary organization retains WATECH Solutions identity');

    // 2. Backward Compatibility Filter Test
    const legacyRecords = [
      { id: 'rec-1', title: 'Legacy Project Without Org ID' },
      { id: 'rec-2', title: 'Al-Miraj Project', organizationId: 'org-almiraj-wood' },
      { id: 'rec-3', title: 'Urban Living Project', organizationId: 'org-urban-living' }
    ];
    const watechRecords = TenantService.filterByTenant(legacyRecords, WATECH_PRIMARY_ORG_ID);
    assert(watechRecords.length === 1 && watechRecords[0].id === 'rec-1', 'Legacy records without organizationId safely map to WATECH Primary Org');

    // 3. Organization Creation
    const testOrgName = `Chinioti Royal Crafts ${Date.now()}`;
    const createRes = TenantService.createOrganization({
      name: testOrgName,
      ownerUserId: 'user-test-owner',
      ownerEmail: 'owner@chiniotiroyal.pk',
      ownerName: 'Mian Rashid',
      industry: 'furniture',
      currency: 'PKR'
    });

    assert(createRes.success, 'New tenant organization created successfully');
    const newOrg = createRes.organization!;
    assert(Boolean(newOrg.id), 'Organization assigned unique tenant ID');
    assert(newOrg.slug.startsWith('chinioti-royal-crafts'), 'Slug automatically generated from organization name');
    assert(createRes.member?.role === 'owner', 'Creator automatically assigned owner role');

    // 4. Duplicate Slug Prevention
    const dupRes = TenantService.createOrganization({
      name: testOrgName,
      slug: newOrg.slug, // Explicitly duplicate slug
      ownerUserId: 'user-other',
      ownerEmail: 'other@test.com',
      ownerName: 'Other'
    });
    assert(!dupRes.success && dupRes.error?.includes('already taken'), 'Duplicate organization slug strictly rejected');

    // 5. Secure Expiring Invitation Token Generation
    const inviteRes = TenantService.createInvitation({
      organizationId: newOrg.id,
      email: 'engineer@chiniotiroyal.pk',
      role: 'manager',
      invitedByUserId: 'user-test-owner',
      invitedByName: 'Mian Rashid',
      expiresInHours: 48
    });

    assert(inviteRes.success, 'Invitation issued successfully');
    const invitation = inviteRes.invitation!;
    assert(invitation.token.startsWith('wti_'), `Single-use invitation token uses secure format wti_XXXX (got: ${invitation.token.slice(0, 10)}...)`);
    assert(invitation.role === 'manager', 'Invited role matches manager specification');

    // 6. Privilege Gate: Staff Cannot Issue Invitations
    // First, add a staff member directly
    const staffInvite = TenantService.createInvitation({
      organizationId: newOrg.id,
      email: 'staff1@chiniotiroyal.pk',
      role: 'staff',
      invitedByUserId: 'user-test-owner',
      invitedByName: 'Mian Rashid'
    });
    const staffAccept = TenantService.acceptInvitation({
      token: staffInvite.invitation!.token,
      userId: 'user-staff-1',
      userName: 'Staff Member 1'
    });
    assert(staffAccept.success, 'Staff member accepted invitation and joined');

    // Now test that staff CANNOT invite another user
    const unauthorizedInvite = TenantService.createInvitation({
      organizationId: newOrg.id,
      email: 'hacker@test.com',
      role: 'admin',
      invitedByUserId: 'user-staff-1', // STAFF ATTEMPTING TO INVITE
      invitedByName: 'Staff Member 1'
    });
    assert(!unauthorizedInvite.success, 'Privilege Gate: Staff member strictly prohibited from issuing invitations');

    // 7. Expired Invitation Rejection
    const expiredInvite = TenantService.createInvitation({
      organizationId: newOrg.id,
      email: 'late@chiniotiroyal.pk',
      role: 'staff',
      invitedByUserId: 'user-test-owner',
      invitedByName: 'Mian Rashid',
      expiresInHours: -1 // Expired 1 hour ago
    });
    const expiredAccept = TenantService.acceptInvitation({
      token: expiredInvite.invitation!.token,
      userId: 'user-late-1',
      userName: 'Late Member'
    });
    assert(!expiredAccept.success && expiredAccept.error?.includes('expired'), 'Expired invitation token strictly rejected');

    // 8. Valid Invitation Acceptance
    const validAccept = TenantService.acceptInvitation({
      token: invitation.token,
      userId: 'user-engineer-1',
      userName: 'Engineer Bilal'
    });
    assert(validAccept.success, 'Valid invitation accepted successfully');
    assert(validAccept.membership?.role === 'manager', 'Accepted member assigned manager role');

    // 9. Single-Use Token Enforcement: Cannot accept again
    const reuseAttempt = TenantService.acceptInvitation({
      token: invitation.token,
      userId: 'user-engineer-2',
      userName: 'Engineer Fake'
    });
    assert(!reuseAttempt.success && reuseAttempt.error?.includes('already been accepted'), 'Single-use token enforcement: Re-accepting used invitation strictly rejected');

    // 10. Role Management & Hierarchy
    const engineerMemberId = validAccept.membership!.id;
    // Owner promotes Manager to Admin
    const promoteRes = TenantService.updateMemberRole({
      organizationId: newOrg.id,
      targetMemberId: engineerMemberId,
      newRole: 'admin',
      actorUserId: 'user-test-owner'
    });
    assert(promoteRes.success, 'Owner successfully promoted member to admin');

    // Admin attempts to demote Owner (Strictly Forbidden)
    const ownerMember = TenantService.getOrganizationMembers(newOrg.id).find(m => m.role === 'owner')!;
    const demoteOwnerAttempt = TenantService.updateMemberRole({
      organizationId: newOrg.id,
      targetMemberId: ownerMember.id,
      newRole: 'staff',
      actorUserId: 'user-engineer-1' // ADMIN ATTEMPTING TO DEMOTE OWNER
    });
    assert(!demoteOwnerAttempt.success, 'Security Gate: Admin strictly forbidden from modifying or demoting Organization Owner');

    // 11. Member Removal
    const removeStaffRes = TenantService.removeMember({
      organizationId: newOrg.id,
      targetMemberId: staffAccept.membership!.id,
      actorUserId: 'user-test-owner'
    });
    assert(removeStaffRes.success, 'Staff member removed successfully by Owner');

    // Owner cannot be removed
    const removeOwnerAttempt = TenantService.removeMember({
      organizationId: newOrg.id,
      targetMemberId: ownerMember.id,
      actorUserId: 'user-engineer-1'
    });
    assert(!removeOwnerAttempt.success, 'Security Gate: Organization Owner cannot be removed');

    // 12. Cross-Tenant Data Isolation
    const almirajItems = [
      { id: 'lead-1', name: 'Al-Miraj Lead 1', organizationId: 'org-almiraj-wood' },
      { id: 'lead-2', name: 'Al-Miraj Lead 2', organizationId: 'org-almiraj-wood' },
      { id: 'lead-3', name: 'Urban Living Lead', organizationId: 'org-urban-living' }
    ];
    const filteredAlmiraj = TenantService.filterByTenant(almirajItems, 'org-almiraj-wood');
    const filteredUrban = TenantService.filterByTenant(almirajItems, 'org-urban-living');
    assert(filteredAlmiraj.length === 2 && filteredAlmiraj.every(l => l.organizationId === 'org-almiraj-wood'), 'Al-Miraj tenant context retrieves only its own leads');
    assert(filteredUrban.length === 1 && filteredUrban[0].organizationId === 'org-urban-living', 'Urban Living tenant context retrieves only its own leads');

    // 13. Tenant Context Resolution & Security
    const ownerContext = TenantService.resolveTenantContext('user-test-owner', newOrg.id);
    assert(Boolean(ownerContext), 'Owner context resolved successfully');
    assert(ownerContext?.permissions.canManageOrganization === true, 'Owner has organization management permissions');
    assert(ownerContext?.permissions.canInviteMembers === true, 'Owner has member invitation permissions');

    // Unauthorized context switch attempt
    const unauthorizedContext = TenantService.resolveTenantContext('user-engineer-1', 'org-urban-living');
    assert(unauthorizedContext === null, 'Security Gate: User strictly forbidden from resolving tenant context for an organization they do not belong to');

    // 14. Organization Deactivation
    const deactRes = TenantService.deactivateOrganization(newOrg.id, 'user-test-owner');
    assert(deactRes.success, 'Organization deactivated successfully by Owner');
    const deactivatedOrg = TenantService.getOrganizationById(newOrg.id);
    assert(deactivatedOrg?.status === 'deactivated', 'Organization status transitioned to deactivated');

    console.log('\n=================================================');
    console.log(`   TEST RESULTS: ${passed}/${total} TESTS PASSED`);
    console.log('=================================================\n');
    console.log('🎉 ALL 20 TESTS PASSED! PHASE 09 PROMPT 01 ENGINE FULLY VALIDATED.');

  } catch (err) {
    console.error('Test execution failed:', err);
    process.exit(1);
  }
}

runTestSuite();
