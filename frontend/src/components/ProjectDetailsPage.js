import React, { useState, useEffect, useRef } from 'react';
import { Play, Code, Heart, ThumbsDown, UserPlus, Share2, Star, Eye, MessageCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from './AuthContext';
import CommentSection from './CommentSection';
import LoginModal from './LoginModal';

const ProjectDetailsPage = ({ projectId: propProjectId, onNavigateBack, projects }) => {
  const projectId = propProjectId || 1;
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [following, setFollowing] = useState(false);
  const [project, setProject] = useState(null);
  const [suggestedProjects, setSuggestedProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [likesCount, setLikesCount] = useState(0);
  const [dislikesCount, setDislikesCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [websocket, setWebsocket] = useState(null);
  
  const { user, isAuthenticated, getAuthHeaders } = useAuth();
  const wsRef = useRef(null);

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
  const API_BASE = `${BACKEND_URL}/api`;
  const WS_BASE = BACKEND_URL.replace('http', 'ws');

  // Enhanced project data with detailed descriptions
  const getAllProjects = () => projects || [
    {
      id: 1,
      title: 'Neural Network Visualizer',
      description: 'Interactive tool for visualizing neural network architectures and training processes with real-time updates.',
      detailed_description: `This comprehensive neural network visualization tool is designed to help students, researchers, and developers understand complex neural network architectures through interactive visualization.

**Key Features:**
• **Real-time Architecture Visualization**: See how data flows through different layers of neural networks
• **Training Process Animation**: Watch weights and biases update during training iterations
• **Multiple Network Types**: Support for CNNs, RNNs, LSTMs, and Transformer architectures
• **Interactive Layer Inspection**: Click on any layer to see detailed information about parameters and activations
• **Performance Metrics Dashboard**: Real-time tracking of loss, accuracy, and other training metrics

**Technical Implementation:**
Built using React.js for the frontend interface and TensorFlow.js for neural network computations. The visualization engine uses D3.js for creating dynamic, interactive diagrams that update in real-time as the network processes data.

**Educational Value:**
This tool has been used in over 50 universities worldwide to teach machine learning concepts. Students can experiment with different architectures, see immediate visual feedback, and gain intuitive understanding of how neural networks learn.

**Future Enhancements:**
• Support for custom layer types
• 3D visualization modes
• Collaborative editing features
• Integration with popular ML frameworks`,
      thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
      rating: '4.8',
      downloads: '2.1k',
      tags: ['React', 'TensorFlow', 'AI', 'Visualization'],
      category: 'Student Tools',
      author: 'Alex Chen',
      likes: 324,
      dislikes: 12,
      views: 1205,
      githubUrl: 'https://github.com/alexchen/neural-viz',
      liveUrl: 'https://neural-visualizer.demo.com',
      visibility: 'public',
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      title: 'Blockchain Wallet Demo',
      description: 'Secure cryptocurrency wallet with multi-chain support and DeFi integration capabilities.',
      detailed_description: `A production-ready cryptocurrency wallet demonstrating best practices in blockchain development and security.

**Core Functionality:**
• **Multi-Chain Support**: Compatible with Ethereum, Bitcoin, Polygon, and Binance Smart Chain
• **DeFi Integration**: Built-in support for popular DeFi protocols like Uniswap, Compound, and Aave
• **Hardware Wallet Integration**: Seamless connection with Ledger and Trezor devices
• **Advanced Security**: Multi-signature support, hierarchical deterministic wallets, and encrypted storage

**Security Features:**
• **End-to-End Encryption**: All private keys are encrypted using AES-256 encryption
• **Biometric Authentication**: Support for fingerprint and face recognition
• **Transaction Signing**: All transactions are signed locally, private keys never leave the device
• **Audit Trail**: Complete transaction history with detailed logging`,
      thumbnail: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&h=400&fit=crop',
      rating: '4.6',
      downloads: '1.8k',
      tags: ['Blockchain', 'Web3', 'Crypto', 'DeFi'],
      category: 'Blockchain',
      author: 'Sarah Johnson',
      likes: 256,
      dislikes: 8,
      views: 892,
      githubUrl: 'https://github.com/sarah/crypto-wallet',
      liveUrl: 'https://cryptowallet.demo.com',
      visibility: 'public',
      createdAt: '2024-01-20'
    },
    {
      id: 3,
      title: 'Password Security Checker',
      description: 'Advanced password strength analyzer with breach detection and security recommendations.',
      detailed_description: `A comprehensive password security tool that goes beyond basic strength checking to provide enterprise-grade password analysis.

**Advanced Analysis Features:**
• **Entropy Calculation**: Scientific measurement of password randomness and unpredictability
• **Pattern Recognition**: Detection of common patterns, keyboard walks, and substitution techniques
• **Dictionary Attacks**: Checks against multiple dictionaries including common passwords, leaked databases, and language-specific word lists
• **Breach Database Integration**: Real-time checking against known data breaches using HaveIBeenPwned API

**Security Recommendations:**
• **Personalized Suggestions**: Context-aware recommendations based on user's security requirements
• **Compliance Checking**: Verification against industry standards (NIST, ISO 27001, PCI DSS)`,
      thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop',
      rating: '4.7',
      downloads: '3.2k',
      tags: ['Security', 'Privacy', 'Tools', 'Authentication'],
      category: 'Cyber Security',
      author: 'Mike Rodriguez',
      likes: 189,
      dislikes: 5,
      views: 743,
      githubUrl: 'https://github.com/mike/password-checker',
      liveUrl: 'https://passwordsec.demo.com',
      visibility: 'public',
      createdAt: '2024-01-25'
    },
    {
      id: 4,
      title: 'Retro Space Shooter',
      description: '2D space shooter game with pixel art graphics and classic arcade gameplay mechanics.',
      detailed_description: `A nostalgic tribute to classic arcade games, built with modern web technologies and featuring engaging gameplay mechanics.

**Game Features:**
• **Classic Arcade Action**: Fast-paced shooting gameplay with increasing difficulty levels
• **Pixel Perfect Art**: Hand-crafted 16-bit style sprites and animations
• **Dynamic Soundtrack**: Chiptune music that adapts to gameplay intensity
• **Power-up System**: Collectible upgrades including multi-shot, shields, and speed boosts`,
      thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=400&fit=crop',
      rating: '4.9',
      downloads: '5.4k',
      tags: ['Game', 'Pixel Art', '2D', 'Arcade'],
      category: 'Games',
      author: 'Emma Davis',
      likes: 412,
      dislikes: 3,
      views: 1567,
      githubUrl: 'https://github.com/emma/space-shooter',
      liveUrl: 'https://spaceshooter.demo.com',
      visibility: 'public',
      createdAt: '2024-02-01'
    },
    {
      id: 5,
      title: 'Study Schedule Planner',
      description: 'Smart scheduling app that helps students organize their study time effectively with AI suggestions.',
      detailed_description: `An intelligent study planning application that combines proven learning science with AI-powered recommendations to optimize student success.

**AI-Powered Features:**
• **Intelligent Scheduling**: ML algorithms analyze your learning patterns to suggest optimal study times
• **Spaced Repetition**: Automatically schedules review sessions based on forgetting curves`,
      thumbnail: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=400&fit=crop',
      rating: '4.5',
      downloads: '2.7k',
      tags: ['Education', 'Planning', 'Productivity', 'AI'],
      category: 'Student Tools',
      author: 'David Kim',
      likes: 298,
      dislikes: 15,
      views: 1034,
      githubUrl: 'https://github.com/david/study-planner',
      liveUrl: 'https://studyplan.demo.com',
      visibility: 'public',
      createdAt: '2024-02-05'
    },
    {
      id: 6,
      title: 'DeFi Yield Tracker',
      description: 'Track and optimize your DeFi investments across multiple protocols with real-time analytics.',
      detailed_description: `A comprehensive DeFi investment tracking and optimization platform that aggregates data from hundreds of protocols to maximize yield opportunities.

**Portfolio Management:**
• **Multi-Protocol Tracking**: Monitor positions across 100+ DeFi protocols
• **Real-time Portfolio Valuation**: Live updates of portfolio value with detailed profit/loss tracking`,
      thumbnail: 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=800&h=400&fit=crop',
      rating: '4.4',
      downloads: '1.9k',
      tags: ['DeFi', 'Finance', 'Analytics', 'Crypto'],
      category: 'Blockchain',
      author: 'Lisa Wang',
      likes: 367,
      dislikes: 21,
      views: 1289,
      githubUrl: 'https://github.com/lisa/defi-tracker',
      liveUrl: 'https://defitracker.demo.com',
      visibility: 'public',
      createdAt: '2024-02-10'
    }
  ];

  const getProjectById = (id) => {
    return getAllProjects().find(p => p.id === id);
  };

  // Load likes/dislikes from localStorage
  const loadInteractionsFromStorage = () => {
    try {
      const likesKey = `devtube_likes_${projectId}`;
      const dislikesKey = `devtube_dislikes_${projectId}`;
      
      const likes = JSON.parse(localStorage.getItem(likesKey) || '[]');
      const dislikes = JSON.parse(localStorage.getItem(dislikesKey) || '[]');
      
      return { likes, dislikes };
    } catch (error) {
      console.error('Error loading interactions from storage:', error);
      return { likes: [], dislikes: [] };
    }
  };

  // Save interactions to localStorage
  const saveInteractionToStorage = (type, users) => {
    try {
      const key = `devtube_${type}_${projectId}`;
      localStorage.setItem(key, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving interactions to storage:', error);
    }
  };

  // Check if user has interacted
  const checkUserInteraction = (type) => {
    if (!isAuthenticated) return false;
    
    try {
      const userEmail = user?.email || 'anonymous@example.com';
      const key = `devtube_${type}_${projectId}`;
      const users = JSON.parse(localStorage.getItem(key) || '[]');
      return users.includes(userEmail);
    } catch (error) {
      return false;
    }
  };

  // Animated Stickman component
  const AnimatedStickman = ({ className = "w-5 h-5" }) => (
    <div className={`${className} relative`}>
      <svg viewBox="0 0 24 24" className="w-full h-full">
        <circle cx="12" cy="4" r="2" fill="currentColor" className="opacity-90">
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,-0.5; 0,0" dur="0.8s" repeatCount="indefinite" />
        </circle>
        <line x1="12" y1="6" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="translate" values="0,0; 0.5,0; 0,0; -0.5,0; 0,0" dur="0.8s" repeatCount="indefinite" />
        </line>
        <line x1="12" y1="9" x2="8" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0 12 9; 15 12 9; 0 12 9; -15 12 9; 0 12 9" dur="0.8s" repeatCount="indefinite" />
        </line>
        <line x1="12" y1="9" x2="16" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0 12 9; -15 12 9; 0 12 9; 15 12 9; 0 12 9" dur="0.8s" repeatCount="indefinite" />
        </line>
        <line x1="12" y1="16" x2="8" y2="20" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0 12 16; 25 12 16; 0 12 16; -25 12 16; 0 12 16" dur="0.8s" repeatCount="indefinite" />
        </line>
        <line x1="12" y1="16" x2="16" y2="20" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0 12 16; -25 12 16; 0 12 16; 25 12 16; 0 12 16" dur="0.8s" repeatCount="indefinite" />
        </line>
      </svg>
    </div>
  );

  // WebSocket connection for real-time updates
  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const ws = new WebSocket(`${WS_BASE}/ws/${projectId}`);
        
        ws.onopen = () => {
          console.log('WebSocket connected for project', projectId);
          setWebsocket(ws);
          wsRef.current = ws;
        };

        ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);
            
            if (message.project_id === projectId.toString()) {
              switch (message.type) {
                case 'like_update':
                  setLikesCount(message.likes_count);
                  break;
                case 'dislike_update':
                  setDislikesCount(message.dislikes_count);
                  break;
                case 'comments_update':
                  setCommentsCount(message.comments_count);
                  break;
              }
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        ws.onclose = () => {
          console.log('WebSocket disconnected');
          setWebsocket(null);
          wsRef.current = null;
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        return ws;
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
        return null;
      }
    };

    const ws = connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [projectId, WS_BASE]);

  // Fetch project data from backend or fallback to local data
  useEffect(() => {
    const fetchProjectData = async () => {
      setLoading(true);
      try {
        // Try to fetch from backend first
        const response = await fetch(`${API_BASE}/projects/${projectId}`);
        if (response.ok) {
          const backendProject = await response.json();
          setProject({
            ...backendProject,
            thumbnail: backendProject.thumbnail || backendProject.image
          });
          setLikesCount(backendProject.likes_count || backendProject.likes || 0);
          setDislikesCount(backendProject.dislikes_count || backendProject.dislikes || 0);
          setCommentsCount(backendProject.comments_count || 0);
        } else {
          throw new Error('Backend project not found');
        }
      } catch (error) {
        console.log('Falling back to local project data');
        // Fallback to local project data
        const localProject = getProjectById(parseInt(projectId));
        if (localProject) {
          setProject({
            ...localProject,
            thumbnail: localProject.thumbnail || localProject.image
          });
          
          // Load persistent interactions
          const { likes, dislikes } = loadInteractionsFromStorage();
          setLikesCount(likes.length);
          setDislikesCount(dislikes.length);
          setCommentsCount(0); // Will be updated by CommentSection
        } else {
          setProject(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProjectData();

    // Set suggested projects
    const others = getAllProjects()
      .filter(p => p.id !== parseInt(projectId))
      .slice(0, 6);
    setSuggestedProjects(others.map(p => ({ ...p, thumbnail: p.thumbnail || p.image })));

    // Check user's current interactions
    if (isAuthenticated) {
      setLiked(checkUserInteraction('likes'));
      setDisliked(checkUserInteraction('dislikes'));
    }
  }, [projectId, API_BASE, isAuthenticated, user]);

  // Handle like button with backend integration and persistence
  const handleLike = async () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    const userEmail = user?.email || 'anonymous@example.com';
    const { likes, dislikes } = loadInteractionsFromStorage();
    
    let newLikes = [...likes];
    let newDislikes = [...dislikes];
    let newLiked = liked;
    
    if (liked) {
      // Remove like
      newLikes = likes.filter(email => email !== userEmail);
      newLiked = false;
    } else {
      // Add like and remove dislike if exists
      newLikes = [...likes.filter(email => email !== userEmail), userEmail];
      newDislikes = dislikes.filter(email => email !== userEmail);
      newLiked = true;
      setDisliked(false);
    }

    // Save to localStorage
    saveInteractionToStorage('likes', newLikes);
    saveInteractionToStorage('dislikes', newDislikes);
    
    // Update local state
    setLiked(newLiked);
    setLikesCount(newLikes.length);
    setDislikesCount(newDislikes.length);

    try {
      // Try backend
      const response = await fetch(`${API_BASE}/likes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ project_id: projectId.toString() })
      });

      if (response.ok) {
        const data = await response.json();
        setLikesCount(data.likes_count);
        setDislikesCount(data.dislikes_count || newDislikes.length);
      }
    } catch (error) {
      console.log('Using local like state');
    }

    // Broadcast via WebSocket
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      websocket.send(JSON.stringify({
        type: 'like_update',
        project_id: projectId,
        likes_count: newLikes.length,
        user_email: userEmail
      }));
    }
  };

  // Handle dislike button
  const handleDislike = async () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }

    const userEmail = user?.email || 'anonymous@example.com';
    const { likes, dislikes } = loadInteractionsFromStorage();
    
    let newLikes = [...likes];
    let newDislikes = [...dislikes];
    let newDisliked = disliked;
    
    if (disliked) {
      // Remove dislike
      newDislikes = dislikes.filter(email => email !== userEmail);
      newDisliked = false;
    } else {
      // Add dislike and remove like if exists
      newDislikes = [...dislikes.filter(email => email !== userEmail), userEmail];
      newLikes = likes.filter(email => email !== userEmail);
      newDisliked = true;
      setLiked(false);
    }

    // Save to localStorage
    saveInteractionToStorage('likes', newLikes);
    saveInteractionToStorage('dislikes', newDislikes);
    
    // Update local state
    setDisliked(newDisliked);
    setLikesCount(newLikes.length);
    setDislikesCount(newDislikes.length);

    try {
      // Try backend
      const response = await fetch(`${API_BASE}/dislikes`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ project_id: projectId.toString() })
      });

      if (response.ok) {
        const data = await response.json();
        setDislikesCount(data.dislikes_count);
        setLikesCount(data.likes_count || newLikes.length);
      }
    } catch (error) {
      console.log('Using local dislike state');
    }

    // Broadcast via WebSocket
    if (websocket && websocket.readyState === WebSocket.OPEN) {
      websocket.send(JSON.stringify({
        type: 'dislike_update',
        project_id: projectId,
        dislikes_count: newDislikes.length,
        user_email: userEmail
      }));
    }
  };

  // Navigate to another project
  const handleProjectClick = (id) => {
    if (onNavigateBack) {
      onNavigateBack(id);
    } else {
      alert(`Navigating to project ${id}`);
    }
  };

  const handleCommentsCountUpdate = (count) => {
    setCommentsCount(count);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <div className="text-white text-xl">Loading project details...</div>
        </div>
      </div>
    );
  }

  // Not found state
  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="text-white text-xl mb-4">Project not found.</div>
          {onNavigateBack && (
            <button
              onClick={() => onNavigateBack()}
              className="px-6 py-3 bg-gradient-to-r from-blue-700 to-red-800 text-white rounded-lg font-medium hover:from-blue-800 hover:to-red-900 transition-all duration-300"
            >
              Back to Projects
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Back button */}
        {onNavigateBack && (
          <button
            onClick={() => onNavigateBack()}
            className="mb-6 flex items-center text-blue-400 hover:text-blue-300 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Projects
          </button>
        )}

        {/* Large Thumbnail */}
        <div className="flex justify-center mb-8">
          <div className="relative group">
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-full max-w-2xl h-80 object-cover rounded-2xl shadow-2xl transition-transform duration-500 group-hover:scale-[1.02]"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=320&fit=crop';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
            <div className="absolute top-4 right-4 flex items-center space-x-2">
              <div className="flex items-center space-x-1 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-white font-medium text-sm">{project.rating || '4.5'}</span>
              </div>
              <div className="bg-green-500/80 backdrop-blur-sm px-3 py-1 rounded-full">
                <span className="text-white font-medium text-sm">{project.downloads || '1.2k'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Title & Description */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">{project.title}</h1>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto mb-6">{project.description}</p>
          
            {/* Stats + Author */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              {/* Category */}
              <span className="text-xs font-medium text-blue-400 bg-blue-400/20 px-3 py-1 rounded-full">
                {project.category}
              </span>

              {/* Rating, Downloads, Views */}
              <div className="flex items-center space-x-6 text-slate-400 text-sm">
                <div className="flex items-center">
                  <Star className="w-4 h-4 mr-1 fill-yellow-400 text-yellow-400" />
                  {project.rating || '4.5'}
                </div>
                <div className="flex items-center">
                  <span className="mr-1">⬇</span>
                  {project.downloads || '1.2k'}
                </div>
                <div className="flex items-center">
                  <Eye className="w-4 h-4 mr-1" />
                  {project.views || 0}
                </div>
                <div className="flex items-center">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  {commentsCount}
                </div>
              </div>

              {/* Author */}
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-red-800 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                  {project.author.split(" ").map((n) => n[0]).join("")}
                </div>
                <span className="text-slate-200">{project.author}</span>
              </div>
            </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {project.tags?.map((tag, i) => (
            <span key={i} className="bg-blue-500/20 border border-blue-400/30 text-blue-300 px-4 py-2 rounded-full text-sm">
              {tag}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-4 rounded-xl flex items-center justify-center space-x-3 hover:scale-105 transition"
            >
              <AnimatedStickman className="w-6 h-6 text-white" />
              <span>Run Project</span>
            </a>
          )}
          
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative bg-gradient-to-r from-blue-700 to-blue-600 text-white px-8 py-4 rounded-xl flex items-center justify-center space-x-3 hover:scale-105 transition"
            >
              <Code className="w-6 h-6 text-white" />
              <span>Get Source Code</span>
            </a>
          )}
        </div>

        {/* Interaction Buttons */}
        <div className="flex justify-center gap-4 mb-12">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-all duration-200 hover:scale-105 ${
              liked 
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' 
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            }`}
          >
            <Heart className={`w-5 h-5 transition-all duration-200 ${liked ? 'fill-current scale-110' : ''}`} />
            <span className="font-medium">{likesCount}</span>
          </button>

          <button
            onClick={handleDislike}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-all duration-200 hover:scale-105 ${
              disliked 
                ? 'bg-slate-600 text-white shadow-lg shadow-slate-600/30' 
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            }`}
          >
            <ThumbsDown className={`w-5 h-5 transition-all duration-200 ${disliked ? 'fill-current scale-110' : ''}`} />
            <span className="font-medium">{dislikesCount}</span>
          </button>

          <button
            onClick={() => setFollowing(!following)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-all duration-200 hover:scale-105 ${
              following 
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' 
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            }`}
          >
            <UserPlus className="w-5 h-5" />
            <span>{following ? 'Following' : 'Follow'}</span>
          </button>

          <button className="flex items-center space-x-2 px-6 py-3 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 transition-all duration-200 hover:scale-105">
            <Share2 className="w-5 h-5" />
            <span>Share</span>
          </button>
        </div>

        {/* Detailed Description Section */}
        {project.detailed_description && (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-8 mb-12">
            <h3 className="text-2xl font-bold text-white mb-6">About This Project</h3>
            <div className="text-slate-300 space-y-4 leading-relaxed">
              {project.detailed_description.split('\n').map((paragraph, index) => {
                if (paragraph.trim() === '') return null;
                
                // Handle bold text with **text**
                if (paragraph.includes('**')) {
                  const parts = paragraph.split(/(\*\*.*?\*\*)/g);
                  return (
                    <p key={index}>
                      {parts.map((part, i) => {
                        if (part.startsWith('**') && part.endsWith('**')) {
                          return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
                        }
                        return part;
                      })}
                    </p>
                  );
                }
                
                // Handle bullet points
                if (paragraph.startsWith('• ')) {
                  return (
                    <div key={index} className="flex items-start">
                      <span className="text-blue-400 mr-2 mt-1">•</span>
                      <span>{paragraph.slice(2)}</span>
                    </div>
                  );
                }
                
                return <p key={index}>{paragraph}</p>;
              })}
            </div>
          </div>
        )}

        {/* Comments Section */}
        <CommentSection 
          projectId={projectId.toString()} 
          websocket={websocket}
          onCommentsCountUpdate={handleCommentsCountUpdate}
        />

        {/* Suggested Projects */}
        <h3 className="text-2xl font-bold text-white mb-8 text-center">More Projects You'll Love</h3>
        <div className="flex space-x-6 overflow-x-auto pb-4 scrollbar-hide">
          {suggestedProjects.map((p) => (
            <div
              key={p.id}
              onClick={() => handleProjectClick(p.id)}
              className="flex-shrink-0 w-80 bg-blue-900/30 rounded-2xl cursor-pointer hover:scale-105 transition duration-300 overflow-hidden"
            >
              <img
                src={p.thumbnail}
                alt={p.title}
                className="w-full h-48 object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=320&h=192&fit=crop';
                }}
              />
              <div className="p-4">
                <h4 className="text-white font-semibold mb-2">{p.title}</h4>
                <p className="text-gray-300 text-sm line-clamp-2">{p.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-blue-300 text-sm">{p.author}</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    <span className="text-gray-300 text-sm">{p.rating || '4.5'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Login Modal */}
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />
    </div>
  );
};

export default ProjectDetailsPage;