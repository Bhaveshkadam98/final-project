import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, FolderOpen, ChevronDown } from 'lucide-react';
import { useAuth } from './AuthContext';

const ProfileDropdown = ({ onMyProjectsClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleMyProjects = () => {
    setIsOpen(false);
    if (onMyProjectsClick) {
      onMyProjectsClick();
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 rounded-lg transition-all duration-200 group"
      >
        <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
          {user?.username?.split('').slice(0, 2).join('').toUpperCase() || user?.email?.split('').slice(0, 2).join('').toUpperCase() || 'U'}
        </div>
        <div className="hidden sm:block">
          <span className="text-white text-sm font-medium">
            {user?.username || user?.email?.split('@')[0] || 'User'}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-slate-800/95 backdrop-blur-md rounded-xl border border-slate-700/50 shadow-xl z-50 overflow-hidden">
          {/* User Info Header */}
          <div className="px-6 py-4 border-b border-slate-700/50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {user?.username?.split('').slice(0, 2).join('').toUpperCase() || user?.email?.split('').slice(0, 2).join('').toUpperCase() || 'U'}
              </div>
              <div>
                <p className="text-white font-medium text-sm">
                  {user?.username || user?.email?.split('@')[0] || 'User'}
                </p>
                <p className="text-slate-400 text-xs">
                  {user?.email || 'user@example.com'}
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <button
              onClick={handleMyProjects}
              className="w-full flex items-center space-x-3 px-6 py-3 text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
            >
              <FolderOpen className="w-4 h-4" />
              <span className="text-sm">My Projects</span>
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-6 py-3 text-slate-300 hover:text-red-400 hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;