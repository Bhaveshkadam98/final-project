import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Search, Upload, Play, Users, Star, ExternalLink, X, Github, Globe, Tag, LogIn, LogOut } from 'lucide-react';
import ProjectDetailsPage from './components/ProjectDetailsPage';
import { AuthProvider, useAuth } from './components/AuthContext';
import LoginModal from './components/LoginModal';
import ProfileDropdown from './components/ProfileDropdown';
import MyProjectsPage from './components/MyProjectsPage';
import axios from 'axios';
import "./App.css";

// Project data - can be moved to backend later
const initialProjects = [
  {
    id: 1,
    title: 'Neural Network Visualizer',
    category: 'Student Tools',
    description: 'Interactive tool for visualizing neural network architectures and training processes.',
    author: 'Alex Chen',
    likes: 324,
    views: 1205,
    image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=200&fit=crop',
    githubUrl: 'https://github.com/alexchen/neural-viz',
    liveUrl: 'https://neural-visualizer.demo.com',
    tags: ['react', 'tensorflow', 'visualization'],
    visibility: 'public',
    createdAt: '2024-01-15'
  },
  {
    id: 2,
    title: 'Blockchain Wallet Demo',
    category: 'Blockchain',
    description: 'Secure cryptocurrency wallet with multi-chain support and DeFi integration.',
    author: 'Sarah Johnson',
    likes: 256,
    views: 892,
    image: 'https://images.unsplash.com/photo-1640340434855-6084b1f4901c?w=400&h=200&fit=crop',
    githubUrl: 'https://github.com/sarah/crypto-wallet',
    liveUrl: 'https://cryptowallet.demo.com',
    tags: ['blockchain', 'web3', 'cryptocurrency'],
    visibility: 'public',
    createdAt: '2024-01-20'
  },
  {
    id: 3,
    title: 'Password Security Checker',
    category: 'Cyber Security',
    description: 'Advanced password strength analyzer with breach detection and recommendations.',
    author: 'Mike Rodriguez',
    likes: 189,
    views: 743,
    image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=400&h=200&fit=crop',
    githubUrl: 'https://github.com/mike/password-checker',
    liveUrl: 'https://passwordsec.demo.com',
    tags: ['security', 'javascript', 'privacy'],
    visibility: 'public',
    createdAt: '2024-01-25'
  },
  {
    id: 4,
    title: 'Retro Space Shooter',
    category: 'Games',
    description: '2D space shooter game with pixel art graphics and classic arcade gameplay.',
    author: 'Emma Davis',
    likes: 412,
    views: 1567,
    image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&h=200&fit=crop',
    githubUrl: 'https://github.com/emma/space-shooter',
    liveUrl: 'https://spaceshooter.demo.com',
    tags: ['game', 'javascript', 'pixel-art'],
    visibility: 'public',
    createdAt: '2024-02-01'
  },
  {
    id: 5,
    title: 'Study Schedule Planner',
    category: 'Student Tools',
    description: 'Smart scheduling app that helps students organize their study time effectively.',
    author: 'David Kim',
    likes: 298,
    views: 1034,
    image: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=400&h=200&fit=crop',
    githubUrl: 'https://github.com/david/study-planner',
    liveUrl: 'https://studyplan.demo.com',
    tags: ['productivity', 'education', 'calendar'],
    visibility: 'public',
    createdAt: '2024-02-05'
  },
  {
    id: 6,
    title: 'DeFi Yield Tracker',
    category: 'Blockchain',
    description: 'Track and optimize your DeFi investments across multiple protocols.',
    author: 'Lisa Wang',
    likes: 367,
    views: 1289,
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=200&fit=crop',
    githubUrl: 'https://github.com/lisa/defi-tracker',
    liveUrl: 'https://defitracker.demo.com',
    tags: ['defi', 'blockchain', 'finance'],
    visibility: 'public',
    createdAt: '2024-02-10'
  }
];

// Main Landing Page Component
const DevTubeLanding = ({ projects, addProject }) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [currentView, setCurrentView] = useState('discover'); // 'discover' or 'myprojects'
  const navigate = useNavigate();

  // Test backend connection
  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
  const API = `${BACKEND_URL}/api`;

  useEffect(() => {
    const testApi = async () => {
      try {
        const response = await axios.get(`${API}/`);
        console.log('Backend connected:', response.data.message);
      } catch (e) {
        console.error('Backend connection failed:', e);
      }
    };
    testApi();
  }, [API]);

  const handleProjectClick = (project) => {
    navigate(`/project/${project.id}`);
  };

  const handleMyProjectsClick = () => {
    setCurrentView('myprojects');
  };

  const handleBackToDiscover = () => {
    setCurrentView('discover');
  };

  // Show My Projects page if requested
  if (currentView === 'myprojects') {
    return (
      <MyProjectsPage 
        onBack={handleBackToDiscover}
        userProjects={projects}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <div className="flex">
        <Sidebar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
        <div className="flex-1 ml-64">
          <Header
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            setShowUploadForm={setShowUploadForm}
            onMyProjectsClick={handleMyProjectsClick}
          />
          <MainContent
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            projects={projects}
            onProjectClick={handleProjectClick}
          />
        </div>
      </div>

      {showUploadForm && (
        <UploadForm
          onClose={() => setShowUploadForm(false)}
          onSubmit={(newProject) => {
            addProject(newProject);
            setShowUploadForm(false);
          }}
        />
      )}
    </div>
  );
};

