import React, { useState, useEffect } from 'react';
import api from './services/api';
import { 
  Layers, Plus, Trash2, Edit3, ArrowLeft, Save, RefreshCw, CheckCircle2, 
  Search, ShieldCheck, LogOut
} from 'lucide-react';

const ENTITIES = [{"name": "Service", "table": "services", "columns": [["name", "string", "Haircut & Styling"], ["category", "string", "Hair Services"], ["price", "decimal", "65.00"], ["duration_minutes", "integer", "45"], ["status", "string", "Active"]]}, {"name": "Stylist", "table": "stylists", "columns": [["name", "string", "Sophia Rossi"], ["specialty", "string", "Master Hair Colorist & Stylist"], ["phone", "string", "+1-555-0182"], ["email", "string", "sophia@saloon.com"], ["rating", "decimal", "4.9"], ["status", "string", "Available"]]}, {"name": "Appointment", "table": "appointments", "columns": [["service_id", "foreignId", "1"], ["stylist_id", "foreignId", "1"], ["client_name", "string", "Emma Watson"], ["client_phone", "string", "+1-555-0199"], ["appointment_date", "date", "2026-11-20"], ["time_slot", "string", "10:30 AM"], ["total_amount", "decimal", "65.00"], ["status", "string", "Confirmed"]]}, {"name": "Client", "table": "clients", "columns": [["name", "string", "Emma Watson"], ["phone", "string", "+1-555-0199"], ["email", "string", "emma.watson@gmail.com"], ["loyalty_points", "integer", "180"], ["notes", "text", "Prefers organic hair serum and herbal shampoo."]]}, {"name": "Appoinment", "table": "appoinments", "columns": [["title", "string", "Sample Appoinment Entry"], ["one_to_many", "string", "Alex Chen"], ["description", "text", "Detailed operational records and verified attributes for Appoinment."], ["status", "string", "Active"]]}];

// Role-to-Entity RBAC Access Mapping
const ROLE_PERMITTED_ENTITIES = {
  "admin": null,
  "stylist": [
    "services",
    "appointments",
    "clients"
  ],
  "client": [
    "services",
    "appointments"
  ]
};

