"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Users,
  Shield,
  UserPlus,
  Mail,
  CheckCircle2,
  Clock,
  MoreVertical,
  Trash2,
  KeyRound,
  ExternalLink,
  ChevronDown,
  RefreshCw,
  X,
  Copy,
  AlertCircle
} from "lucide-react";
import { Organization, OrganizationMember, OrganizationRole } from "@/types/tenant";

export default function AdminOrganizationPage() {
  const [organizations, setOrganizations] = useState<{ organization: Organization; membership: OrganizationMember }[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>("org-watech-primary");
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Invite Modal State
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: "",
    role: "staff" as OrganizationRole,
    expiresInHours: 168
  });
  const [generatedInviteLink, setGeneratedInviteLink] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadOrganizations();
  }, []);

  useEffect(() => {
    if (selectedOrgId) {
      loadMembers(selectedOrgId);
    }
  }, [selectedOrgId]);

  const loadOrganizations = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tenant/organizations");
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setOrganizations(data.data);
        const active = data.data.find((o: any) => o.organization.id === selectedOrgId) || data.data[0];
        setSelectedOrgId(active.organization.id);
        setCurrentOrg(active.organization);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async (orgId: string) => {
    try {
      const res = await fetch(`/api/tenant/members?organizationId=${orgId}`);
      const data = await res.json();
      if (data.success) {
        setMembers(data.data);
      }
      const matched = organizations.find((o) => o.organization.id === orgId);
      if (matched) setCurrentOrg(matched.organization);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrg) return;
    setIsInviting(true);
    setGeneratedInviteLink(null);

    try {
      const res = await fetch("/api/tenant/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: currentOrg.id,
          email: inviteForm.email,
          role: inviteForm.role,
          invitedByUserId: "admin-waseem",
          invitedByName: "Waseem Abbas",
          expiresInHours: Number(inviteForm.expiresInHours)
        })
      });

      const data = await res.json();
      if (data.success) {
        const link = `${window.location.origin}/invite?token=${data.data.token}`;
        setGeneratedInviteLink(link);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsInviting(false);
    }
  };

  const handleRoleChange = async (memberId: string, newRole: OrganizationRole) => {
    if (!currentOrg) return;
    try {
      const res = await fetch("/api/tenant/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_role",
          organizationId: currentOrg.id,
          targetMemberId: memberId,
          newRole,
          actorUserId: "admin-waseem"
        })
      });
      const data = await res.json();
      if (data.success) {
        loadMembers(currentOrg.id);
      } else {
        alert(data.error || "Failed to update role");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!currentOrg) return;
    if (!confirm("Are you sure you want to revoke this user's access?")) return;

    try {
      const res = await fetch("/api/tenant/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove_member",
          organizationId: currentOrg.id,
          targetMemberId: memberId,
          actorUserId: "admin-waseem"
        })
      });
      const data = await res.json();
      if (data.success) {
        loadMembers(currentOrg.id);
      } else {
        alert(data.error || "Failed to remove member");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyToClipboard = () => {
    if (generatedInviteLink) {
      navigator.clipboard.writeText(generatedInviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getRoleBadge = (role: OrganizationRole) => {
    switch (role) {
      case "owner":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">Owner</span>;
      case "admin":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">Admin</span>;
      case "manager":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">Manager</span>;
      case "staff":
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-700/40 text-slate-300 border border-slate-600/30">Staff</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700">Read-Only</span>;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header with Organization Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-blue-500" /> Multi-Tenant Organization & Access Governance
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage tenant boundaries, provision role-based access, and securely delegate enterprise permissions.
          </p>
        </div>

        {/* Tenant Switcher */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={selectedOrgId}
              onChange={(e) => setSelectedOrgId(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              {organizations.map((org) => (
                <option key={org.organization.id} value={org.organization.id}>
                  {org.organization.name} ({org.membership.role.toUpperCase()})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3 text-slate-400 pointer-events-none" />
          </div>

          <button
            onClick={() => setShowInviteModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" /> Invite Member
          </button>
        </div>
      </div>

      {currentOrg && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold">Active Organization</span>
            <div className="text-base font-bold text-white">{currentOrg.name}</div>
            <p className="text-xs text-slate-500 font-mono">Slug: {currentOrg.slug}</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold">SaaS Plan Tier</span>
            <div className="text-base font-bold text-emerald-400 capitalize">{currentOrg.planId.replace("plan-", "")} Tier</div>
            <p className="text-xs text-slate-500">Status: {currentOrg.status.toUpperCase()}</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-mono uppercase text-slate-400 font-semibold">Base Currency & Locale</span>
            <div className="text-base font-bold text-blue-400">{currentOrg.settings.defaultCurrency} • {currentOrg.settings.timezone}</div>
            <p className="text-xs text-slate-500">Date Format: {currentOrg.settings.dateFormat}</p>
          </div>
        </div>
      )}

      {/* Team Members List */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-bold text-white">Active Members & Role Assignments ({members.length})</h2>
          </div>
          <button
            onClick={() => loadMembers(selectedOrgId)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Refresh Members"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="p-4">Name & Email</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Joined Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {members.map((mem) => (
                <tr key={mem.id} className="hover:bg-slate-800/20">
                  <td className="p-4">
                    <p className="font-bold text-white text-sm">{mem.userName}</p>
                    <p className="text-slate-400 text-xs font-mono">{mem.userEmail}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getRoleBadge(mem.role)}
                      {mem.role !== "owner" && (
                        <select
                          value={mem.role}
                          onChange={(e) => handleRoleChange(mem.id, e.target.value as OrganizationRole)}
                          className="bg-slate-950 border border-slate-700 text-[11px] text-slate-300 rounded px-2 py-0.5 focus:outline-none"
                        >
                          <option value="admin">Admin</option>
                          <option value="manager">Manager</option>
                          <option value="staff">Staff</option>
                          <option value="readonly">Read-Only</option>
                        </select>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-slate-400 font-mono">{mem.joinedAt.split("T")[0]}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Active
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {mem.role !== "owner" ? (
                      <button
                        onClick={() => handleRemoveMember(mem.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-600 font-mono">Immutable Owner</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && currentOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-500" /> Invite Team Member to {currentOrg.name}
              </h3>
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setGeneratedInviteLink(null);
                }}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {generatedInviteLink ? (
              <div className="space-y-4 py-2">
                <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" /> Single-Use Expiring Invitation Token Issued!
                  </div>
                  <p className="text-[11px] text-emerald-200/80">
                    Send this secure link to the member. The link is cryptographically bound to their email and expires in {inviteForm.expiresInHours} hours:
                  </p>
                  <div className="flex items-center gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-[11px] text-white overflow-hidden">
                    <span className="truncate flex-1">{generatedInviteLink}</span>
                    <button
                      onClick={copyToClipboard}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Copy link"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {copied && <span className="text-[10px] text-emerald-400 font-semibold block">Copied to clipboard!</span>}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      setShowInviteModal(false);
                      setGeneratedInviteLink(null);
                      loadMembers(currentOrg.id);
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendInvite} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Member Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="teammate@company.pk"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Assigned Role</label>
                    <select
                      value={inviteForm.role}
                      onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as OrganizationRole })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="admin">Admin (Full Control)</option>
                      <option value="manager">Manager (CRM & Projects)</option>
                      <option value="staff">Staff (Operational)</option>
                      <option value="readonly">Read-Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1 font-semibold">Token Expiration</label>
                    <select
                      value={inviteForm.expiresInHours}
                      onChange={(e) => setInviteForm({ ...inviteForm, expiresInHours: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="24">24 Hours</option>
                      <option value="72">3 Days (72h)</option>
                      <option value="168">7 Days (Standard)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isInviting}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                  >
                    {isInviting ? "Issuing..." : "Generate Invitation Token"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
