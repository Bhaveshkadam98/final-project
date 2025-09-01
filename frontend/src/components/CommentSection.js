import React, { useState, useEffect } from 'react';
import { MessageCircle, Send, Heart, Reply, MoreVertical, Trash2, Edit } from 'lucide-react';
import { useAuth } from './AuthContext';
import LoginModal from './LoginModal';

const CommentSection = ({ projectId, websocket }) => {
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

  // Mock comments data for fallback
  const mockComments = [
    {
      id: 1,
      text: "This is an amazing project! The visualization is really impressive.",
      author: "Tech Enthusiast",
      avatar: "TE",
      timestamp: "2 hours ago",
      likes: 5,
      liked: false,
      replies: [
        {
          id: 2,
          text: "I agree! The real-time updates are smooth.",
          author: "Code Reviewer",
          avatar: "CR",
          timestamp: "1 hour ago",
          likes: 2,
          liked: false
        }
      ]
    },
    {
      id: 3,
      text: "Great work on the UI/UX design. Very clean and intuitive!",
      author: "Designer Pro",
      avatar: "DP",
      timestamp: "4 hours ago", 
      likes: 8,
      liked: false,
      replies: []
    }
  ];

  // Fetch comments
  useEffect(() => {
    const fetchComments = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/projects/${projectId}/comments`);
        if (response.ok) {
          const data = await response.json();
          setComments(data);
        } else {
          throw new Error('Backend not available');
        }
      } catch (error) {
        console.log('Using mock comments data');
        setComments(mockComments);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [projectId, API_BASE]);

  // WebSocket listener for real-time comment updates
  useEffect(() => {
    if (websocket) {
      const handleMessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === 'new_comment' && message.project_id === projectId) {
          setComments(prev => [message.comment, ...prev]);
        }
      };

      websocket.addEventListener('message', handleMessage);
      return () => websocket.removeEventListener('message', handleMessage);
    }
  }, [websocket, projectId]);

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    if (!newComment.trim()) return;

    const commentData = {
      text: newComment,
      project_id: projectId,
      parent_id: replyingTo?.id || null
    };

    try {
      const response = await fetch(`${API_BASE}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(commentData)
      });

      if (response.ok) {
        const comment = await response.json();
        if (replyingTo) {
          // Add reply to existing comment
          setComments(prev => prev.map(c => 
            c.id === replyingTo.id 
              ? { ...c, replies: [...(c.replies || []), comment] }
              : c
          ));
        } else {
          // Add new top-level comment
          setComments(prev => [comment, ...prev]);
        }
      } else {
        throw new Error('Backend submission failed');
      }
    } catch (error) {
      console.log('Adding comment locally');
      // Fallback to local comment
      const localComment = {
        id: Date.now(),
        text: newComment,
        author: user?.username || user?.email || 'Anonymous',
        avatar: (user?.username || user?.email || 'A').substring(0, 2).toUpperCase(),
        timestamp: 'just now',
        likes: 0,
        liked: false,
        replies: []
      };

      if (replyingTo) {
        setComments(prev => prev.map(c => 
          c.id === replyingTo.id 
            ? { ...c, replies: [...(c.replies || []), localComment] }
            : c
        ));
      } else {
        setComments(prev => [localComment, ...prev]);
      }
    }

    setNewComment('');
    setReplyingTo(null);
  };

  const handleLikeComment = async (commentId) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/comments/${commentId}/like`, {
        method: 'POST',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setComments(prev => prev.map(c => 
          c.id === commentId 
            ? { ...c, liked: data.liked, likes: data.likes_count }
            : {
                ...c,
                replies: c.replies?.map(r => 
                  r.id === commentId 
                    ? { ...r, liked: data.liked, likes: data.likes_count }
                    : r
                ) || []
              }
        ));
      }
    } catch (error) {
      console.log('Toggling like locally');
      // Fallback to local toggle
      setComments(prev => prev.map(c => 
        c.id === commentId 
          ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 }
          : {
              ...c,
              replies: c.replies?.map(r => 
                r.id === commentId 
                  ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 }
                  : r
              ) || []
            }
      ));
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
        setComments(prev => prev.filter(c => c.id !== commentId));
      }
    } catch (error) {
      console.log('Deleting comment locally');
      setComments(prev => prev.filter(c => c.id !== commentId));
    }
  };

  const handleEditComment = async (commentId, newText) => {
    try {
      const response = await fetch(`${API_BASE}/comments/${commentId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ text: newText })
      });

      if (response.ok) {
        setComments(prev => prev.map(c => 
          c.id === commentId 
            ? { ...c, text: newText }
            : c
        ));
      }
    } catch (error) {
      console.log('Editing comment locally');
      setComments(prev => prev.map(c => 
        c.id === commentId 
          ? { ...c, text: newText }
          : c
      ));
    }
    
    setEditingComment(null);
    setEditText('');
  };

  const Comment = ({ comment, isReply = false }) => {
    const isAuthor = comment.author === user?.username || comment.author === user?.email;

    return (
      <div className={`${isReply ? 'ml-8 mt-4' : 'mb-6'} bg-slate-700/30 rounded-lg p-4`}>
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {comment.avatar}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-white">{comment.author}</span>
                <span className="text-slate-400 text-sm">{comment.timestamp}</span>
              </div>
              
              {isAuthor && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setEditingComment(comment.id);
                      setEditText(comment.text);
                    }}
                    className="text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="text-slate-400 hover:text-red-400 transition-colors"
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
                  rows="2"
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
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-slate-300 mt-1">{comment.text}</p>
            )}
            
            <div className="flex items-center space-x-4 mt-3">
              <button
                onClick={() => handleLikeComment(comment.id)}
                className={`flex items-center space-x-1 text-sm transition-colors ${
                  comment.liked ? 'text-red-400' : 'text-slate-400 hover:text-red-400'
                }`}
              >
                <Heart className={`w-4 h-4 ${comment.liked ? 'fill-current' : ''}`} />
                <span>{comment.likes}</span>
              </button>
              
              {!isReply && (
                <button
                  onClick={() => setReplyingTo(comment)}
                  className="flex items-center space-x-1 text-slate-400 hover:text-blue-400 transition-colors text-sm"
                >
                  <Reply className="w-4 h-4" />
                  <span>Reply</span>
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Replies */}
        {comment.replies && comment.replies.map(reply => (
          <Comment key={reply.id} comment={reply} isReply={true} />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-8 mb-12">
        <div className="text-center text-slate-400">Loading comments...</div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-8 mb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <MessageCircle className="w-6 h-6 mr-2" />
            Comments ({comments.length})
          </h3>
        </div>

        {/* Comment Form */}
        <form onSubmit={handleSubmitComment} className="mb-8">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-red-800 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {isAuthenticated ? (user?.username || user?.email || 'U').substring(0, 2).toUpperCase() : 'G'}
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
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="3"
                disabled={!isAuthenticated}
              />
              
              {replyingTo && (
                <div className="flex items-center justify-between mt-2 px-3 py-2 bg-blue-900/20 border border-blue-500/30 rounded text-blue-300 text-sm">
                  <span>Replying to {replyingTo.author}</span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="text-blue-400 hover:text-blue-300 ml-2"
                  >
                    Cancel
                  </button>
                </div>
              )}
              
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={!newComment.trim() || !isAuthenticated}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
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
            <div className="text-center py-8 text-slate-400">
              <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No comments yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            comments.map(comment => (
              <Comment key={comment.id} comment={comment} />
            ))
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