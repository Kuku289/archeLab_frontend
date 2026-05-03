import api from './api';

export const forumService = {
    getPosts: (page = 1, category = '') => {
        const params = new URLSearchParams({ page, limit: 10 });
        if (category) params.append('category', category);
        return api.get(`/forum?${params}`);
    },

    getPost: (id) => api.get(`/forum/${id}`),

    createPost: (data) => api.post('/forum', data),

    updatePost: (id, data) => api.put(`/forum/${id}`, data),

    deletePost: (id) => api.delete(`/forum/${id}`),

    toggleLike: (id) => api.post(`/forum/${id}/like`),

    addComment: (id, content) => api.post(`/forum/${id}/comments`, { content }),

    deleteComment: (postId, commentId) => api.delete(`/forum/${postId}/comments/${commentId}`)
};