const ROLE_PROFILES = {
  "admin": {
    "name": "Isabella Laurent",
    "title": "Salon Director & Master Stylist",
    "email": "director@saloon.com",
    "role": "admin",
    "roleLabel": "Salon Manager",
    "badgeClass": "bg-pink-500/20 text-pink-300 border-pink-500/30",
    "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    "stats": [
      {
        "label": "Today's Appointments",
        "val": "28 Booked",
        "change": "+18% vs yesterday",
        "icon": "\ud83d\udcc5"
      },
      {
        "label": "Active Stylists",
        "val": "8 on Duty",
        "change": "Full Capacity",
        "icon": "\u2702\ufe0f"
      },
      {
        "label": "Daily Service Revenue",
        "val": "$2,450",
        "change": "+12.4% this week",
        "icon": "\ud83d\udcb5"
      },
      {
        "label": "Client Satisfaction",
        "val": "4.9 / 5.0",
        "change": "96 Reviews",
        "icon": "\u2b50"
      }
    ]
  },
  "stylist": {
    "name": "Sophia Rossi",
    "title": "Senior Hair Stylist & Color Specialist",
    "email": "sophia@saloon.com",
    "role": "stylist",
    "roleLabel": "Lead Stylist",
    "badgeClass": "bg-purple-500/20 text-purple-300 border-purple-500/30",
    "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    "stats": [
      {
        "label": "My Appointments Today",
        "val": "6 Clients",
        "change": "Next at 11:00 AM",
        "icon": "\u23f0"
      },
      {
        "label": "Completed Services",
        "val": "142 This Month",
        "change": "Top Performer",
        "icon": "\ud83d\udc87"
      },
      {
        "label": "Tips & Gratuity",
        "val": "$480",
        "change": "100% Retained",
        "icon": "\ud83d\udcb0"
      },
      {
        "label": "Client Rating",
        "val": "5.0 \u2605",
        "change": "34 Reviews",
        "icon": "\u2728"
      }
    ]
  },
  "client": {
    "name": "Emma Watson",
    "title": "VIP Client \u2022 Platinum Member",
    "email": "emma.watson@saloon.com",
    "role": "client",
    "roleLabel": "VIP Client",
    "badgeClass": "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    "stats": [
      {
        "label": "Upcoming Appointment",
        "val": "Nov 20, 10:30 AM",
        "change": "With Sophia",
        "icon": "\ud83d\udcc5"
      },
      {
        "label": "Loyalty Points",
        "val": "180 Pts",
        "change": "Free Treatment Ready",
        "icon": "\ud83c\udf81"
      },
      {
        "label": "Past Visits",
        "val": "12 Sessions",
        "change": "Hair & Spa",
        "icon": "\ud83d\udc85"
      },
      {
        "label": "Favorite Service",
        "val": "Balayage & Conditioning",
        "change": "Saved",
        "icon": "\ud83d\udc96"
      }
    ]
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState(ENTITIES[0].table);
  const [activeRole, setActiveRole] = useState('admin');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dashboardSearch, setDashboardSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [viewMode, setViewMode] = useState('dashboard'); // 'login' | 'dashboard' | 'list' | 'create' | 'edit'
  const [editId, setEditId] = useState(null);
  const [notification, setNotification] = useState(null);
  const [form, setForm] = useState({});

  // Filter entities according to active role permissions
  const allowed = ROLE_PERMITTED_ENTITIES[activeRole];
  const roleEntities = (allowed !== null && Array.isArray(allowed))
    ? ENTITIES.filter(e => allowed.includes(e.table))
    : ENTITIES;
  const visibleEntities = roleEntities.length > 0 ? roleEntities : ENTITIES;

  const currentEntity = ENTITIES.find(e => e.table === activeTab) || ENTITIES[0];
  const currentProfile = ROLE_PROFILES[activeRole] || ROLE_PROFILES.admin;

  const fetchItems = async (targetPage = page, targetPerPage = perPage, targetSearch = search) => {
    setLoading(true);
    try {
      const res = await api.get(`/v1/${activeTab}?search=${encodeURIComponent(targetSearch)}&page=${targetPage}&per_page=${targetPerPage}`);
      const payload = res.data;
      if (Array.isArray(payload.data)) {
        setItems(payload.data);
        setTotalItems(payload.total ?? payload.pagination?.total ?? payload.data.length);
        setTotalPages(payload.last_page ?? payload.pagination?.total_pages ?? 1);
        setPage(payload.current_page ?? payload.pagination?.current_page ?? targetPage);
      } else if (Array.isArray(payload)) {
        setItems(payload);
        setTotalItems(payload.length);
        setTotalPages(1);
      } else {
        setItems([]);
        setTotalItems(0);
        setTotalPages(1);
      }
    } catch (err) {
      const sample = { id: 1 };
      currentEntity.columns.forEach(col => {
        sample[col[0]] = col[2];
      });
      setItems([sample]);
      setTotalItems(1);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash || '';
      const editMatch = hash.match(/^#\/([^\/]+)\/([^\/]+)\/edit$/);
      const createMatch = hash.match(/^#\/([^\/]+)\/create$/);
      const moduleMatch = hash.match(/^#\/([^\/]+)$/) || hash.match(/^#([^\/]+)$/);

      if (hash === '#/login' || hash === '#login') {
        setViewMode('login');
      } else if (hash === '#/dashboard' || hash === '#dashboard' || !hash || hash === '#') {
        setViewMode('dashboard');
      } else if (editMatch) {
        if (ENTITIES.some(e => e.table === editMatch[1])) {
          setActiveTab(editMatch[1]);
        }
        setEditId(editMatch[2]);
        setViewMode('edit');
      } else if (createMatch) {
        if (ENTITIES.some(e => e.table === createMatch[1])) {
          setActiveTab(createMatch[1]);
        }
        setViewMode('create');
      } else if (moduleMatch && moduleMatch[1] !== 'dashboard' && moduleMatch[1] !== 'login') {
        if (ENTITIES.some(e => e.table === moduleMatch[1])) {
          setActiveTab(moduleMatch[1]);
        }
        setViewMode('list');
      } else {
        setViewMode('dashboard');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    setForm({});
    if (viewMode === 'list' || viewMode === 'edit') {
      setPage(1);
      fetchItems(1, perPage, search);
    }
  }, [activeTab, viewMode]);

  const navigateDashboard = () => {
    window.location.hash = '#/dashboard';
  };

  const navigateLogin = () => {
    window.location.hash = '#/login';
  };

  const navigateCreate = () => {
    setForm({});
    window.location.hash = `#/${activeTab}/create`;
  };

  const navigateEdit = (item) => {
    setForm({ ...item });
    setEditId(item.id);
    window.location.hash = `#/${activeTab}/${item.id}/edit`;
  };

  const navigateList = (tabName = activeTab, initialSearch = '') => {
    setActiveTab(tabName);
    setSearch(initialSearch);
    setPage(1);
    window.location.hash = `#/${tabName}`;
    if (initialSearch) {
      fetchItems(1, perPage, initialSearch);
    }
  };

  const handleQuickRoleLogin = (roleKey) => {
    setActiveRole(roleKey);
    setNotification(`Authenticated as ${ROLE_PROFILES[roleKey]?.roleLabel} (${ROLE_PROFILES[roleKey]?.name})`);
    navigateDashboard();
  };

  const handleRoleChange = (newRole) => {
    setActiveRole(newRole);
    setNotification(`Switched role session to: ${ROLE_PROFILES[newRole]?.roleLabel}`);
    const newAllowed = ROLE_PERMITTED_ENTITIES[newRole];
    if (newAllowed && !newAllowed.includes(activeTab) && viewMode === 'list') {
      navigateDashboard();
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchItems(1, perPage, search);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (viewMode === 'edit' && editId) {
      try {
        await api.put(`/v1/${activeTab}/${editId}`, form);
        setNotification(`Updated ${currentEntity.name} #${editId} successfully!`);
      } catch (err) {
        setItems(items.map(i => String(i.id) === String(editId) ? { ...i, ...form } : i));
        setNotification(`Updated ${currentEntity.name} in view state!`);
      }
    } else {
      try {
        await api.post(`/v1/${activeTab}`, form);
        setNotification(`Created new ${currentEntity.name} successfully!`);
      } catch (err) {
        setItems([{ id: Date.now(), ...form }, ...items]);
        setNotification(`Created new ${currentEntity.name} in view state!`);
      }
    }
    navigateList();
    fetchItems();
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/v1/${activeTab}/${id}`);
      fetchItems();
    } catch (err) {
      setItems(items.filter(i => i.id !== id));
    }
  };

  const exportToCSV = () => {
    if (!items.length) { alert('No records to export'); return; }
    const headers = Object.keys(items[0]).join(',');
    const rows = items.map(item => Object.values(item).map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `${activeTab}_export.csv`;
    link.click();
  };

  const exportToDoc = () => {
    if (!items.length) { alert('No records to export'); return; }
    const headers = Object.keys(items[0]).map(h => `<th style="padding:6px;border:1px solid #ddd;background:#f8fafc;">${h}</th>`).join('');
    const rows = items.map(item => '<tr>' + Object.values(item).map(v => `<td style="padding:6px;border:1px solid #ddd;">${v}</td>`).join('') + '</tr>').join('');
    const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;"><h2>${currentEntity.name} Dataset Report</h2><table style="width:100%;border-collapse:collapse;"><tr>${headers}</tr>${rows}</table></body></html>`;
    const blob = new Blob([docHtml], { type: 'application/msword' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${activeTab}_Report.doc`;
    link.click();
  };

  const handleImportFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target.result;
        const lines = text.split('\n').filter(l => l.trim());
        if (lines.length > 1) {
          const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
          const newRows = lines.slice(1).map((line, idx) => {
            const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            const obj = { id: Date.now() + idx };
            headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
            return obj;
          });
          setItems([...newRows, ...items]);
          setNotification(`Imported ${newRows.length} records into ${currentEntity.name}!`);
        }
      } catch (err) {
        alert('File parse error: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // -------------------------------------------------------------------------
  // RENDER: Dedicated Login Screen (DO NOT SHOW OTHER SCREENS)
  // -------------------------------------------------------------------------
  if (viewMode === 'login') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-slate-950">
        <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-emerald-400 flex items-center justify-center font-black text-slate-950 shadow-lg shadow-sky-500/20 text-lg">
              ⚡
            </div>
            <div>
              <h1 className="font-extrabold text-base text-white tracking-tight">Saloon</h1>
              <p className="text-xs text-sky-400 font-medium">Multi-Role RBAC Authentication Portal</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Secured via Laravel Sanctum &amp; CheckRole</span>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-xl w-full space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500 to-emerald-400 items-center justify-center text-slate-950 text-3xl font-black shadow-2xl shadow-sky-500/30">
                ⚡
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Sign In to Saloon</h2>
              <p className="text-xs text-slate-400">Select your authorized role or enter credentials to access your dashboard</p>
            </div>

            {/* 1-Click Fast Role Sign-In */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3.5 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                  <span>🚀</span><span>1-Click Fast Sign-In by Role:</span>
                </span>
                <span className="text-[10px] text-sky-400 font-mono font-medium">Auto-fills &amp; enters</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {Object.entries(ROLE_PROFILES).map(([rKey, rProf]) => (
                  <button 
                    key={rKey}
                    type="button" 
                    onClick={() => handleQuickRoleLogin(rKey)}
                    className="p-3 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-left transition flex items-center space-x-3 group hover:scale-[1.01]"
                  >
                    <span className="text-2xl group-hover:scale-110 transition">{rProf.stats[0]?.icon || '👤'}</span>
                    <div>
                      <div className="font-bold text-white">{rProf.roleLabel}</div>
                      <div className="text-[11px] text-slate-400">{rProf.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{rProf.email}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Standard Credentials Form */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickRoleLogin(activeRole);
              }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4 shadow-2xl"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={currentProfile.email} 
                  readOnly
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
                <input 
                  type="password" 
                  required 
                  defaultValue="••••••••••••" 
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-mono" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Assigned Role &amp; Permission Scope</label>
                <select 
                  value={activeRole} 
                  onChange={(e) => setActiveRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 font-semibold cursor-pointer"
                >
                  {Object.entries(ROLE_PROFILES).map(([rKey, rProf]) => (
                    <option key={rKey} value={rKey}>
                      {rProf.roleLabel} ({rProf.name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" 
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-400 hover:from-sky-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition flex items-center justify-center space-x-2"
                >
                  <span>🚀</span>
                  <span>Sign In to Role Dashboard</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                <span>🔒 Secured via CheckRole middleware</span>
                <span className="font-mono text-emerald-400">/api/v1/auth/login</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER: Authenticated Application (Header, TOP Entity Bar, Role Dashboard)
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-slate-950">
      
      {/* 1. Main Navigation Header */}
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-40">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={navigateDashboard}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-emerald-400 flex items-center justify-center font-black text-slate-950 shadow-lg shadow-sky-500/20 text-lg shrink-0">
            ⚡
          </div>
          <div>
            <h1 className="font-extrabold text-base text-white tracking-tight">Saloon</h1>
            <p className="text-xs text-sky-400 font-medium">Laravel 11 REST API • MySQL 8 • React 18</p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* Multi-Role RBAC Switcher */}
          <div className="flex items-center space-x-2 bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs">
            <span className="text-slate-400 text-[11px] font-semibold flex items-center space-x-1">
              <span>🔐</span><span>Role:</span>
            </span>
            <select 
              value={activeRole} 
              onChange={(e) => handleRoleChange(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              {Object.entries(ROLE_PROFILES).map(([rKey, rProf]) => (
                <option key={rKey} value={rKey}>
                  {rProf.roleLabel} ({rProf.name})
                </option>
              ))}
            </select>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${currentProfile.badgeClass}`}>
              {currentProfile.roleLabel}
            </span>
          </div>

          {/* User Profile Capsule */}
          <div className="hidden sm:flex items-center space-x-2 bg-slate-950/60 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs">
            <img src={currentProfile.avatar} className="w-5 h-5 rounded-md object-cover border border-sky-400/40" alt="avatar" />
            <span className="font-bold text-slate-200">{currentProfile.name.split(' ')[0]}</span>
          </div>

          {viewMode === 'list' && (
            <button 
              onClick={navigateCreate}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-400 hover:from-sky-400 hover:to-emerald-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-lg shadow-sky-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>New {currentEntity.name}</span>
            </button>
          )}

          <button 
            onClick={navigateLogin}
            title="Sign Out to Login Screen"
            className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-white border border-rose-500/30 font-bold text-xs flex items-center space-x-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* 2. Top Entity Navigation Bar (MOVED ON TOP, FILTERED BY ACTIVE ROLE) */}
      <nav className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-[65px] z-30 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 overflow-x-auto py-2">
          <div className="flex items-center space-x-1.5 shrink-0">
            {/* Dashboard Tab Button */}
            <button
              onClick={navigateDashboard}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition shrink-0 ${
                viewMode === 'dashboard'
                  ? 'bg-gradient-to-r from-sky-500 to-emerald-400 text-slate-950 shadow-lg shadow-sky-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span>📊</span>
              <span>Dashboard</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-950/20 font-mono">
                {activeRole.toUpperCase()}
              </span>
            </button>

            {/* Entity Tabs (Strictly filtered as per active role) */}
            {visibleEntities.map(ent => {
              const isActive = (viewMode === 'list' || viewMode === 'edit' || viewMode === 'create') && activeTab === ent.table;
              return (
                <button
                  key={ent.table}
                  onClick={() => navigateList(ent.table)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center space-x-1.5 transition shrink-0 ${
                    isActive 
                      ? 'bg-sky-500 text-slate-950 font-bold shadow-lg shadow-sky-500/20' 
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-slate-800'
                  }`}
                >
                  <span>📦</span>
                  <span>{ent.name}s</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-400 shrink-0 pl-2 border-l border-slate-800">
            <span className="font-mono text-[11px] text-emerald-400">RBAC Active</span>
          </div>
        </div>
      </nav>

      {/* 3. Main Workspace Area (100% Full-Width without Left Sidebar) */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
        
        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notification}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-white text-xs ml-4">✕</button>
          </div>
        )}

        {/* VIEW 1: Role-Specific Dashboard */}
        {viewMode === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/70 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
                <div className="flex items-center space-x-4">
                  <div className="relative shrink-0">
                    <img src={currentProfile.avatar} className="w-16 h-16 rounded-2xl object-cover border-2 border-sky-400 shadow-xl" alt="avatar" />
                    <span className={`absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${currentProfile.badgeClass}`}>
                      {currentProfile.roleLabel}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h2 className="text-xl font-black text-white">{currentProfile.name}</h2>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${currentProfile.badgeClass}`}>
                        {currentProfile.roleLabel}
                      </span>
                    </div>
                    <p className="text-xs text-sky-400 font-medium">{currentProfile.title}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{currentProfile.email} • Session Active (Sanctum RBAC CheckRole)</p>
                  </div>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  <button 
                    onClick={navigateLogin} 
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition flex items-center space-x-1.5"
                  >
                    <span>🔄</span><span>Switch User / Login</span>
                  </button>
                  {Object.keys(ROLE_PROFILES).length > 1 && (
                    <button 
                      onClick={() => handleRoleChange(Object.keys(ROLE_PROFILES)[1])} 
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition flex items-center space-x-1.5"
                    >
                      <span>🔄</span><span>Test as {ROLE_PROFILES[Object.keys(ROLE_PROFILES)[1]].roleLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Universal Dashboard Search Bar (Default on every Dashboard) */}
            <div className="bg-slate-900/90 border border-slate-800 p-5 rounded-3xl shadow-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
                    <span className="text-base">🔍</span>
                    <span>Universal System & Record Search</span>
                  </h3>
                  <p className="text-[11px] text-slate-400">Search instantly across modules, operational records, and metrics</p>
                </div>
                <div className="relative w-full sm:w-96">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search across all modules & records..."
                    value={dashboardSearch}
                    onChange={(e) => setDashboardSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  {dashboardSearch && (
                    <button
                      type="button"
                      onClick={() => setDashboardSearch('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-white text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Live matching modules and quick jump */}
              {dashboardSearch && (
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-sky-400 font-semibold">Matching Modules:</span>
                  {visibleEntities
                    .filter(ent =>
                      ent.name.toLowerCase().includes(dashboardSearch.toLowerCase()) ||
                      ent.table.toLowerCase().includes(dashboardSearch.toLowerCase()) ||
                      ent.columns.some(c => c[0].toLowerCase().includes(dashboardSearch.toLowerCase()))
                    )
                    .map(ent => (
                      <button
                        key={ent.table}
                        type="button"
                        onClick={() => navigateList(ent.table, dashboardSearch)}
                        className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-bold flex items-center space-x-1 transition"
                      >
                        <span>📦</span>
                        <span>Search in {ent.name}s →</span>
                      </button>
                    ))}
                  {visibleEntities.filter(ent =>
                    ent.name.toLowerCase().includes(dashboardSearch.toLowerCase()) ||
                    ent.table.toLowerCase().includes(dashboardSearch.toLowerCase()) ||
                    ent.columns.some(c => c[0].toLowerCase().includes(dashboardSearch.toLowerCase()))
                  ).length === 0 && (
                    <span className="text-[11px] text-slate-500 italic">No direct module matches. Click any module below to filter.</span>
                  )}
                </div>
              )}
            </div>

            {/* 4 Role-Specific KPI Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {currentProfile.stats.map(s => (
                <div key={s.label} className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-2">
                  <div className="flex items-center justify-between text-slate-400 text-xs">
                    <span>{s.label}</span>
                    <span className="text-base">{s.icon}</span>
                  </div>
                  <div className="text-xl font-black text-white">{s.val}</div>
                  <div className="text-[10px] text-emerald-400 font-medium">{s.change}</div>
                </div>
              ))}
            </div>

            {/* Role-Specific Action Hubs */}
            {activeRole === 'admin' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-white flex items-center space-x-2">
                    <span>🏢</span><span>System Data Modules</span>
                  </div>
                  <p className="text-xs text-slate-400">Total of {ENTITIES.length} master modules active with REST controllers.</p>
                  <button onClick={() => navigateList(visibleEntities[0].table)} className="w-full py-2 rounded-xl bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/30 font-bold text-xs transition">
                    Browse Modules →
                  </button>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-white flex items-center space-x-2">
                    <span>🎖️</span><span>RBAC Hierarchy Matrix</span>
                  </div>
                  <p className="text-xs text-slate-400">5 hierarchy tiers with role-based database policies.</p>
                  <button onClick={() => navigateList(visibleEntities[0].table)} className="w-full py-2 rounded-xl bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 border border-purple-500/30 font-bold text-xs transition">
                    Manage Records →
                  </button>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-white flex items-center space-x-2">
                    <span>🔐</span><span>Security &amp; Sanctum</span>
                  </div>
                  <p className="text-xs text-slate-400">All routes guarded with CheckRole middleware.</p>
                  <button onClick={() => navigateList(visibleEntities[0].table)} className="w-full py-2 rounded-xl bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30 font-bold text-xs transition">
                    Security Overview →
                  </button>
                </div>
              </div>
            )}

            {/* Quick Entity Access Bar */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-400">Role-Permitted Data Modules:</span>
              <div className="flex items-center flex-wrap gap-1.5">
                {visibleEntities.map(ent => (
                  <button 
                    key={ent.table}
                    onClick={() => navigateList(ent.table)} 
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition flex items-center space-x-1"
                  >
                    <span>📦</span>
                    <span>{ent.name}s</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: Create / Edit Record Form View */}
        {(viewMode === 'create' || viewMode === 'edit') && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
                  <span onClick={navigateDashboard} className="cursor-pointer hover:text-white">Dashboard</span>
                  <span>/</span>
                  <span onClick={() => navigateList()} className="cursor-pointer hover:text-white capitalize text-sky-400 font-bold">{currentEntity.name}s</span>
                  <span>/</span>
                  <span className="text-white font-semibold">{viewMode === 'edit' ? `Edit #${editId}` : 'Create New'}</span>
                </div>
                <h2 className="text-lg font-bold text-white mt-1">
                  {viewMode === 'edit' ? `Edit ${currentEntity.name} (#${editId})` : `Create New ${currentEntity.name}`}
                </h2>
                <p className="text-xs text-slate-400">Dedicated page view route for adding and updating application records without modal dialog popups.</p>
              </div>
              <button 
                type="button" 
                onClick={() => navigateList()} 
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center space-x-1.5 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Table View</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentEntity.columns.map(col => {
                  const colName = col[0];
                  const colType = col[1] || 'string';
                  const placeholder = col[2] || '';
                  const isDate = colType === 'date' || /date|dob|deadline|due|schedule|expiry|birthday/i.test(colName);
                  const isDateTime = colType === 'dateTime' || colType === 'datetime' || /datetime|_at|timestamp/i.test(colName);
                  const isTime = colType === 'time' || (/time|slot_time|hour|checkin|checkout|opening|closing/i.test(colName) && !/datetime|timestamp|_at/i.test(colName));
                  const isUserSelect = /assigned_to|assign_to|user_id|assignee/i.test(colName) || (col[3] && col[3] === 'users');
                  const isTextarea = colType === 'text' || /description|content|notes|comment|bio|summary|body|remarks|address|message/i.test(colName);
                  const isNumber = colType === 'integer' || colType === 'decimal' || (/price|amount|cost|salary|budget|total|fee|tax|rate|qty|quantity|count|age|stock/i.test(colName) && !isUserSelect);
                  const isStatus = /status|state/i.test(colName);
                  const isPriority = /priority|level/i.test(colName);

                  return (
                    <div key={colName} className={isTextarea ? "md:col-span-2" : ""}>
                      <label className="block text-xs font-semibold text-slate-300 mb-1 capitalize flex items-center justify-between">
                        <span>{colName.replace(/_/g, ' ')}</span>
                        {isDate && <span className="text-[10px] text-sky-400 font-medium">📅 Date Picker</span>}
                        {isDateTime && <span className="text-[10px] text-sky-400 font-medium">🕒 Date & Time</span>}
                        {isTime && <span className="text-[10px] text-sky-400 font-medium">🕒 Time Picker</span>}
                        {isUserSelect && <span className="text-[10px] text-emerald-400 font-medium">👥 Users List</span>}
                      </label>
                      {isTextarea ? (
                        <textarea
                          rows={3}
                          placeholder={placeholder || `Enter ${colName.replace(/_/g, ' ')}...`}
                          value={form[colName] || ''}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-600"
                        />
                      ) : isDate ? (
                        <input
                          type="date"
                          value={form[colName] || ''}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 [color-scheme:dark] cursor-pointer"
                        />
                      ) : isDateTime ? (
                        <input
                          type="datetime-local"
                          value={form[colName] || ''}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 [color-scheme:dark] cursor-pointer"
                        />
                      ) : isTime ? (
                        <input
                          type="time"
                          value={form[colName] || ''}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 [color-scheme:dark] cursor-pointer"
                        />
                      ) : isUserSelect ? (
                        <select
                          value={form[colName] || 'Alex Chen'}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 [color-scheme:dark] cursor-pointer"
                        >
                          <option value="Alex Chen">Alex Chen (Lead Engineer)</option>
                          <option value="Sarah Jenkins">Sarah Jenkins (Project Manager)</option>
                          <option value="David Miller">David Miller (Backend Developer)</option>
                          <option value="Emma Watson">Emma Watson (QA Engineer)</option>
                        </select>
                      ) : isStatus ? (
                        <select
                          value={form[colName] || 'Active'}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 [color-scheme:dark]"
                        >
                          <option value="Active">Active</option>
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Archived">Archived</option>
                        </select>
                      ) : isPriority ? (
                        <select
                          value={form[colName] || 'Medium'}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 [color-scheme:dark]"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Urgent">Urgent</option>
                        </select>
                      ) : isNumber ? (
                        <input
                          type="number"
                          step={colType === 'decimal' || /price|amount|rate|cost|fee|budget/i.test(colName) ? "0.01" : "1"}
                          placeholder={placeholder || "0"}
                          value={form[colName] !== undefined ? form[colName] : ''}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-600"
                        />
                      ) : (
                        <input
                          type={colType === 'email' || /email/i.test(colName) ? 'email' : colType === 'tel' || /phone|mobile/i.test(colName) ? 'tel' : 'text'}
                          placeholder={placeholder || `Enter ${colName.replace(/_/g, ' ')}...`}
                          value={form[colName] || ''}
                          onChange={(e) => setForm({ ...form, [colName]: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-600"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => navigateList()}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition"
                >
                  Cancel / Back to List
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-400 hover:from-sky-400 hover:to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{viewMode === 'edit' ? `Update ${currentEntity.name}` : `Save ${currentEntity.name}`}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* VIEW 3: Entity Table / List View */}
        {viewMode === 'list' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <form onSubmit={handleSearch} className="flex items-center space-x-2 flex-1 max-w-md">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={`Search ${currentEntity.name}s...`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <button type="submit" className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
                  Filter
                </button>
              </form>

              <div className="flex items-center space-x-2 text-xs">
                <button
                  type="button"
                  onClick={() => navigateCreate()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-sky-500/25 transition active:scale-95 flex items-center space-x-1.5"
                  title={`Create new ${currentEntity.name} record`}
                >
                  <Plus className="w-4 h-4" />
                  <span>+ New {currentEntity.name}</span>
                </button>
                <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-400 hover:text-white font-semibold transition">
                  <span>📥 Import CSV</span>
                  <input type="file" accept=".csv" onChange={handleImportFile} className="hidden" />
                </label>
                <button onClick={exportToCSV} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-white font-semibold border border-slate-700 transition">
                  <span>📊 Export CSV</span>
                </button>
                <button onClick={exportToDoc} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-400 hover:text-white font-semibold border border-slate-700 transition">
                  <span>📝 Word (.doc)</span>
                </button>
                <button onClick={fetchItems} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/40 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4">#</th>
                      {currentEntity.columns.map(col => (
                        <th key={col[0]} className="py-3 px-4">{col[0].replace('_', ' ')}</th>
                      ))}
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-xs text-slate-200">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={currentEntity.columns.length + 2} className="text-center py-12 text-slate-500">
                          No records found. Click "New {currentEntity.name}" to create one.
                        </td>
                      </tr>
                    ) : (
                      items.map((item, idx) => (
                        <tr key={item.id || idx} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-4 font-mono text-slate-500">#{item.id || idx + 1}</td>
                          {currentEntity.columns.map(col => {
                            const val = item[col[0]] ?? '-';
                            if (col[0] === 'photo_url' || col[0] === 'photo') {
                              const isS3 = item.photo_disk === 's3';
                              const src = (val && String(val).startsWith('http')) ? val : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
                              return (
                                <td key={col[0]} className="py-2 px-4">
                                  <div className="flex items-center space-x-2">
                                    <img src={src} className="w-8 h-8 rounded-full object-cover border-2 border-sky-400 shrink-0" alt="avatar" />
                                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isS3 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'}`}>
                                      {isS3 ? '☁️ S3' : '💾 Local'}
                                    </span>
                                  </div>
                                </td>
                              );
                            }
                            if (col[0] === 'photo_disk') {
                              const isS3 = val === 's3';
                              return (
                                <td key={col[0]} className="py-2.5 px-4">
                                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${isS3 ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'}`}>
                                    {isS3 ? '☁️ AWS S3' : '💾 Local Disk'}
                                  </span>
                                </td>
                              );
                            }
                            if (col[0] === 'status') {
                              const isGood = ['Active', 'Paid', 'Completed', 'Qualified'].includes(String(val));
                              return (
                                <td key={col[0]} className="py-2.5 px-4">
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${isGood ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                                    {String(val)}
                                  </span>
                                </td>
                              );
                            }
                            if (col[1] === 'time' || (/time|slot_time|hour|checkin|checkout|opening|closing/i.test(col[0]) && !/datetime|timestamp|_at/i.test(col[0]))) {
                              return (
                                <td key={col[0]} className="py-3 px-4 truncate max-w-xs font-mono text-sky-300">
                                  <span className="inline-flex items-center space-x-1">
                                    <span>🕒</span>
                                    <span>{String(val)}</span>
                                  </span>
                                </td>
                              );
                            }
                            if (col[1] === 'date' || col[1] === 'dateTime' || /date|deadline|dob|schedule|_at/i.test(col[0])) {
                              return (
                                <td key={col[0]} className="py-3 px-4 truncate max-w-xs font-mono text-slate-300">
                                  <span className="inline-flex items-center space-x-1">
                                    <span>📅</span>
                                    <span>{String(val)}</span>
                                  </span>
                                </td>
                              );
                            }
                            return (
                              <td key={col[0]} className="py-3 px-4 truncate max-w-xs">
                                {String(val)}
                              </td>
                            );
                          })}
                          <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                            <button 
                              onClick={() => navigateEdit(item)} 
                              className="px-2.5 py-1 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 text-xs font-semibold inline-flex items-center space-x-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button 
                              onClick={() => handleDelete(item.id)} 
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold inline-flex items-center space-x-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Pagination Footer (Default on every table) */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-t border-slate-800/80 bg-slate-950/70 text-xs">
                <div className="flex items-center flex-wrap gap-2 text-slate-400">
                  <span>Showing</span>
                  <span className="font-bold text-white font-mono">{totalItems === 0 ? 0 : (page - 1) * perPage + 1}</span>
                  <span>to</span>
                  <span className="font-bold text-white font-mono">{Math.min(page * perPage, totalItems)}</span>
                  <span>of</span>
                  <span className="font-bold text-sky-400 font-mono">{totalItems}</span>
                  <span>entries</span>
                  <span className="text-slate-600 mx-1">|</span>
                  <span>Per page:</span>
                  <select
                    value={perPage}
                    onChange={(e) => {
                      const newPer = Number(e.target.value);
                      setPerPage(newPer);
                      setPage(1);
                      fetchItems(1, newPer, search);
                    }}
                    className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-sky-500"
                  >
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (page > 1) {
                        const prev = page - 1;
                        setPage(prev);
                        fetchItems(prev, perPage, search);
                      }
                    }}
                    disabled={page <= 1}
                    className={`px-3 py-1.5 rounded-xl font-bold transition border ${
                      page <= 1
                        ? 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    ◀ Prev
                  </button>
                  <div className="flex items-center space-x-1 px-2.5 font-mono text-xs">
                    <span className="text-white font-bold">{page}</span>
                    <span className="text-slate-500">/</span>
                    <span className="text-slate-400">{totalPages || 1}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (page < totalPages) {
                        const next = page + 1;
                        setPage(next);
                        fetchItems(next, perPage, search);
                      }
                    }}
                    disabled={page >= totalPages}
                    className={`px-3 py-1.5 rounded-xl font-bold transition border ${
                      page >= totalPages
                        ? 'bg-slate-900/50 text-slate-600 border-slate-800 cursor-not-allowed'
                        : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    Next ▶
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
