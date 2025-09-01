import React from 'react';
import { useFirebaseAuth } from './FirebaseAuthProvider';
import FirebaseSignIn from './FirebaseSignIn';

const ProtectedRoute = ({ children, fallback = null }) => {
  const { user, loading, isAuthenticated } = useFirebaseAuth();

  // Show loading spinner while checking auth state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  // Show sign-in page if not authenticated
  if (!isAuthenticated) {
    return fallback || <FirebaseSignIn />;
  }

  // Render protected content if authenticated
  return children;
};

export default ProtectedRoute;