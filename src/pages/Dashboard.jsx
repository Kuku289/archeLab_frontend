// ====================================================================
// Dashboard Page — ArcheLab
// Refined editorial aesthetic · Teal + Gold palette
// ====================================================================
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getUserProjects, createProject, deleteProject } from '../services/researchService';
import { logout, getStoredUser } from '../services/authService';

// ── Palette ────────────────────────────────────────────────────────────────────
const C = {
  teal:      '#1a5f7a',
  tealDark:  '#134e5e',
  tealLight: '#2a7a94',
  tealBg:    '#f0f7fa',
  tealMid:   '#e0eff5',
  gold:      '#d4a574',
  goldLight: '#e6c9a8',
  goldBg:    '#fdf6ee',
  goldDark:  '#b89464',
  ink:       '#1a2332',
  muted:     '#64748b',
  border:    '#e2e8f0',
};

// ── Industry icon map ──────────────────────────────────────────────────────────
const INDUSTRY_ICONS = {
  'Technology':          '💻',
  'E-commerce':          '🛒',
  'Food & Beverage':     '🍽️',
  'Health & Wellness':   '🏥',
  'Education':           '📚',
  'Financial Services':  '💳',
  'Transportation':      '🚗',
  'Real Estate':         '🏠',
  'Entertainment':       '🎬',
  'Agriculture':         '🌱',
  'Fashion':             '👗',
  'Tourism':             '✈️',
  'Other':               '💼',
};

const INDUSTRIES = Object.keys(INDUSTRY_ICONS);

// ── Status config ──────────────────────────────────────────────────────────────
const statusConfig = {
  completed: { label: 'Completed', dot: '#10b981', bg: '#f0fdf4', text: '#065f46' },
  analyzing: { label: 'Analysing', dot: '#f59e0b', bg: '#fffbeb', text: '#92400e' },
  pending:   { label: 'Pending',   dot: '#94a3b8', bg: '#f8fafc', text: '#475569' },
  failed:    { label: 'Failed',    dot: '#ef4444', bg: '#fff1f2', text: '#9f1239' },
};

// ── Helpers ────────────────────────────────────────────────────────────────────
const relativeDate = (d) => {
  const diff = Date.now() - new Date(d);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7)  return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

// ── Inline styles ──────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  .dash-root { font-family: 'DM Sans', sans-serif; }
  .dash-root h1, .dash-root h2, .dash-root .display { font-family: 'Playfair Display', serif; }

  .project-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .project-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 40px rgba(26,95,122,0.12);
  }

  .nav-link {
    position: relative;
    color: ${C.muted};
    font-size: 0.875rem;
    font-weight: 500;
    padding: 6px 4px;
    text-decoration: none;
    transition: color 0.15s;
  }
  .nav-link::after {
    content: '';
    position: absolute;
    bottom: -2px; left: 0; right: 0;
    height: 2px;
    background: ${C.gold};
    transform: scaleX(0);
    transition: transform 0.2s ease;
    border-radius: 1px;
  }
  .nav-link:hover { color: ${C.teal}; }
  .nav-link:hover::after { transform: scaleX(1); }

  .form-input {
    width: 100%;
    padding: 11px 14px;
    border: 1.5px solid ${C.border};
    border-radius: 10px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    color: ${C.ink};
    background: #fff;
    transition: border-color 0.15s, box-shadow 0.15s;
    outline: none;
  }
  .form-input:focus {
    border-color: ${C.teal};
    box-shadow: 0 0 0 3px ${C.tealBg};
  }
  .form-input::placeholder { color: #94a3b8; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .fade-up { animation: fadeUp 0.4s ease both; }
  .fade-up-1 { animation-delay: 0.05s; }
  .fade-up-2 { animation-delay: 0.10s; }
  .fade-up-3 { animation-delay: 0.15s; }
  .fade-up-4 { animation-delay: 0.20s; }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .spin { animation: spin 0.8s linear infinite; }

  .modal-overlay {
    animation: fadeIn 0.15s ease;
  }
  .modal-box {
    animation: scaleIn 0.2s ease;
  }
  @keyframes fadeIn {
    from { opacity: 0; } to { opacity: 1; }
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.96) translateY(8px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }

  .delete-btn { opacity: 0; transition: opacity 0.15s; }
  .project-card:hover .delete-btn { opacity: 1; }

  .tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 0.72rem;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 20px;
    letter-spacing: 0.01em;
  }
