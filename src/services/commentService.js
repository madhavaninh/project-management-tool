
import api from "./api";

// Get comments for a task
export const getTaskComments = async (taskId) => {
  const response = await api.get(`/comments/task/${taskId}`);
  return response.data.comments;
};

// Add a comment
export const addComment = async (taskId, message) => {
  const response = await api.post(
    `/comments/task/${taskId}`,
    { message }
  );

  return response.data.comment;
};

// Delete a comment
export const deleteComment = async (commentId) => {
  const response = await api.delete(`/comments/${commentId}`);
  return response.data;
};
