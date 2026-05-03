import { useState, useEffect, useCallback } from 'react';
import { forumService } from '../services/forumService';

const CATEGORIES = ['All', 'General', 'Funding', 'Market Research', 'Technology', 'Mentorship', 'Success Stories', 'Questions'];

const categoryColors = {
    'Funding': 'bg-green-100 text-green-700',
    'Market Research': 'bg-blue-100 text-blue-700',
    'Technology': 'bg-purple-100 text-purple-700',
    'Mentorship': 'bg-yellow-100 text-yellow-700',
    'Success Stories': 'bg-pink-100 text-pink-700',
    'Questions': 'bg-orange-100 text-orange-700',
    'General': 'bg-gray-100 text-gray-700',
};

export default function Forum() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [newPost, setNewPost] = useState({ title: '', content: '', category: 'General' });
    const [newComment, setNewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const fetchPosts = useCallback(async () => {
        setLoading(true);
        try {
            const category = activeCategory === 'All' ? '' : activeCategory;
            const res = await forumService.getPosts(currentPage, category);
            setPosts(res.data.data);
            setTotalPages(res.data.totalPages);
        } catch {
            setError('Failed to load posts');
        } finally {
            setLoading(false);
        }
    }, [activeCategory, currentPage]);

    useEffect(() => { fetchPosts(); }, [fetchPosts]);

    const openPost = async (id) => {
        try {
            const res = await forumService.getPost(id);
            setSelectedPost(res.data.data);
        } catch {
            setError('Failed to load post');
        }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPost.title.trim() || !newPost.content.trim()) return;
        setSubmitting(true);
        try {
            await forumService.createPost(newPost);
            setShowCreateModal(false);
            setNewPost({ title: '', content: '', category: 'General' });
            fetchPosts();
        } catch {
            setError('Failed to create post');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLike = async (postId, e) => {
        e.stopPropagation();
        try {
            await forumService.toggleLike(postId);
            fetchPosts();
            if (selectedPost?._id === postId) {
                const res = await forumService.getPost(postId);
                setSelectedPost(res.data.data);
            }
        } catch {
            // Ignore like toggle errors
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        setSubmitting(true);
        try {
            await forumService.addComment(selectedPost._id, newComment);
            setNewComment('');
            const res = await forumService.getPost(selectedPost._id);
            setSelectedPost(res.data.data);
        } catch {
            setError('Failed to add comment');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeletePost = async (id) => {
        if (!window.confirm('Delete this post?')) return;
        try {
            await forumService.deletePost(id);
            setSelectedPost(null);
            fetchPosts();
        } catch {
            setError('Failed to delete post');
        }
    };

    const timeAgo = (date) => {
        const diff = Date.now() - new Date(date);
        const mins = Math.floor(diff / 60000);
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        return `${Math.floor(hrs / 24)}d ago`;
    };

    // Post Detail View
    if (selectedPost) {
        return (
            <div className="min-h-screen bg-gray-50 py-8 px-4">
                <div className="max-w-3xl mx-auto">
                    <button
                        onClick={() => setSelectedPost(null)}
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm"
                    >
                        ← Back to Forum
                    </button>

                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${categoryColors[selectedPost.category] || 'bg-gray-100 text-gray-600'}`}>
                                {selectedPost.category}
                            </span>
                            <span className="text-xs text-gray-400">{timeAgo(selectedPost.createdAt)}</span>
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800 mb-3">{selectedPost.title}</h1>
                        <p className="text-sm text-gray-500 mb-4">by <span className="font-medium">{selectedPost.authorName}</span></p>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap mb-6">{selectedPost.content}</p>

                        <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                            <button
                                onClick={(e) => handleLike(selectedPost._id, e)}
                                className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition-colors"
                            >
                                ❤️ {selectedPost.likes?.length || 0} Likes
                            </button>
                            <span className="text-sm text-gray-400">💬 {selectedPost.comments?.length || 0} Comments</span>
                            <button
                                onClick={() => handleDeletePost(selectedPost._id)}
                                className="ml-auto text-sm text-red-400 hover:text-red-600"
                            >
                                Delete
                            </button>
                        </div>
                    </div>

                    {/* Comments */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="font-bold text-gray-700 mb-4">Comments ({selectedPost.comments?.length || 0})</h3>

                        <form onSubmit={handleAddComment} className="mb-6 flex gap-3">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Write a comment..."
                                className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="submit"
                                disabled={submitting}
                                className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-blue-700 disabled:opacity-50"
                            >
                                Post
                            </button>
                        </form>

                        <div className="space-y-4">
                            {selectedPost.comments?.length === 0 && (
                                <p className="text-gray-400 text-sm text-center py-4">No comments yet. Be the first!</p>
                            )}
                            {selectedPost.comments?.map((comment) => (
                                <div key={comment._id} className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                                        {comment.authorName?.[0]?.toUpperCase()}
                                    </div>
                                    <div className="flex-1 bg-gray-50 rounded-xl p-3">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-sm font-medium text-gray-700">{comment.authorName}</span>
                                            <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
                                        </div>
                                        <p className="text-sm text-gray-600">{comment.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Posts List View
    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Community Forum</h1>
                        <p className="text-gray-500 mt-1">Connect, share, and learn with fellow entrepreneurs</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        + New Post
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-4 text-sm">
                        {error}
                    </div>
                )}

                {/* Category Tabs */}
                <div className="flex gap-2 flex-wrap mb-6">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => { setActiveCategory(cat); setCurrentPage(1); }}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                                activeCategory === cat
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Posts */}
                {loading ? (
                    <div className="flex justify-center py-16">
                        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : posts.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                        <p className="text-4xl mb-3">💬</p>
                        <p className="font-medium">No posts yet in this category</p>
                        <p className="text-sm mt-1">Be the first to start a conversation!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {posts.map((post) => (
                            <div
                                key={post._id}
                                onClick={() => openPost(post._id)}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 cursor-pointer hover:shadow-md hover:border-blue-100 transition-all"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[post.category] || 'bg-gray-100 text-gray-600'}`}>
                                                {post.category}
                                            </span>
                                            <span className="text-xs text-gray-400">{timeAgo(post.createdAt)}</span>
                                        </div>
                                        <h3 className="font-semibold text-gray-800 mb-1 truncate">{post.title}</h3>
                                        <p className="text-sm text-gray-500 line-clamp-2">{post.content}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50 text-xs text-gray-400">
                                    <span>by <span className="font-medium text-gray-500">{post.authorName}</span></span>
                                    <span>❤️ {post.likes?.length || 0}</span>
                                    <span>💬 {post.commentCount || 0}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                            <button
                                key={p}
                                onClick={() => setCurrentPage(p)}
                                className={`w-9 h-9 rounded-xl text-sm font-medium ${
                                    currentPage === p ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200'
                                }`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Post Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
                        <div className="flex items-center justify-between p-6 border-b border-gray-100">
                            <h2 className="text-lg font-bold text-gray-800">Create New Post</h2>
                            <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                        </div>
                        <form onSubmit={handleCreatePost} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    value={newPost.title}
                                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                                    placeholder="What's your post about?"
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select
                                    value={newPost.category}
                                    onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {CATEGORIES.filter(c => c !== 'All').map(c => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                                <textarea
                                    value={newPost.content}
                                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                                    placeholder="Share your thoughts, questions, or insights..."
                                    rows={5}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                    required
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 border border-gray-200 text-gray-600 py-2.5 rounded-xl text-sm hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {submitting ? 'Posting...' : 'Post'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}