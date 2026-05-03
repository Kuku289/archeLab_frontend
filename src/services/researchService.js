// ====================================================================
// Research Service - Project CRUD + Chat + Comments + Collaborators
// ====================================================================

import api from './api';

// ── Projects ──────────────────────────────────────────────────────

export const createProject = async (projectData) => {
  try {
    const response = await api.post('/research/create', projectData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to create project' };
  }
};

export const getUserProjects = async () => {
  try {
    const response = await api.get('/research/my-projects');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch projects' };
  }
};

export const getProjectById = async (projectId) => {
  try {
    const response = await api.get(`/research/${projectId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch project' };
  }
};

export const deleteProject = async (projectId) => {
  try {
    const response = await api.delete(`/research/${projectId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to delete project' };
  }
};

// ── AI Chat ───────────────────────────────────────────────────────

export const chatWithProject = async (projectId, question, history = []) => {
  try {
    const response = await api.post(`/research/${projectId}/chat`, { question, history });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to get AI response' };
  }
};

// ── Comments ──────────────────────────────────────────────────────

export const getProjectComments = async (projectId) => {
  try {
    const response = await api.get(`/research/${projectId}/comments`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch comments' };
  }
};

export const addComment = async (projectId, content, parentCommentId = null) => {
  try {
    const response = await api.post(`/research/${projectId}/comments`, {
      content,
      parentCommentId,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to add comment' };
  }
};

export const updateComment = async (commentId, content) => {
  try {
    const response = await api.put(`/research/comments/${commentId}`, { content });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to update comment' };
  }
};

export const deleteComment = async (commentId) => {
  try {
    const response = await api.delete(`/research/comments/${commentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to delete comment' };
  }
};

// ── Collaborators ─────────────────────────────────────────────────

export const getCollaborators = async (projectId) => {
  try {
    const response = await api.get(`/research/${projectId}/collaborators`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to fetch collaborators' };
  }
};

export const addCollaborator = async (projectId, collaboratorEmail) => {
  try {
    const response = await api.post(`/research/${projectId}/collaborators`, {
      collaboratorEmail,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to add collaborator' };
  }
};

export const removeCollaborator = async (projectId, userId) => {
  try {
    const response = await api.delete(`/research/${projectId}/collaborators/${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to remove collaborator' };
  }
};