import React, { useState, useEffect } from 'react';
import { MessageCircle, Send, Heart, Reply, MoreVertical, Trash2, Edit } from 'lucide-react';
import { useAuth } from './AuthContext';
import LoginModal from './LoginModal';

const CommentSection = ({ projectId, websocket, onCommentsCountUpdate }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');
  
  const { user, isAuthenticated, getAuthHeaders } = useAuth();

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
  const API_BASE = `${BACKEND_URL}/api`;

  // Enhanced mock comments data with more realistic data
  const getMockComments = () => [
    {
      id: 1,
      text: "This is an amazing project! The visualization is really impressive and helps understand neural networks better.",
      author: "Tech Enthusiast",
      author_email: "tech@example.com",
      avatar: "TE",
      timestamp: "2 hours ago",
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      likes: 5,
      liked: false,
      replies: [
        {
          id: 2,
          text: "I agree! The real-time updates are smooth and the UI is very intuitive.",
          author: "Code Reviewer",
          author_email: "reviewer@example.com",
          avatar: "CR",
          timestamp: "1 hour ago",
          created_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          likes: 2,
          liked: false,
          parent_id: 1
        }
      ]
    },
    {
      id: 3,
      text: "Great work on the UI/UX design. Very clean and intuitive! The color scheme is perfect.",
      author: "Designer Pro",
      author_email: "designer@example.com",
      avatar: "DP",
      timestamp: "4 hours ago",
      created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      likes: 8,
      liked: false,
      replies: []
    },
    {
      id: 4,
      text: "Could you add more documentation on how to integrate this with existing projects?",
      author: "Developer Mike",
      author_email: "mike@example.com",
      avatar: "DM",
      timestamp: "6 hours ago",
      created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      likes: 3,
      liked: false,
      replies: [
        {
          id: 5,
          text: "I second this! A comprehensive integration guide would be very helpful.",
          author: "Student Dev",
          author_email: "student@example.com",
          avatar: "SD",
          timestamp: "5 hours ago",
          created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          likes: 1,
          liked: false,
          parent_id: 4
        }
      ]
    }
  ];

  // Load comments from localStorage with projectId key
  const loadCommentsFromStorage = () => {
    try {
      const stored = localStorage.getItem(`devtube_comments_${projectId}`);
      return stored ? JSON.parse(stored) : getMockComments();
    } catch (error) {
      console.error('Error loading comments from storage:', error);
      return getMockComments();
    }
  };

  // Save comments to localStorage
  const saveCommentsToStorage = (commentsData) => {
    try {
      localStorage.setItem(`devtube_comments_${projectId}`, JSON.stringify(commentsData));
    } catch (error) {
      console.error('Error saving comments to storage:', error);
    }
  };

  // Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/projects/${projectId}/comments`);
        if (response.ok) {
          const data = await response.json();
          setComments(data);
          if (onCommentsCountUpdate) {
            onCommentsCountUpdate(data.length);
          }
        } else {
          throw new Error('Backend not available');
        }
      } catch (error) {
        console.log('Using persistent local comments data');
        const localComments = loadCommentsFromStorage();
        setComments(localComments);
        if (onCommentsCountUpdate) {
          onCommentsCountUpdate(localComments.length);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [projectId, API_BASE, onCommentsCountUpdate]);

  // WebSocket listener for real-time comment updates
  useEffect(() => {
    if (websocket) {
      const handleMessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'new_comment' && message.project_id === projectId) {
            setComments(prev => {
              const updated = [message.comment, ...prev];
              saveCommentsToStorage(updated);
              if (onCommentsCountUpdate) {
                onCommentsCountUpdate(updated.length);
              }
              return updated;
            });
          } else if (message.type === 'comment_liked' && message.project_id === projectId) {
            setComments(prev => {
              const updated = updateCommentLikes(prev, message.comment_id, message.likes_count, message.liked);
              saveCommentsToStorage(updated);
              return updated;
            });
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      websocket.addEventListener('message', handleMessage);
      return () => websocket.removeEventListener('message', handleMessage);
    }
  }, [websocket, projectId, onCommentsCountUpdate]);

  const updateCommentLikes = (comments, commentId, likesCount, liked) => {
    return comments.map(comment => {
      if (comment.id === parseInt(commentId)) {
        return { ...comment, likes: likesCount, liked: liked };
      }
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: comment.replies.map(reply => 
            reply.id === parseInt(commentId) 
              ? { ...reply, likes: likesCount, liked: liked }
              : reply
          )
        };
      }
      return comment;
    });
  };

  const formatTimestamp = (timestamp) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return 'just now';
      if (diffInHours < 24) return `${diffInHours} hours ago`;
      if (diffInHours < 48) return 'yesterday';
      return date.toLocaleDateString();
    } catch (error) {
      return timestamp || 'unknown time';
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    if (!newComment.trim()) return;

    const commentData = {
      text: newComment.trim(),
      project_id: projectId,
      parent_id: replyingTo?.id || null
    };

    const tempComment = {
      id: Date.now(),
      text: newComment.trim(),
      author: user?.username || user?.displayName || user?.email?.split('@')[0] || 'Anonymous',
      author_email: user?.email || 'anonymous@example.com',
      avatar: (user?.username || user?.displayName || user?.email || 'A').substring(0, 2).toUpperCase(),
      timestamp: 'just now',
      created_at: new Date().toISOString(),
      likes: 0,
      liked: false,
      replies: replyingTo ? undefined : []
    };

    try {
      const response = await fetch(`${API_BASE}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(commentData)
      });

      if (response.ok) {
        const comment = await response.json();
        updateCommentsState(comment, replyingTo);
      } else {
        throw new Error('Backend submission failed');
      }
    } catch (error) {
      console.log('Adding comment locally with persistence');
      updateCommentsState(tempComment, replyingTo);
    }

    setNewComment('');
    setReplyingTo(null);
  };

  const updateCommentsState = (comment, replyTarget) => {
    setComments(prev => {
      let updated;
      
      if (replyTarget) {
        // Add reply to existing comment
        updated = prev.map(c => 
          c.id === replyTarget.id 
            ? { ...c, replies: [...(c.replies || []), comment] }
            : c
        );
      } else {
        // Add new top-level comment
        updated = [comment, ...prev];
      }
      
      saveCommentsToStorage(updated);
      if (onCommentsCountUpdate) {
        onCommentsCountUpdate(updated.length);
      }
      return updated;
    });
  };

  const handleLikeComment = async (comment) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    const userEmail = user?.email || 'anonymous@example.com';
    const commentLikesKey = `devtube_comment_likes_${comment.id}`;
    
    try {
      // Get current likes from localStorage
      const storedLikes = JSON.parse(localStorage.getItem(commentLikesKey) || '[]');
      const hasLiked = storedLikes.includes(userEmail);
      
      let newLikes;
      let newLiked;
      
      if (hasLiked) {
        // Unlike
        newLikes = storedLikes.filter(email => email !== userEmail);
        newLiked = false;
      } else {
        // Like
        newLikes = [...storedLikes, userEmail];
        newLiked = true;
      }
      
      // Save to localStorage
      localStorage.setItem(commentLikesKey, JSON.stringify(newLikes));
      
      // Try backend first
      const response = await fetch(`${API_BASE}/comments/${comment.id}/like`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      let likesCount = newLikes.length;
      
      if (response.ok) {
        const data = await response.json();
        likesCount = data.likes_count;
      }

      // Update local state
      setComments(prev => {
        const updated = updateCommentLikes(prev, comment.id, likesCount, newLiked);
        saveCommentsToStorage(updated);
        return updated;
      });

      // Broadcast via WebSocket if available
      if (websocket && websocket.readyState === WebSocket.OPEN) {
        websocket.send(JSON.stringify({
          type: 'comment_liked',
          project_id: projectId,
          comment_id: comment.id,
          likes_count: likesCount,
          liked: newLiked,
          user_email: userEmail
        }));
      }
      
    } catch (error) {
      console.error('Error toggling comment like:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/comments/${commentId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        deleteCommentFromState(commentId);
      } else {
        throw new Error('Backend deletion failed');
      }
    } catch (error) {
      console.log('Deleting comment locally');
      deleteCommentFromState(commentId);
    }
  };

  const deleteCommentFromState = (commentId) => {
    setComments(prev => {
      const updated = prev.filter(c => c.id !== commentId)
        .map(c => ({
          ...c,
          replies: c.replies ? c.replies.filter(r => r.id !== commentId) : []
        }));
      
      saveCommentsToStorage(updated);
      if (onCommentsCountUpdate) {
        onCommentsCountUpdate(updated.length);
      }
      return updated;
    });
  };

  const handleEditComment = async (commentId, newText) => {
    if (!newText.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/comments/${commentId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text: newText.trim() })
      });

      if (response.ok) {
        updateCommentText(commentId, newText.trim());
      } else {
        throw new Error('Backend update failed');
      }
    } catch (error) {
      console.log('Editing comment locally');
      updateCommentText(commentId, newText.trim());
    }
    
    setEditingComment(null);
    setEditText('');
  };

  const updateCommentText = (commentId, newText) => {
    setComments(prev => {
      const updated = prev.map(c => {
        if (c.id === commentId) {
          return { ...c, text: newText };
        }
        if (c.replies) {
          return {
            ...c,
            replies: c.replies.map(r => 
              r.id === commentId ? { ...r, text: newText } : r
            )
          };
        }
        return c;
      });
      
      saveCommentsToStorage(updated);
      return updated;
    });
  };

  // Check if user has liked a comment
  const checkUserLike = (commentId) => {
    if (!isAuthenticated) return false;
    
    try {
      const userEmail = user?.email || 'anonymous@example.com';
      const commentLikesKey = `devtube_comment_likes_${commentId}`;
      const storedLikes = JSON.parse(localStorage.getItem(commentLikesKey) || '[]');
      return storedLikes.includes(userEmail);
    } catch (error) {
      return false;
    }
  };

  const Comment = ({ comment, isReply = false }) => {
    const isAuthor = isAuthenticated && (
      comment.author_email === user?.email ||
      comment.author === user?.username ||
      comment.author === user?.displayName
    );
    
    const userHasLiked = checkUserLike(comment.id);

    return (
      <div className={`${isReply ? 'ml-8 mt-4' : 'mb-6'} bg-slate-700/30 rounded-lg p-4 transition-all duration-300 hover:bg-slate-700/40`}>
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {comment.avatar}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-white">{comment.author}</span>
                <span className="text-slate-400 text-sm">
                  {formatTimestamp(comment.created_at || comment.timestamp)}
                </span>
              </div>
              
              {isAuthor && (
                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditingComment(comment.id);
                      setEditText(comment.text);
                    }}
                    className="text-slate-400 hover:text-blue-400 transition-colors p-1"
                    title="Edit comment"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-slate-400 hover:text-red-400 transition-colors p-1"
                    title="Delete comment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            
            {editingComment === comment.id ? (
              <div className="mt-2">
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-600/50 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows="3"
                  autoFocus
                />
                <div className="flex justify-end space-x-2 mt-2">
                  <button
                    onClick={() => {
                      setEditingComment(null);
                      setEditText('');
                    }}
                    className="px-3 py-1 text-slate-400 hover:text-white transition-colors text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleEditComment(comment.id, editText)}
                    disabled={!editText.trim()}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded text-sm transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-slate-300 mt-1 leading-relaxed">{comment.text}</p>
            )}
            
            <div className="flex items-center space-x-4 mt-3">
              <button
                onClick={() => handleLikeComment(comment)}
                className={`flex items-center space-x-1 text-sm transition-all duration-200 hover:scale-105 ${
                  userHasLiked ? 'text-red-400' : 'text-slate-400 hover:text-red-400'
                }`}
                title={userHasLiked ? 'Unlike comment' : 'Like comment'}
              >
                <Heart className={`w-4 h-4 transition-all duration-200 ${userHasLiked ? 'fill-current scale-110' : ''}`} />
                <span className="font-medium">{comment.likes || 0}</span>
              </button>
              
              {!isReply && (
                <button
                  onClick={() => setReplyingTo(comment)}
                  className="flex items-center space-x-1 text-slate-400 hover:text-blue-400 transition-colors text-sm"
                  title="Reply to comment"
                >
                  <Reply className="w-4 h-4" />
                  <span>Reply</span>
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 space-y-4">
            {comment.replies.map(reply => (
              <Comment key={reply.id} comment={reply} isReply={true} />
            ))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-8 mb-12">
        <div className="text-center text-slate-400 py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          Loading comments...
        </div>
      </div>
    );
  }

  const totalComments = comments.reduce((total, comment) => {
    return total + 1 + (comment.replies ? comment.replies.length : 0);
  }, 0);

  return (
    <>
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-8 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <MessageCircle className="w-6 h-6 mr-3 text-blue-400" />
            Comments ({totalComments})
          </h3>
          {isAuthenticated && (
            <div className="text-sm text-slate-400">
              Signed in as {user?.username || user?.displayName || user?.email?.split('@')[0]}
            </div>
          )}
        </div>

        {/* Comment Form */}
        <form onSubmit={handleSubmitComment} className="mb-8">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-red-800 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {isAuthenticated 
                ? (user?.username || user?.displayName || user?.email || 'U').substring(0, 2).toUpperCase() 
                : 'G'
              }
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={
                  isAuthenticated 
                    ? (replyingTo ? `Replying to ${replyingTo.author}...` : "Share your thoughts...")
                    : "Sign in to leave a comment..."
                }
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 resize-none transition-all duration-200"
                rows="3"
                disabled={!isAuthenticated}
              />
              
              {replyingTo && (
                <div className="flex items-center justify-between mt-2 px-3 py-2 bg-blue-900/20 border border-blue-500/30 rounded text-blue-300 text-sm">
                  <span>💬 Replying to <strong>{replyingTo.author}</strong></span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="text-blue-400 hover:text-blue-300 ml-2 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              )}
              
              <div className="flex justify-end mt-3">
                <button
                  type="submit"
                  disabled={!newComment.trim() || !isAuthenticated}
                  className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-all duration-200 hover:scale-105 hover:shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>{replyingTo ? 'Reply' : 'Comment'}</span>
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-1">
          {comments.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h4 className="text-lg font-medium text-slate-300 mb-2">No comments yet</h4>
              <p>Be the first to share your thoughts about this project!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {comments.map(comment => (
                <Comment key={comment.id} comment={comment} />
              ))}
            </div>
          )}
        </div>
      </div>

      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />
    </>
  );
};

export default CommentSection;