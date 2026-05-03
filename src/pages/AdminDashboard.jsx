// ====================================================================
// Admin Dashboard — Funding + Mentor Management
// ====================================================================

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { adminMentorService } from '../services/mentorService';

const COLORS = { teal: '#1a5f7a', gold: '#d4a574', tealDark: '#134e5e' };

const INDUSTRIES = [
    'Technology', 'E-commerce', 'Food & Beverage', 'Health & Wellness',
    'Education', 'Financial Services', 'Transportation', 'Real Estate',
    'Entertainment', 'Agriculture', 'Fashion', 'Tourism', 'Other'
];

const SESSION_TYPES = ['Video Call', 'In-Person', 'Email', 'Chat'];

const Alert = ({ type, msg, onClose }) => {
    if (!msg) return null;
    const styles = type === 'success'
        ? 'bg-green-50 border-green-500 text-green-700'
        : 'bg-red-50 border-red-500 text-red-700';
    return (
        <div className={`mb-6 p-4 border-l-4 rounded-lg flex justify-between items-center ${styles}`}>
            <p className="font-semibold">{type === 'success' ? '✅' : '❌'} {msg}</p>
            {onClose && <button onClick={onClose} className="ml-4 font-bold opacity-60 hover:opacity-100">✕</button>}
        </div>
    );
};

const Badge = ({ label, color }) => {
    const palettes = {
        green:  { bg: '#dcfce7', text: '#166534' },
        blue:   { bg: '#dbeafe', text: '#1e40af' },
        yellow: { bg: '#fef3c7', text: '#854d0e' },
        pink:   { bg: '#fce7f3', text: '#9f1239' },
        red:    { bg: '#fee2e2', text: '#991b1b' },
        gray:   { bg: '#f3f4f6', text: '#374151' },
    };
    const p = palettes[color] || palettes.gray;
    return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: p.bg, color: p.text }}>
            {label}
        </span>
    );
};

// ── FUNDING TAB ────────────────────────────────────────────────────

const emptyFunding = {
    name: '', type: 'Grant', provider: '', amount: '',
    interestRate: 'N/A', description: '', eligibility: 'Open to all Ghanaian entrepreneurs',
    deadline: 'Rolling', status: 'Active', applicationLink: '',
    targetIndustries: ['All'], targetMarkets: [],
};

