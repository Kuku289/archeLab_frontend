import api from './api';

// ====================================================================
// Mentor Service — user-facing calls
// ====================================================================
export const mentorService = {
    getAllMentors: (expertise = '') => {
        const params = expertise ? `?expertise=${expertise}` : '';
        return api.get(`/mentors${params}`);
    },

    getMentor: (id) => api.get(`/mentors/${id}`),

    registerAsMentor: (data) => api.post('/mentors/register', data),

    aiMatch: (data) => api.post('/mentors/match', data),

    requestMentor: (mentorId, data) => api.post(`/mentors/${mentorId}/request`, data),

    getMyRequests: () => api.get('/mentors/my-requests'),

    updateRequestStatus: (matchId, status) => api.put(`/mentors/requests/${matchId}`, { status }),

    rateMentor: (mentorId, score, review) => api.post(`/mentors/${mentorId}/rate`, { score, review }),
};

// ====================================================================
// Admin Mentor Service — admin dashboard calls
// ====================================================================
export const adminMentorService = {
    getAllMentors: () => api.get('/admin/mentors'),

    createMentor: (data) => api.post('/admin/mentors', data),

    updateMentor: (id, data) => api.put(`/admin/mentors/${id}`, data),

    deleteMentor: (id) => api.delete(`/admin/mentors/${id}`),

    verifyMentor: (id) => api.patch(`/admin/mentors/${id}/verify`),

    setAvailability: (id, availability) =>
        api.patch(`/admin/mentors/${id}/availability`, { availability }),
};