`;

// ══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const Dashboard = () => {
  const navigate  = useNavigate();
  const [projects, setProjects]             = useState([]);
  const [loading, setLoading]               = useState(true);
  const [showForm, setShowForm]             = useState(false);
  const [user, setUser]                     = useState(null);
  const [submitting, setSubmitting]         = useState(false);
  const [formError, setFormError]           = useState('');
  const [deleteConfirm, setDeleteConfirm]   = useState(null); // projectId pending delete
  const [searchQuery, setSearchQuery]       = useState('');
  const [filterIndustry, setFilterIndustry] = useState('');
  const [formData, setFormData] = useState({
    businessIdea: '', industry: '', targetMarket: '', location: 'Ghana',
  });

  useEffect(() => {
    setUser(getStoredUser());
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await getUserProjects();
      if (res.success) setProjects(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) =>
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const res = await createProject(formData);
      if (res.success) {
        await fetchProjects();
        setFormData({ businessIdea: '', industry: '', targetMarket: '', location: 'Ghana' });
        setShowForm(false);
        navigate(`/results/${res.data._id}`);
      }
    } catch (err) {
      setFormError(err.error || 'Failed to create project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteProject(deleteConfirm);
      await fetchProjects();
    } catch {
      alert('Failed to delete project.');
    } finally {
      setDeleteConfirm(null);
    }
  };

  // Filtered projects
  const filtered = projects.filter(p => {
    const matchSearch = !searchQuery ||
      p.businessIdea.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.targetMarket.toLowerCase().includes(searchQuery.toLowerCase());
    const matchIndustry = !filterIndustry || p.industry === filterIndustry;
    return matchSearch && matchIndustry;
  });

  // Stats
  const completed  = projects.filter(p => p.status === 'completed').length;
  const industries = [...new Set(projects.map(p => p.industry))].length;

  return (
    <>
      <style>{styles}</style>
      <div className="dash-root min-h-screen" style={{ background: `linear-gradient(160deg, ${C.tealBg} 0%, #f8fafc 50%, ${C.goldBg} 100%)` }}>

        {/* ── Navbar ──────────────────────────────────────────────────── */}
        <nav style={{ background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderBottom: `1px solid ${C.border}`, position: 'sticky', top: 0, zIndex: 40 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

            {/* Left — Logo + nav links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              <img src="/logo.png" alt="ArcheLab" style={{ height: 36, width: 'auto', objectFit: 'contain' }} />
              <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                <Link to="/forum"   className="nav-link">Forum</Link>
                <Link to="/mentors" className="nav-link">Mentors</Link>
              </div>
            </div>

            {/* Right — user + actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '0.875rem', color: C.muted }}>
                Hello, <span style={{ fontWeight: 600, color: C.ink }}>{user?.name}</span>
              </span>

              {user?.isAdmin && (
                <button onClick={() => navigate('/admin')}
                  style={{ fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px', borderRadius: 8, border: `1.5px solid ${C.teal}`, color: C.teal, background: 'transparent', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseOver={e => { e.target.style.background = C.teal; e.target.style.color = '#fff'; }}
                  onMouseOut={e => { e.target.style.background = 'transparent'; e.target.style.color = C.teal; }}>
                  ⚙️ Admin
                </button>
              )}

              <button onClick={logout}
                style={{ fontSize: '0.8rem', fontWeight: 600, padding: '6px 14px', borderRadius: 8, border: `1.5px solid #e2e8f0`, color: C.muted, background: 'transparent', cursor: 'pointer', transition: 'all 0.15s' }}
                onMouseOver={e => { e.target.style.borderColor = '#ef4444'; e.target.style.color = '#ef4444'; }}
                onMouseOut={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.color = C.muted; }}>
                Sign out
              </button>
            </div>
          </div>
        </nav>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>

          {/* ── Hero header ─────────────────────────────────────────── */}
          <div className="fade-up" style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', color: C.gold, textTransform: 'uppercase', marginBottom: 6 }}>
                  Research Dashboard
                </p>
                <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', color: C.ink, margin: 0, lineHeight: 1.1 }}>
                  Your Market Research
                </h1>
                <p style={{ color: C.muted, fontSize: '0.95rem', marginTop: 6 }}>
                  {projects.length} {projects.length === 1 ? 'project' : 'projects'} · {completed} completed
                </p>
              </div>

              <button onClick={() => setShowForm(true)}
                className="fade-up fade-up-1"
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 12, background: `linear-gradient(135deg, ${C.teal}, ${C.tealLight})`, color: '#fff', fontWeight: 600, fontSize: '0.9rem', border: 'none', cursor: 'pointer', boxShadow: `0 4px 16px ${C.teal}40`, transition: 'opacity 0.15s, transform 0.15s', fontFamily: 'DM Sans, sans-serif' }}
                onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
                onMouseOut={e => e.currentTarget.style.opacity = '1'}>
                <span style={{ fontSize: '1rem' }}>＋</span> New Project
              </button>
            </div>
          </div>

          {/* ── Stats strip ─────────────────────────────────────────── */}
          {projects.length > 0 && (
            <div className="fade-up fade-up-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'Total Projects',   value: projects.length, icon: '📁', color: C.teal },
                { label: 'Completed',         value: completed,        icon: '✅', color: '#10b981' },
                { label: 'Industries',        value: industries,       icon: '🏭', color: C.gold },
              ].map(stat => (
                <div key={stat.label} style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', border: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: stat.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>
                    {stat.icon}
                  </div>
                  <div>
                    <p style={{ fontSize: '1.6rem', fontWeight: 700, color: stat.color, margin: 0, lineHeight: 1, fontFamily: 'Playfair Display, serif' }}>{stat.value}</p>
                    <p style={{ fontSize: '0.78rem', color: C.muted, margin: '3px 0 0', fontWeight: 500 }}>{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Search + Filter bar ──────────────────────────────────── */}
          {projects.length > 0 && (
            <div className="fade-up fade-up-3" style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.muted, fontSize: '1rem' }}>🔍</span>
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                />
              </div>
              <select
                value={filterIndustry}
                onChange={e => setFilterIndustry(e.target.value)}
                className="form-input"
                style={{ width: 'auto', minWidth: 160 }}>
                <option value="">All Industries</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
          )}

          {/* ── Loading ──────────────────────────────────────────────── */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <div className="spin" style={{ width: 40, height: 40, border: `3px solid ${C.tealBg}`, borderTopColor: C.teal, borderRadius: '50%', display: 'inline-block', marginBottom: 16 }} />
              <p style={{ color: C.muted, fontSize: '0.9rem' }}>Loading your projects…</p>
            </div>
          )}

          {/* ── Empty state ──────────────────────────────────────────── */}
          {!loading && projects.length === 0 && (
            <div className="fade-up" style={{ textAlign: 'center', padding: '80px 24px', background: '#fff', borderRadius: 20, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🔬</div>
              <h2 style={{ color: C.ink, marginBottom: 8, fontFamily: 'Playfair Display, serif' }}>No projects yet</h2>
              <p style={{ color: C.muted, marginBottom: 28, maxWidth: 360, margin: '0 auto 28px', fontSize: '0.95rem', lineHeight: 1.6 }}>
                Start your first market research project and let AI analyse your business idea.
              </p>
              <button onClick={() => setShowForm(true)}
                style={{ padding: '12px 28px', borderRadius: 12, background: `linear-gradient(135deg, ${C.teal}, ${C.tealLight})`, color: '#fff', fontWeight: 600, border: 'none', cursor: 'pointer', fontSize: '0.95rem', fontFamily: 'DM Sans, sans-serif' }}>
                Create First Project
              </button>
            </div>
          )}

          {/* ── No search results ────────────────────────────────────── */}
          {!loading && projects.length > 0 && filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 24px', color: C.muted }}>
              <p style={{ fontSize: '2rem', marginBottom: 8 }}>🔍</p>
              <p style={{ fontWeight: 600, color: C.ink }}>No projects match your search</p>
              <p style={{ fontSize: '0.875rem', marginTop: 4 }}>Try a different keyword or clear the filters</p>
              <button onClick={() => { setSearchQuery(''); setFilterIndustry(''); }}
                style={{ marginTop: 16, padding: '8px 20px', borderRadius: 8, border: `1.5px solid ${C.border}`, background: '#fff', color: C.teal, fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'DM Sans, sans-serif' }}>
                Clear Filters
              </button>
            </div>
          )}

          {/* ── Projects grid ────────────────────────────────────────── */}
          {!loading && filtered.length > 0 && (
            <div className="fade-up fade-up-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {filtered.map((project, idx) => {
                const sc = statusConfig[project.status] || statusConfig.pending;
                const icon = INDUSTRY_ICONS[project.industry] || '💼';
                return (
                  <div key={project._id}
                    className="project-card"
                    onClick={() => navigate(`/results/${project._id}`)}
                    style={{ background: '#fff', borderRadius: 16, border: `1px solid ${C.border}`, overflow: 'hidden', cursor: 'pointer', position: 'relative', animationDelay: `${idx * 0.04}s` }}>

                    {/* Top accent bar */}
                    <div style={{ height: 4, background: `linear-gradient(90deg, ${C.teal}, ${C.gold})` }} />

                    <div style={{ padding: '20px 22px 18px' }}>
                      {/* Header row */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: C.tealBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>
                            {icon}
                          </div>
                          <span className="tag" style={{ background: C.tealBg, color: C.teal }}>
                            {project.industry}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="tag" style={{ background: sc.bg, color: sc.text }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: sc.dot, display: 'inline-block' }} />
                            {sc.label}
                          </span>
                        </div>
                      </div>

                      {/* Business idea */}
                      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: C.ink, margin: '0 0 8px', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {project.businessIdea}
                      </h3>

                      {/* Target market */}
                      <p style={{ fontSize: '0.8rem', color: C.muted, margin: '0 0 16px', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        🎯 {project.targetMarket}
                      </p>

                      {/* AI scores if completed */}
                      {project.status === 'completed' && project.aiInsights && (
                        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                          <div style={{ flex: 1, background: C.tealBg, borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                            <p style={{ fontSize: '1.1rem', fontWeight: 700, color: C.teal, margin: 0 }}>
                              {project.aiInsights.successProbability || 0}%
                            </p>
                            <p style={{ fontSize: '0.65rem', color: C.muted, margin: '2px 0 0', fontWeight: 500 }}>Success</p>
                          </div>
                          <div style={{ flex: 1, background: C.goldBg, borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                            <p style={{ fontSize: '1.1rem', fontWeight: 700, color: C.goldDark, margin: 0 }}>
                              {project.aiInsights.riskScore || 0}
                            </p>
                            <p style={{ fontSize: '0.65rem', color: C.muted, margin: '2px 0 0', fontWeight: 500 }}>Risk Score</p>
                          </div>
                          {project.fundingOpportunities?.totalOpportunities > 0 && (
                            <div style={{ flex: 1, background: '#f0fdf4', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#059669', margin: 0 }}>
                                {project.fundingOpportunities.totalOpportunities}
                              </p>
                              <p style={{ fontSize: '0.65rem', color: C.muted, margin: '2px 0 0', fontWeight: 500 }}>Funding</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Footer */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
                        <span style={{ fontSize: '0.75rem', color: C.muted }}>
                          {relativeDate(project.createdAt)}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button
                            className="delete-btn"
                            onClick={e => { e.stopPropagation(); setDeleteConfirm(project._id); }}
                            style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600, background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 6, fontFamily: 'DM Sans, sans-serif' }}>
                            Delete
                          </button>
                          <span style={{ fontSize: '0.8rem', color: C.teal, fontWeight: 600 }}>
                            View →
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── New Project Modal ──────────────────────────────────────── */}
        {showForm && (
          <div className="modal-overlay" onClick={() => setShowForm(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,25,40,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 50 }}>
            <div className="modal-box" onClick={e => e.stopPropagation()}
              style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 80px rgba(0,0,0,0.18)' }}>

              {/* Modal header */}
              <div style={{ padding: '28px 28px 0', borderBottom: `1px solid ${C.border}`, paddingBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', color: C.gold, textTransform: 'uppercase', marginBottom: 4 }}>New Research</p>
                    <h2 style={{ fontSize: '1.4rem', color: C.ink, margin: 0, fontFamily: 'Playfair Display, serif' }}>Create Project</h2>
                  </div>
                  <button onClick={() => setShowForm(false)}
                    style={{ width: 32, height: 32, borderRadius: '50%', background: C.border, border: 'none', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.muted }}>
                    ×
                  </button>
                </div>
              </div>

              {/* Form body */}
              <form onSubmit={handleSubmit} style={{ padding: 28 }}>
                {formError && (
                  <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', color: '#be123c', borderRadius: 10, padding: '10px 14px', fontSize: '0.85rem', marginBottom: 20 }}>
                    {formError}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                  {/* Business Idea */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                      Business Idea <span style={{ color: C.gold }}>*</span>
                    </label>
                    <textarea
                      name="businessIdea"
                      value={formData.businessIdea}
                      onChange={handleFormChange}
                      required
                      rows={4}
                      maxLength={500}
                      placeholder="Describe your business idea in detail — what problem does it solve, and how?"
                      className="form-input"
                      style={{ resize: 'vertical', minHeight: 100 }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                      <p style={{ fontSize: '0.72rem', color: C.muted }}>Be specific — better input leads to better analysis</p>
                      <p style={{ fontSize: '0.72rem', color: formData.businessIdea.length > 450 ? C.gold : C.muted }}>{formData.businessIdea.length}/500</p>
                    </div>
                  </div>

                  {/* Industry */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                      Industry <span style={{ color: C.gold }}>*</span>
                    </label>
                    <select name="industry" value={formData.industry} onChange={handleFormChange} required className="form-input">
                      <option value="">Select an industry…</option>
                      {INDUSTRIES.map(ind => (
                        <option key={ind} value={ind}>{INDUSTRY_ICONS[ind]} {ind}</option>
                      ))}
                    </select>
                  </div>

                  {/* Target Market */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                      Target Market <span style={{ color: C.gold }}>*</span>
                    </label>
                    <input
                      type="text"
                      name="targetMarket"
                      value={formData.targetMarket}
                      onChange={handleFormChange}
                      required
                      placeholder="e.g. Young professionals in Accra aged 25–35"
                      className="form-input"
                    />
                    <p style={{ fontSize: '0.72rem', color: C.muted, marginTop: 4 }}>Who are your primary customers?</p>
                  </div>

                  {/* Location */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: C.ink, marginBottom: 6 }}>
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleFormChange}
                      placeholder="Ghana"
                      className="form-input"
                    />
                  </div>

                  {/* AI note */}
                  <div style={{ background: C.tealBg, borderRadius: 10, padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>🤖</span>
                    <p style={{ fontSize: '0.78rem', color: C.teal, margin: 0, lineHeight: 1.5 }}>
                      ArcheLab will analyse your idea using Gemini AI + real Google Trends data from Ghana. This typically takes 10–20 seconds.
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="button" onClick={() => setShowForm(false)}
                      style={{ flex: 1, padding: '12px', borderRadius: 10, border: `1.5px solid ${C.border}`, background: '#fff', color: C.muted, fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'DM Sans, sans-serif' }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={submitting}
                      style={{ flex: 2, padding: '12px', borderRadius: 10, background: submitting ? C.muted : `linear-gradient(135deg, ${C.teal}, ${C.tealLight})`, color: '#fff', fontWeight: 600, border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'DM Sans, sans-serif', transition: 'opacity 0.15s' }}>
                      {submitting
                        ? <><div className="spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%' }} /> Analysing…</>
                        : '🚀 Run AI Analysis'
                      }
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── Delete Confirmation Modal ──────────────────────────────── */}
        {deleteConfirm && (
          <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(15,25,40,0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 50 }}>
            <div className="modal-box" onClick={e => e.stopPropagation()}
              style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 380, padding: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
              <div style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: 12 }}>🗑️</div>
              <h3 style={{ textAlign: 'center', color: C.ink, marginBottom: 8, fontFamily: 'Playfair Display, serif' }}>Delete Project?</h3>
              <p style={{ textAlign: 'center', color: C.muted, fontSize: '0.875rem', marginBottom: 24, lineHeight: 1.5 }}>
                This will permanently delete the project and all its analysis data. This cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setDeleteConfirm(null)}
                  style={{ flex: 1, padding: '11px', borderRadius: 10, border: `1.5px solid ${C.border}`, background: '#fff', color: C.muted, fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'DM Sans, sans-serif' }}>
                  Keep it
                </button>
                <button onClick={confirmDelete}
                  style={{ flex: 1, padding: '11px', borderRadius: 10, background: '#ef4444', color: '#fff', fontWeight: 600, border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'DM Sans, sans-serif' }}>
                  Yes, delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default Dashboard;
