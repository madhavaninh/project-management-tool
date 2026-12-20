
import { useEffect, useState, useCallback } from "react";
import { X, Send, Trash2, MessageCircle } from "lucide-react";

import {
  getTaskComments,
  addComment,
  deleteComment
} from "../services/commentService";

import { useAuth } from "../context/AuthContext";
import socket from "../services/socket";

const TaskComments = ({ task, onClose }) => {
  const { user } = useAuth();

  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // FETCH COMMENTS
  const fetchComments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTaskComments(task._id);
      setComments(data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load comments"
      );
    } finally {
      setLoading(false);
    }
  }, [task._id]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  // REAL-TIME SOCKET EVENTS
  useEffect(() => {
    const handleCommentCreated = (data) => {
      if (String(data.taskId) !== String(task._id)) return;

      setComments((previous) => {
        const exists = previous.some(
          (comment) => comment._id === data.comment._id
        );

        if (exists) return previous;

        return [...previous, data.comment];
      });
    };

    const handleCommentDeleted = (data) => {
      if (String(data.taskId) !== String(task._id)) return;

      setComments((previous) =>
        previous.filter(
          (comment) => comment._id !== data.commentId
        )
      );
    };

    socket.on("comment_created", handleCommentCreated);
    socket.on("comment_deleted", handleCommentDeleted);

    return () => {
      socket.off("comment_created", handleCommentCreated);
      socket.off("comment_deleted", handleCommentDeleted);
    };
  }, [task._id]);

  // ADD COMMENT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    try {
      setSending(true);
      setError("");

      const newComment = await addComment(task._id, message.trim());

      // Prevent duplicate when socket event also arrives
      setComments((previous) => {
        const exists = previous.some(
          (comment) => comment._id === newComment._id
        );

        if (exists) return previous;

        return [...previous, newComment];
      });

      setMessage("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add comment"
      );
    } finally {
      setSending(false);
    }
  };

  // DELETE COMMENT
  const handleDelete = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;

    try {
      setError("");
      await deleteComment(commentId);

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete comment"
      );
    }
  };

  return (
    <div className="comments-overlay">
      <div className="comments-modal">

        <div className="comments-header">
          <div>
            <MessageCircle size={20} />
            <h3>Task Discussion</h3>
          </div>

          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="comments-task-title">
          <span>Task</span>
          <h4>{task.title}</h4>
        </div>

        {error && (
          <p className="project-error">{error}</p>
        )}

        <div className="comments-list">

          {loading ? (
            <p className="project-message">Loading comments...</p>
          ) : comments.length === 0 ? (
            <div className="comments-empty">
              <MessageCircle size={30} />
              <p>No comments yet.</p>
              <span>Start the team discussion!</span>
            </div>
          ) : (
            comments.map((comment) => (
              <div className="comment-item" key={comment._id}>

                <div className="comment-avatar">
                  {(comment.user?.name || "U")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="comment-content">

                  <div className="comment-meta">
                    <strong>
                      {comment.user?.name || "Unknown User"}
                    </strong>

                    <span>
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p>{comment.message}</p>

                  {String(comment.user?._id) === String(user?.id) && (
                    <button
                      className="comment-delete"
                      onClick={() => handleDelete(comment._id)}
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  )}

                </div>
              </div>
            ))
          )}

        </div>

        <form className="comment-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Write a comment..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <button type="submit" disabled={sending || !message.trim()}>
            <Send size={17} />
          </button>
        </form>

      </div>
    </div>
  );
};

export default TaskComments;