// Project Details Route Wrapper
const ProjectDetailsRoute = ({ projects }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const handleBack = (newProjectId) => {
    if (newProjectId) {
      navigate(`/project/${newProjectId}`);
    } else {
      navigate('/');
    }
  };

  return (
    <ProjectDetailsPage 
      projectId={parseInt(id)} 
      onNavigateBack={handleBack}
      projects={projects}
    />
  );
};

// Sidebar Component
const Sidebar = ({ activeCategory, setActiveCategory }) => {
  const categories = [
    { name: 'All', icon: '🌟' },
    { name: 'Games', icon: '🎮' },
    { name: 'Student Tools', icon: '📚' },
    { name: 'Blockchain', icon: '⛓️' },
    { name: 'Cyber Security', icon: '🔒' },
    { name: 'Profile', icon: '👤' }
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-slate-800/95 backdrop-blur-md border-r border-slate-700/50 z-10">
      <div className="p-6">
        <div className="flex items-center mb-8">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-red-800 rounded-lg flex items-center justify-center mr-3">
            <Play className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">DevTube</h1>
        </div>

        <nav className="space-y-2">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => setActiveCategory(category.name)}
              className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-all duration-300 hover:bg-slate-700/50 hover:shadow-lg hover:shadow-blue-500/20 ${
                activeCategory === category.name
                  ? 'bg-gradient-to-r from-blue-700 to-red-800 text-white shadow-lg shadow-blue-500/30'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span className="mr-3 text-lg">{category.icon}</span>
              <span className="font-medium">{category.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

// Header Component
const Header = ({ searchQuery, setSearchQuery, setShowUploadForm, onMyProjectsClick }) => {
  const { user, isAuthenticated } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-20 bg-slate-800/95 backdrop-blur-md border-b border-slate-700/50">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-red-800 rounded-lg flex items-center justify-center">
              <Play className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => setShowUploadForm(true)}
                  className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-700 to-red-800 text-white rounded-lg font-medium hover:from-blue-800 hover:to-red-900 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30 hover:scale-105"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Upload Project
                </button>
                
                <ProfileDropdown onMyProjectsClick={onMyProjectsClick} />
              </>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-700 to-red-800 text-white rounded-lg font-medium hover:from-blue-800 hover:to-red-900 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30 hover:scale-105"
              >
                <LogIn className="w-5 h-5 mr-2" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>
      
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />
    </>
  );
};

// Main Content Component
const MainContent = ({ activeCategory, searchQuery, projects, onProjectClick }) => {
  const filteredProjects = projects.filter(project => {
    const matchesCategory = activeCategory === 'All' || project.category === activeCategory;
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          {activeCategory === 'All' ? 'Discover Projects' : activeCategory}
        </h2>
        <p className="text-slate-400">
          {filteredProjects.length} projects found
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} onClick={() => onProjectClick(project)} />
        ))}
      </div>
    </main>
  );
};

// Project Card Component
const ProjectCard = ({ project, index, onClick }) => {
  if (!project) {
    console.error('ProjectCard received undefined project:', { project, index });
    return (
      <div className="bg-red-900/20 border border-red-500 rounded-xl p-4 text-red-400">
        <p>Error: Project data is missing</p>
      </div>
    );
  }

  if (!project.id || !project.title) {
    console.error('ProjectCard received invalid project data:', project);
    return (
      <div className="bg-yellow-900/20 border border-yellow-500 rounded-xl p-4 text-yellow-400">
        <p>Error: Project data is incomplete</p>
        <p>Missing: {!project.id ? 'id' : ''} {!project.title ? 'title' : ''}</p>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="group bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 overflow-hidden transition-all duration-700 hover:bg-slate-800/70 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/20 hover:scale-105 cursor-pointer"
    >
      <div className="relative overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=192&fit=crop';
          }}
        />
        <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span className="text-white text-sm">→</span>
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-blue-400 bg-blue-400/20 px-2 py-1 rounded-full">
            {project.category || 'Uncategorized'}
          </span>
          <div className="flex items-center space-x-3 text-slate-400 text-sm">
            <div className="flex items-center">
              <span className="text-red-400 mr-1">♥</span>
              {project.likes || 0}
            </div>
            <div className="flex items-center">
              <span className="text-slate-400 mr-1">👁</span>
              {project.views || 0}
            </div>
          </div>
        </div>
        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
          {project.title}
        </h3>
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">
          {project.description || 'No description available'}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-red-800 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
              {project.author ? project.author.split(" ").map((n) => n[0]).join("") : "??"}
            </div>
            <span className="text-slate-300 text-sm">{project.author || 'Unknown Author'}</span>
          </div>
          <span className="text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium">
            View Project →
          </span>
        </div>
      </div>
    </div>
  );
};

