import { useState, useEffect } from 'react';
import { mentorService } from '../services/mentorService';

const INDUSTRIES = [
    'Technology', 'E-commerce', 'Food & Beverage', 'Health & Wellness',
    'Education', 'Financial Services', 'Transportation', 'Real Estate',
    'Entertainment', 'Agriculture', 'Fashion', 'Tourism', 'Other'
];

const STAGES = ['Idea Stage', 'MVP / Prototype', 'Early Traction', 'Growth Stage', 'Scaling'];

export default function MentorMatch() {
    const [tab, setTab] = useState('match'); // 'match' | 'browse' | 'requests' | 'register'
    const [mentors, setMentors] = useState([]);
    const [matchResults, setMatchResults] = useState([]);
    const [myRequests, setMyRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // AI Match form
    const [matchForm, setMatchForm] = useState({ industry: '', stage: '', challenge: '' });

    // Request modal
    const [requestModal, setRequestModal] = useState(null);
    const [requestMsg, setRequestMsg] = useState('');

    // Register form
    const [registerForm, setRegisterForm] = useState({
        bio: '', expertise: [], yearsOfExperience: '', company: '', linkedIn: '', sessionType: ['Video Call']
    });

    useEffect(() => {
        if (tab === 'browse') loadMentors();
        if (tab === 'requests') loadMyRequests();
    }, [tab]);

    const loadMentors = async () => {
        setLoading(true);
        try {
            const res = await mentorService.getAllMentors();
            setMentors(res.data.data);
        } catch {
            setError('Failed to load mentors');
        } finally {
            setLoading(false);
        }
    };

    const loadMyRequests = async () => {
        setLoading(true);
        try {
            const res = await mentorService.getMyRequests();
            setMyRequests(res.data.data);
        } catch {
            setError('Failed to load requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAIMatch = async (e) => {
        e.preventDefault();
        if (!matchForm.industry) return;
        setLoading(true);
        setError('');
        setMatchResults([]);
        try {
            const res = await mentorService.aiMatch(matchForm);
            setMatchResults(res.data.data);
            if (res.data.data.length === 0) setError('No mentors available right now. Try again later.');
        } catch {
            setError('Matching failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleRequestMentor = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await mentorService.requestMentor(requestModal._id, {
                message: requestMsg,
                industry: matchForm.industry,
                stage: matchForm.stage,
                challenge: matchForm.challenge
            });
            setRequestModal(null);
            setRequestMsg('');
            setSuccess('Request sent successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to send request');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await mentorService.registerAsMentor({
                ...registerForm,
                yearsOfExperience: Number(registerForm.yearsOfExperience)
            });
            setSuccess('Mentor profile created! You are now listed as a mentor.');
            setTab('browse');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const toggleExpertise = (item) => {
        setRegisterForm(prev => ({
            ...prev,
            expertise: prev.expertise.includes(item)
                ? prev.expertise.filter(e => e !== item)
                : [...prev.expertise, item]
        }));
    };

    const scoreColor = (score) => {
        if (score >= 75) return 'text-green-600 bg-green-50';
        if (score >= 50) return 'text-yellow-600 bg-yellow-50';
        return 'text-gray-500 bg-gray-50';
    };

    const statusColors = {
        'Pending':   'bg-yellow-100 text-yellow-700',
        'Accepted':  'bg-green-100 text-green-700',
        'Declined':  'bg-red-100 text-red-700',
        'Completed': 'bg-blue-100 text-blue-700',
    };

    const MentorCard = ({ mentor, matchScore, matchReason, showRequest = true }) => (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                        {mentor.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-800">{mentor.name}</h3>
                            {mentor.isVerified && <span className="text-blue-500 text-xs">✓ Verified</span>}
                        </div>
                        <p className="text-xs text-gray-400">{mentor.company || 'Independent Mentor'} · {mentor.yearsOfExperience} yrs exp</p>
                    </div>
                </div>
                {matchScore !== undefined && (
                    <span className={`text-sm font-bold px-3 py-1 rounded-full ${scoreColor(matchScore)}`}>
                        {matchScore}% match
                    </span>
                )}
            </div>

            {matchReason && (
                <div className="bg-blue-50 rounded-xl p-3 mb-3 text-xs text-blue-700">
                    🤖 {matchReason}
                </div>
            )}

            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{mentor.bio}</p>

            <div className="flex flex-wrap gap-1.5 mb-3">
                {mentor.expertise?.map(e => (
                    <span key={e} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{e}</span>
                ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>⭐ {mentor.averageRating || 'New'}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        mentor.availability === 'Available' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                    }`}>{mentor.availability}</span>
                </div>
                {showRequest && mentor.availability === 'Available' && (
                    <button
                        onClick={() => setRequestModal(mentor)}
                        className="bg-blue-600 text-white text-xs px-4 py-1.5 rounded-xl hover:bg-blue-700 transition-colors"
                    >
                        Request Session
                    </button>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Mentor & Coach Matching</h1>
                    <p className="text-gray-500 mt-1">Get AI-matched with experienced mentors for your startup journey</p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-sm">
                        {error} <button onClick={() => setError('')} className="ml-2 font-bold">✕</button>
                    </div>
                )}
                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-3 mb-4 text-sm">
                        ✓ {success}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-1 bg-white border border-gray-200 rounded-2xl p-1 mb-6 w-fit">
                    {[
                        { id: 'match',    label: '🤖 AI Match' },
                        { id: 'browse',   label: '🔍 Browse' },
                        { id: 'requests', label: '📋 My Requests' },
                        { id: 'register', label: '🙋 Become a Mentor' },
                    ].map(t => (
                        <button
                            key={t.id}
                            onClick={() => setTab(t.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                                tab === t.id ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* AI MATCH TAB */}
                {tab === 'match' && (
                    <div>
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
                            <h2 className="font-bold text-gray-700 mb-4">Tell us about your startup</h2>
                            <form onSubmit={handleAIMatch} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Industry *</label>
                                    <select
                                        value={matchForm.industry}
                                        onChange={(e) => setMatchForm({ ...matchForm, industry: e.target.value })}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    >
                                        <option value="">Select your industry</option>
                                        {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Business Stage</label>
                                    <select
                                        value={matchForm.stage}
                                        onChange={(e) => setMatchForm({ ...matchForm, stage: e.target.value })}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select stage</option>
                                        {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Your biggest challenge</label>
                                    <input
                                        type="text"
                                        value={matchForm.challenge}
                                        onChange={(e) => setMatchForm({ ...matchForm, challenge: e.target.value })}
                                        placeholder="e.g. Finding customers, raising funding, building a team..."
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            Finding your best matches...
                                        </span>
                                    ) : '🤖 Find My Best Mentors'}
                                </button>
                            </form>
                        </div>

                        {matchResults.length > 0 && (
                            <div>
                                <h2 className="font-bold text-gray-700 mb-4">Your Top Matches</h2>
                                <div className="space-y-4">
                                    {matchResults.map(({ mentor, matchScore, matchReason }) => (
                                        <MentorCard
                                            key={mentor._id}
                                            mentor={mentor}
                                            matchScore={matchScore}
                                            matchReason={matchReason}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* BROWSE TAB */}
                {tab === 'browse' && (
                    <div>
                        {loading ? (
                            <div className="flex justify-center py-16">
                                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : mentors.length === 0 ? (
                            <div className="text-center py-16 text-gray-400">
                                <p className="text-4xl mb-3">🤝</p>
                                <p className="font-medium">No mentors registered yet</p>
                                <p className="text-sm mt-1">Be the first to register as a mentor!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {mentors.map(mentor => <MentorCard key={mentor._id} mentor={mentor} />)}
                            </div>
                        )}
                    </div>
                )}

                {/* MY REQUESTS TAB */}
                {tab === 'requests' && (
                    <div>
                        {loading ? (
                            <div className="flex justify-center py-16">
                                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : myRequests.length === 0 ? (
                            <div className="text-center py-16 text-gray-400">
                                <p className="text-4xl mb-3">📋</p>
                                <p className="font-medium">No mentor requests yet</p>
                                <p className="text-sm mt-1">Use AI Match to find and request a mentor</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {myRequests.map(req => (
                                    <div key={req._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                        <div className="flex items-start justify-between mb-3">
                                            <div>
                                                <h3 className="font-semibold text-gray-800">{req.mentorId?.name}</h3>
                                                <p className="text-xs text-gray-400">{req.mentorId?.company}</p>
                                            </div>
                                            <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[req.status]}`}>
                                                {req.status}
                                            </span>
                                        </div>
                                        {req.matchReason && (
                                            <p className="text-xs text-blue-600 bg-blue-50 rounded-lg p-2 mb-2">
                                                🤖 {req.matchReason}
                                            </p>
                                        )}
                                        {req.message && (
                                            <p className="text-sm text-gray-600 italic">"{req.message}"</p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-2">
                                            Match score: <strong>{req.matchScore}%</strong> · {new Date(req.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* BECOME A MENTOR TAB */}
                {tab === 'register' && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h2 className="font-bold text-gray-800 mb-1">Register as a Mentor</h2>
                        <p className="text-sm text-gray-500 mb-6">Share your expertise and help the next generation of Ghanaian entrepreneurs</p>

                        <form onSubmit={handleRegister} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Bio *</label>
                                <textarea
                                    value={registerForm.bio}
                                    onChange={(e) => setRegisterForm({ ...registerForm, bio: e.target.value })}
                                    placeholder="Tell entrepreneurs about your background and how you can help..."
                                    rows={4}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-2">Areas of Expertise *</label>
                                <div className="flex flex-wrap gap-2">
                                    {INDUSTRIES.map(ind => (
                                        <button
                                            key={ind}
                                            type="button"
                                            onClick={() => toggleExpertise(ind)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                                                registerForm.expertise.includes(ind)
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                            }`}
                                        >
                                            {ind}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Years of Experience *</label>
                                    <input
                                        type="number"
                                        value={registerForm.yearsOfExperience}
                                        onChange={(e) => setRegisterForm({ ...registerForm, yearsOfExperience: e.target.value })}
                                        min="0"
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-1">Company / Organization</label>
                                    <input
                                        type="text"
                                        value={registerForm.company}
                                        onChange={(e) => setRegisterForm({ ...registerForm, company: e.target.value })}
                                        placeholder="e.g. Mpedigree, mPharma..."
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">LinkedIn Profile URL</label>
                                <input
                                    type="url"
                                    value={registerForm.linkedIn}
                                    onChange={(e) => setRegisterForm({ ...registerForm, linkedIn: e.target.value })}
                                    placeholder="https://linkedin.com/in/yourprofile"
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || registerForm.expertise.length === 0}
                                className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                            >
                                {loading ? 'Registering...' : 'Register as Mentor'}
                            </button>
                        </form>
                    </div>
                )}
            </div>

            {/* Request Session Modal */}
            {requestModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <h2 className="text-lg font-bold text-gray-800">Request Session with {requestModal.name}</h2>
                            <button onClick={() => setRequestModal(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                        </div>
                        <form onSubmit={handleRequestMentor} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">Message to mentor (optional)</label>
                                <textarea
                                    value={requestMsg}
                                    onChange={(e) => setRequestMsg(e.target.value)}
                                    placeholder="Briefly describe what you'd like help with..."
                                    rows={4}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setRequestModal(null)}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {loading ? 'Sending...' : 'Send Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}