function FundingTab() {
    const [funding, setFunding]   = useState([]);
    const [loading, setLoading]   = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing]   = useState(null);
    const [form, setForm]         = useState(emptyFunding);
    const [error, setError]       = useState('');
    const [success, setSuccess]   = useState('');

    const load = async () => {
        try {
            setLoading(true);
            const r = await api.get('/admin/funding');
            if (r.data.success) setFunding(r.data.data);
        } catch (e) {
            setError(e.response?.status === 403 ? 'Access denied.' : 'Failed to load funding.');
        } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleIndustries = (e) => {
        const sel = Array.from(e.target.options).filter(o => o.selected).map(o => o.value);
        setForm(p => ({ ...p, targetIndustries: sel }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        try {
            if (editing) {
                await api.put(`/admin/funding/${editing._id}`, form);
                setSuccess('Funding updated!');
            } else {
                await api.post('/admin/funding', form);
                setSuccess('Funding created!');
            }
            await load();
            setForm(emptyFunding); setEditing(null); setShowForm(false);
        } catch (e) {
            setError(e.response?.data?.message || 'Failed to save.');
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"?`)) return;
        try {
            await api.delete(`/admin/funding/${id}`);
            setSuccess('Deleted.'); await load();
        } catch { setError('Failed to delete.'); }
    };

    const handleToggle = async (id) => {
        try {
            await api.patch(`/admin/funding/${id}/toggle`);
            await load();
        } catch { setError('Failed to toggle.'); }
    };

    const openEdit = (item) => {
        setEditing(item);
        setForm({
            name: item.name, type: item.type, provider: item.provider, amount: item.amount,
            interestRate: item.interestRate || 'N/A', description: item.description,
            eligibility: item.eligibility, deadline: item.deadline, status: item.status,
            applicationLink: item.applicationLink,
            targetIndustries: item.targetIndustries, targetMarkets: item.targetMarkets || [],
        });
        setShowForm(true);
    };

    if (loading) return (
        <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: COLORS.teal, borderTopColor: 'transparent' }} />
        </div>
    );

    const inputCls = "w-full px-4 py-3 border-2 rounded-lg focus:outline-none";
    const iStyle   = { borderColor: COLORS.teal };

    return (
        <div>
            <Alert type="success" msg={success} onClose={() => setSuccess('')} />
            <Alert type="error"   msg={error}   onClose={() => setError('')} />

            <div className="mb-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold" style={{ color: COLORS.teal }}>
                    Funding Opportunities ({funding.length})
                </h2>
                <button onClick={() => { setForm(emptyFunding); setEditing(null); setShowForm(true); }}
                    className="px-6 py-3 rounded-lg text-white font-semibold shadow-lg"
                    style={{ backgroundColor: COLORS.teal }}>
                    ➕ Add Funding
                </button>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b-4" style={{ borderColor: COLORS.gold }}>
                            <h3 className="text-2xl font-bold" style={{ color: COLORS.teal }}>
                                {editing ? 'Edit Funding' : 'Add Funding'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Name *</label>
                                    <input name="name" value={form.name} onChange={handleChange} required className={inputCls} style={iStyle} placeholder="e.g. NEIP Startup Grant" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Type *</label>
                                    <select name="type" value={form.type} onChange={handleChange} required className={inputCls} style={iStyle}>
                                        <option value="Grant">Grant</option>
                                        <option value="Loan">Loan</option>
                                        <option value="Investment">Investment</option>
                                        <option value="Competition">Competition</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Provider *</label>
                                    <input name="provider" value={form.provider} onChange={handleChange} required className={inputCls} style={iStyle} placeholder="e.g. Government of Ghana" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Amount *</label>
                                    <input name="amount" value={form.amount} onChange={handleChange} required className={inputCls} style={iStyle} placeholder="e.g. GHS 10,000 – 50,000" />
                                </div>
                                {form.type === 'Loan' && (
                                    <div>
                                        <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Interest Rate</label>
                                        <input name="interestRate" value={form.interestRate} onChange={handleChange} className={inputCls} style={iStyle} placeholder="e.g. 5% per annum" />
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Deadline</label>
                                    <input name="deadline" value={form.deadline} onChange={handleChange} className={inputCls} style={iStyle} placeholder="e.g. June 30, 2025 or Rolling" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Status</label>
                                    <select name="status" value={form.status} onChange={handleChange} className={inputCls} style={iStyle}>
                                        <option value="Active">Active</option>
                                        <option value="Closed">Closed</option>
                                        <option value="Rolling">Rolling</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Description *</label>
                                <textarea name="description" value={form.description} onChange={handleChange} required rows={4} maxLength={1000} className={inputCls} style={iStyle} placeholder="Describe the opportunity..." />
                                <p className="text-xs text-gray-400 mt-1">{form.description.length}/1000</p>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Eligibility</label>
                                <textarea name="eligibility" value={form.eligibility} onChange={handleChange} rows={2} className={inputCls} style={iStyle} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Application Link *</label>
                                <input type="url" name="applicationLink" value={form.applicationLink} onChange={handleChange} required className={inputCls} style={iStyle} placeholder="https://..." />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Target Industries (Ctrl/Cmd for multiple)</label>
                                <select multiple value={form.targetIndustries} onChange={handleIndustries} className={inputCls} style={iStyle} size={5}>
                                    <option value="All">All Industries</option>
                                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                                </select>
                                <p className="text-xs text-gray-400 mt-1">Selected: {form.targetIndustries.join(', ')}</p>
                            </div>
                            <div className="flex gap-4 pt-2">
                                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}
                                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 text-white py-3 rounded-lg font-semibold shadow-lg"
                                    style={{ backgroundColor: COLORS.teal }}>
                                    {editing ? '💾 Update' : '➕ Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                {funding.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        <p className="text-lg">No funding opportunities yet.</p>
                        <p className="text-sm mt-1">Click "Add Funding" to create one.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead style={{ backgroundColor: COLORS.teal }}>
                                <tr>
                                    {['Name', 'Type', 'Amount', 'Status', 'Active', 'Actions'].map(h => (
                                        <th key={h} className="px-6 py-4 text-left text-white font-semibold">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {funding.map((item, i) => (
                                    <tr key={item._id} className={`border-b hover:bg-gray-50 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                                        <td className="px-6 py-4">
                                            <div className="font-semibold" style={{ color: COLORS.teal }}>{item.name}</div>
                                            <div className="text-sm text-gray-500">{item.provider}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge label={item.type}
                                                color={item.type === 'Grant' ? 'green' : item.type === 'Loan' ? 'blue' : item.type === 'Investment' ? 'yellow' : 'pink'} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-700">{item.amount}</td>
                                        <td className="px-6 py-4">
                                            <Badge label={item.status}
                                                color={item.status === 'Active' ? 'green' : item.status === 'Rolling' ? 'blue' : 'red'} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <button onClick={() => handleToggle(item._id)}
                                                className={`w-12 h-6 rounded-full relative transition-colors ${item.isActive ? 'bg-green-500' : 'bg-gray-300'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${item.isActive ? 'translate-x-6' : 'translate-x-0.5'}`} />
                                            </button>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEdit(item)}
                                                    className="px-3 py-1 rounded-lg text-white text-sm font-semibold"
                                                    style={{ backgroundColor: COLORS.gold }}>
                                                    ✏️ Edit
                                                </button>
                                                <button onClick={() => handleDelete(item._id, item.name)}
                                                    className="px-3 py-1 bg-red-500 hover:bg-red-600 rounded-lg text-white text-sm font-semibold">
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

// ── MENTOR TAB ─────────────────────────────────────────────────────

const emptyMentor = {
    name: '', email: '', bio: '', expertise: [],
    yearsOfExperience: '', company: '', linkedIn: '',
    sessionType: ['Video Call'], availability: 'Available',
};

function MentorTab() {
    const [mentors, setMentors]   = useState([]);
    const [loading, setLoading]   = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing]   = useState(null);
    const [form, setForm]         = useState(emptyMentor);
    const [error, setError]       = useState('');
    const [success, setSuccess]   = useState('');

    const load = async () => {
        try {
            setLoading(true);
            const r = await adminMentorService.getAllMentors();
            setMentors(r.data.data);
        } catch { setError('Failed to load mentors.'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const toggleExpertise = (item) =>
        setForm(p => ({
            ...p,
            expertise: p.expertise.includes(item)
                ? p.expertise.filter(e => e !== item)
                : [...p.expertise, item],
        }));

    const toggleSessionType = (item) =>
        setForm(p => ({
            ...p,
            sessionType: p.sessionType.includes(item)
                ? p.sessionType.filter(s => s !== item)
                : [...p.sessionType, item],
        }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        if (form.expertise.length === 0) { setError('Select at least one area of expertise.'); return; }
        try {
            const payload = { ...form, yearsOfExperience: Number(form.yearsOfExperience) };
            if (editing) {
                await adminMentorService.updateMentor(editing._id, payload);
                setSuccess('Mentor updated!');
            } else {
                await adminMentorService.createMentor(payload);
                setSuccess('Mentor added!');
            }
            await load();
            setForm(emptyMentor); setEditing(null); setShowForm(false);
        } catch (e) {
            setError(e.response?.data?.error || 'Failed to save mentor.');
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete mentor "${name}"?`)) return;
        try {
            await adminMentorService.deleteMentor(id);
            setSuccess('Mentor deleted.'); await load();
        } catch { setError('Failed to delete.'); }
    };

    const handleVerify = async (id) => {
        try {
            const r = await adminMentorService.verifyMentor(id);
            setSuccess(r.data.message); await load();
        } catch { setError('Failed to update verification.'); }
    };

    const handleAvailability = async (id, availability) => {
        try {
            await adminMentorService.setAvailability(id, availability);
            await load();
        } catch { setError('Failed to update availability.'); }
    };

    const openEdit = (m) => {
        setEditing(m);
        setForm({
            name: m.name, email: m.email, bio: m.bio,
            expertise: m.expertise || [], yearsOfExperience: String(m.yearsOfExperience),
            company: m.company || '', linkedIn: m.linkedIn || '',
            sessionType: m.sessionType || ['Video Call'],
            availability: m.availability || 'Available',
        });
        setShowForm(true);
    };

    const availColor = (a) => a === 'Available' ? 'green' : a === 'Busy' ? 'yellow' : 'red';

    const inputCls = "w-full px-4 py-3 border-2 rounded-lg focus:outline-none";
    const iStyle   = { borderColor: COLORS.teal };

    if (loading) return (
        <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: COLORS.teal, borderTopColor: 'transparent' }} />
        </div>
    );

    return (
        <div>
            <Alert type="success" msg={success} onClose={() => setSuccess('')} />
            <Alert type="error"   msg={error}   onClose={() => setError('')} />

            <div className="mb-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold" style={{ color: COLORS.teal }}>
                    Mentors ({mentors.length})
                </h2>
                <button onClick={() => { setForm(emptyMentor); setEditing(null); setShowForm(true); }}
                    className="px-6 py-3 rounded-lg text-white font-semibold shadow-lg"
                    style={{ backgroundColor: COLORS.teal }}>
                    ➕ Add Mentor
                </button>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b-4" style={{ borderColor: COLORS.gold }}>
                            <h3 className="text-2xl font-bold" style={{ color: COLORS.teal }}>
                                {editing ? 'Edit Mentor' : 'Add New Mentor'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Full Name *</label>
                                    <input name="name" value={form.name} onChange={handleChange} required className={inputCls} style={iStyle} placeholder="e.g. Kwame Asante" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Email *</label>
                                    <input type="email" name="email" value={form.email} onChange={handleChange} required className={inputCls} style={iStyle} placeholder="mentor@example.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Company / Organization</label>
                                    <input name="company" value={form.company} onChange={handleChange} className={inputCls} style={iStyle} placeholder="e.g. TechAccra Ventures" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Years of Experience *</label>
                                    <input type="number" name="yearsOfExperience" value={form.yearsOfExperience} onChange={handleChange} required min="0" className={inputCls} style={iStyle} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>LinkedIn URL</label>
                                    <input type="url" name="linkedIn" value={form.linkedIn} onChange={handleChange} className={inputCls} style={iStyle} placeholder="https://linkedin.com/in/..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Availability</label>
                                    <select name="availability" value={form.availability} onChange={handleChange} className={inputCls} style={iStyle}>
                                        <option value="Available">Available</option>
                                        <option value="Busy">Busy</option>
                                        <option value="Unavailable">Unavailable</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-1" style={{ color: COLORS.teal }}>Bio *</label>
                                <textarea name="bio" value={form.bio} onChange={handleChange} required rows={4} maxLength={1000}
                                    className={inputCls} style={iStyle}
                                    placeholder="Describe the mentor's background and how they can help..." />
                                <p className="text-xs text-gray-400 mt-1">{form.bio.length}/1000</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2" style={{ color: COLORS.teal }}>Areas of Expertise *</label>
                                <div className="flex flex-wrap gap-2">
                                    {INDUSTRIES.map(ind => (
                                        <button key={ind} type="button" onClick={() => toggleExpertise(ind)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                                form.expertise.includes(ind)
                                                    ? 'text-white border-transparent'
                                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                            }`}
                                            style={form.expertise.includes(ind) ? { backgroundColor: COLORS.teal } : {}}>
                                            {ind}
                                        </button>
                                    ))}
                                </div>
                                {form.expertise.length === 0 && <p className="text-xs text-red-400 mt-1">Select at least one</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2" style={{ color: COLORS.teal }}>Session Types</label>
                                <div className="flex flex-wrap gap-2">
                                    {SESSION_TYPES.map(st => (
                                        <button key={st} type="button" onClick={() => toggleSessionType(st)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                                form.sessionType.includes(st)
                                                    ? 'text-white border-transparent'
                                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                            }`}
                                            style={form.sessionType.includes(st) ? { backgroundColor: COLORS.gold } : {}}>
                                            {st}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-4 pt-2">
                                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}
                                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 text-white py-3 rounded-lg font-semibold shadow-lg"
                                    style={{ backgroundColor: COLORS.teal }}>
                                    {editing ? '💾 Update Mentor' : '➕ Add Mentor'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {mentors.length === 0 ? (
                <div className="bg-white rounded-xl shadow-lg p-12 text-center text-gray-400">
                    <p className="text-4xl mb-3">🤝</p>
                    <p className="text-lg font-medium">No mentors yet.</p>
                    <p className="text-sm mt-1">Click "Add Mentor" or run <code className="bg-gray-100 px-1 rounded">node seedMentors.js</code> in your backend.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {mentors.map(m => (
                        <div key={m._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                                        style={{ background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDark})` }}>
                                        {m.name?.[0]?.toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold text-gray-800">{m.name}</span>
                                            {m.isVerified && <span className="text-blue-500 text-xs font-medium">✓ Verified</span>}
                                        </div>
                                        <p className="text-xs text-gray-400">{m.company || 'Independent'} · {m.yearsOfExperience} yrs</p>
                                    </div>
                                </div>
                                <Badge label={m.availability} color={availColor(m.availability)} />
                            </div>

                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{m.bio}</p>

                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {m.expertise?.map(e => (
                                    <span key={e} className="text-xs px-2 py-0.5 rounded-full"
                                        style={{ backgroundColor: '#e8f4f8', color: COLORS.teal }}>
                                        {e}
                                    </span>
                                ))}
                            </div>

                            <div className="flex flex-wrap gap-1.5 mb-4">
                                {m.sessionType?.map(s => (
                                    <span key={s} className="text-xs px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full">{s}</span>
                                ))}
                            </div>

                            <div className="mb-4">
                                <label className="block text-xs font-semibold text-gray-500 mb-1">Availability</label>
                                <select value={m.availability}
                                    onChange={(e) => handleAvailability(m._id, e.target.value)}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none">
                                    <option value="Available">Available</option>
                                    <option value="Busy">Busy</option>
                                    <option value="Unavailable">Unavailable</option>
                                </select>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-gray-100">
                                <button onClick={() => handleVerify(m._id)}
                                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                                        m.isVerified
                                            ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
                                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                    }`}>
                                    {m.isVerified ? '✓ Verified' : 'Verify'}
                                </button>
                                <button onClick={() => openEdit(m)}
                                    className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-white"
                                    style={{ backgroundColor: COLORS.gold }}>
                                    ✏️ Edit
                                </button>
                                <button onClick={() => handleDelete(m._id, m.name)}
                                    className="flex-1 py-1.5 rounded-lg text-xs font-semibold bg-red-500 hover:bg-red-600 text-white">
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// ── MAIN COMPONENT ─────────────────────────────────────────────────

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState('funding');

    const tabs = [
        { id: 'funding', label: '💰 Funding' },
        { id: 'mentors', label: '🤝 Mentors' },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow-md border-b-4" style={{ borderColor: COLORS.teal }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-12 rounded" style={{ backgroundColor: COLORS.gold }} />
                            <div>
                                <h1 className="text-3xl font-bold" style={{ color: COLORS.teal }}>Admin Dashboard</h1>
                                <p className="text-gray-500">Manage Funding &amp; Mentors</p>
                            </div>
                        </div>
                        <button onClick={() => navigate('/dashboard')}
                            className="px-4 py-2 rounded-lg border-2 font-semibold transition"
                            style={{ borderColor: COLORS.teal, color: COLORS.teal }}
                            onMouseOver={e => { e.currentTarget.style.backgroundColor = COLORS.teal; e.currentTarget.style.color = 'white'; }}
                            onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = COLORS.teal; }}>
                            ← Back to Dashboard
                        </button>
                    </div>

                    <div className="flex gap-1 mt-5 bg-gray-100 rounded-xl p-1 w-fit">
                        {tabs.map(t => (
                            <button key={t.id} onClick={() => setTab(t.id)}
                                className={`px-6 py-2 rounded-lg font-semibold text-sm transition-colors ${
                                    tab === t.id ? 'text-white shadow-sm' : 'text-gray-600 hover:bg-gray-200'
                                }`}
                                style={tab === t.id ? { backgroundColor: COLORS.teal } : {}}>
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {tab === 'funding' && <FundingTab />}
                {tab === 'mentors' && <MentorTab />}
            </div>
        </div>
    );
};

export default AdminDashboard;