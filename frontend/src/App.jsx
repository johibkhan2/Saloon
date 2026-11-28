
// -------------------------------------------------------------------
// Multi-Role RBAC Configuration & Matrix
// -------------------------------------------------------------------
const RBAC_ROLES = {
  admin: {
    id: 'admin',
    name: '👑 Admin (Full Access)',
    role: 'admin',
    badge: '👑 Admin',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    title: 'System Administrator',
    description: 'Full universal access to all tables, staff, system settings, and audit logs.',
    canDelete: true,
    canExport: true,
    canManageAll: true,
    allowedTables: null, // null = all tables
    userEmail: 'admin@veloce.ai'
  },
  owner: {
    id: 'owner',
    name: '🏢 Owner (Business Admin)',
    role: 'owner',
    badge: '🏢 Owner',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    title: 'Business Owner',
    description: 'Full business operations access: appointments, staff, clients, and revenue.',
    canDelete: true,
    canExport: true,
    canManageAll: true,
    allowedTables: null, // null = all tables
    userEmail: 'owner@veloce.ai'
  },
  customer: {
    id: 'customer',
    name: '👤 Customer (My Bookings Only)',
    role: 'customer',
    badge: '👤 Customer',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
    title: 'Registered Customer',
    description: 'Self-service booking access only. Can view and manage their own booking records.',
    canDelete: false,
    canExport: false,
    canManageAll: false,
    allowedTables: ["appointments", "services"],
    scopeOwnRecordsOnly: true,
    userEmail: 'customer@veloce.ai',
    customerId: 101
  }
};

function RBACMatrixModal({ isOpen, onClose, currentRole, onSelectRole }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <span className="text-xl">🔐</span>
            <div>
              <h3 className="text-sm font-bold text-white">Multi-Role RBAC Access Control Matrix</h3>
              <p className="text-[11px] text-slate-400">Security gates and row-level data scoping rules</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-lg">✕</button>
        </div>

        <div className="space-y-3">
          {Object.values(RBAC_ROLES).map((r) => (
            <div
              key={r.id}
              onClick={() => { onSelectRole(r.id); onClose(); }}
              className={`p-4 rounded-2xl border transition cursor-pointer ${
                currentRole === r.id 
                  ? 'bg-sky-950/40 border-sky-500/60 ring-1 ring-sky-500/30' 
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${r.badgeClass}`}>
                    {r.badge}
                  </span>
                  <span className="text-xs font-bold text-white">{r.name}</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">{r.userEmail}</span>
              </div>
              <p className="text-[11px] text-slate-300 mb-2">{r.description}</p>
              <div className="flex items-center flex-wrap gap-2 text-[10px] font-mono">
                <span className={`px-2 py-0.5 rounded ${r.canDelete ? 'bg-emerald-950/60 text-emerald-400' : 'bg-rose-950/60 text-rose-400'}`}>
                  {r.canDelete ? '✅ Can Delete' : '❌ No Deletion'}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {r.allowedTables ? `Modules: ${r.allowedTables.join(', ')}` : 'Modules: All Available'}
                </span>
                {r.scopeOwnRecordsOnly && (
                  <span className="px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-500/30">
                    🔒 Row-Level: Own Records Only
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold">
            Close Matrix
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
const ENTITIES = [{"name": "Role", "table": "roles", "columns": [["name", "string", "System Administrator"], ["slug", "string", "admin"], ["description", "string", "Full universal access to all tables, staff, and system settings"], ["permissions", "string", "Full Access (*)"], ["status", "string", "Active"]]}, {"name": "User", "table": "users", "columns": [["name", "string", "System Admin"], ["email", "string", "admin@saloon.com"], ["role", "string", "admin"], ["status", "string", "Active"]]}, {"name": "OneUse", "table": "one_uses", "columns": [["oneuse_title", "string", "Standard OneUse Entry A"], ["quantity", "integer", "10"], ["assigned_person", "string", "Sarah Jenkins"], ["description", "text", "Detailed operational records and verified attributes for OneUse."], ["target_date", "date", "2026-12-01"], ["status", "string", "Active"]]}];
export default function App() {
  const [showRBACModal, setShowRBACModal] = useState(false);
  return <div>App
      <RBACMatrixModal
        isOpen={showRBACModal}
        onClose={() => setShowRBACModal(false)}
        currentRole={activeRole}
        onSelectRole={(r) => handleRoleChange(r)}
      />
</div>;
}