// Upload Form Component
const UploadForm = ({ onClose, onSubmit }) => {
  const { isAuthenticated, user, getAuthHeaders } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    detailed_description: '',
    category: 'Games',
    githubUrl: '',
    liveUrl: '',
    tags: '',
    visibility: 'public',
    thumbnail: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
  const API_BASE = `${BACKEND_URL}/api`;

  const categories = ['Games', 'Student Tools', 'Blockchain', 'Cyber Security'];

  // Default thumbnail URL
  const defaultThumbnail = 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=200&fit=crop';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !isAuthenticated) return;

    setIsSubmitting(true);
    try {
      const projectData = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
        author: user?.username || user?.displayName || user?.email || 'Anonymous',
        image: formData.thumbnail || defaultThumbnail,
        thumbnail: formData.thumbnail || defaultThumbnail,
        likes: 0,
        views: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };

      // Try backend first
      const response = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(projectData)
      });

      if (response.ok) {
        const newProject = await response.json();
        onClose();
        // Optionally refresh the page or update state
        window.location.reload();
      } else {
        throw new Error('Backend submission failed');
      }
    } catch (error) {
      console.log('Falling back to local submission');
      // Fallback to local submission
      const projectData = {
        ...formData,
        id: Date.now(), // Simple ID generation for local projects
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
        author: user?.username || user?.displayName || user?.email || 'Anonymous',
        image: formData.thumbnail || defaultThumbnail,
        thumbnail: formData.thumbnail || defaultThumbnail,
        likes: 0,
        views: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };
      
      onSubmit(projectData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-slate-800/95 backdrop-blur-md rounded-xl border border-slate-700/50 w-full max-w-md p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Sign In Required</h2>
          <p className="text-slate-300 mb-6">You need to sign in to upload projects.</p>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gradient-to-r from-blue-700 to-red-800 text-white rounded-lg font-medium hover:from-blue-800 hover:to-red-900 transition-all duration-300"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800/95 backdrop-blur-md rounded-xl border border-slate-700/50 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <Upload className="w-6 h-6 mr-3" />
            Create a new project
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Project name *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter project name"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your project..."
              rows={4}
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Detailed Description
            </label>
            <textarea
              name="detailed_description"
              value={formData.detailed_description}
              onChange={handleInputChange}
              placeholder="Provide a comprehensive description with features, technical details, and implementation notes..."
              rows={8}
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Thumbnail Image URL
            </label>
            <input
              type="url"
              name="thumbnail"
              value={formData.thumbnail}
              onChange={handleInputChange}
              placeholder="https://example.com/image.jpg (optional - default will be used if empty)"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-slate-500 text-xs mt-1">
              Leave empty to use default thumbnail
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="bg-slate-700">{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Author
              </label>
              <input
                type="text"
                value={user?.username || user?.displayName || user?.email || ''}
                disabled
                className="w-full px-3 py-2 bg-slate-600/50 border border-slate-600 rounded-lg text-slate-300 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Github className="w-4 h-4 inline mr-1" />
              GitHub Repository
            </label>
            <input
              type="url"
              name="githubUrl"
              value={formData.githubUrl}
              onChange={handleInputChange}
              placeholder="https://github.com/username/repo"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Globe className="w-4 h-4 inline mr-1" />
              Live Demo URL
            </label>
            <input
              type="url"
              name="liveUrl"
              value={formData.liveUrl}
              onChange={handleInputChange}
              placeholder="https://your-project.com"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              <Tag className="w-4 h-4 inline mr-1" />
              Tags (comma-separated)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              placeholder="react, javascript, web-app"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Visibility
            </label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={formData.visibility === 'public'}
                  onChange={handleInputChange}
                  className="mr-2 text-blue-500"
                />
                <span className="text-slate-300">Public</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="visibility"
                  value="private"
                  checked={formData.visibility === 'private'}
                  onChange={handleInputChange}
                  className="mr-2 text-blue-500"
                />
                <span className="text-slate-300">Private</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-4 border-t border-slate-700/50">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-gradient-to-r from-blue-700 to-red-800 text-white rounded-lg font-medium hover:from-blue-800 hover:to-red-900 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30 disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main App Component with Routing
function App() {
  // Move projects state to App level so it can be shared between routes
  const [projects, setProjects] = useState(initialProjects);

  const addProject = (newProject) => {
    const project = {
      ...newProject,
      id: newProject.id || projects.length + 1,
      likes: newProject.likes || 0,
      views: newProject.views || 0,
      image: newProject.image || newProject.thumbnail || 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=200&fit=crop',
      tags: Array.isArray(newProject.tags) ? newProject.tags : (newProject.tags ? newProject.tags.split(',').map(tag => tag.trim()) : []),
      createdAt: newProject.createdAt || new Date().toISOString().split('T')[0]
    };
    setProjects([project, ...projects]);
  };

  return (
    <AuthProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route 
              path="/" 
              element={<DevTubeLanding projects={projects} addProject={addProject} />} 
            />
            <Route 
              path="/project/:id" 
              element={<ProjectDetailsRoute projects={projects} />} 
            />
          </Routes>
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;