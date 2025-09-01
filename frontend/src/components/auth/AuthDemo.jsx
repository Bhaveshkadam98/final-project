import React, { useState } from 'react';
import { useFirebaseAuth } from './FirebaseAuthProvider';
import FirebaseSignIn from './FirebaseSignIn';
import { LogOut, User, Mail, Shield, CheckCircle, XCircle } from 'lucide-react';

const AuthDemo = () => {
  const { user, loading, isAuthenticated, logout } = useFirebaseAuth();
  const [showSignIn, setShowSignIn] = useState(false);

  const handleSignOut = async () => {
    try {
      await logout();
      setShowSignIn(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleSignInSuccess = (user) => {
    console.log('User signed in:', user);
    setShowSignIn(false);
  };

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

  if (showSignIn) {
    return (
      <FirebaseSignIn 
        onSuccess={handleSignInSuccess}
        onClose={() => setShowSignIn(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Firebase Authentication Demo
          </h1>
          <p className="text-slate-400 text-lg">
            Complete authentication system with email/password and forgot password functionality
          </p>
        </div>

        {isAuthenticated ? (
          /* Authenticated User Dashboard */
          <div className="bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-700/50 p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Welcome back!</h2>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* User Info Card */}
            <div className="bg-slate-700/50 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                User Information
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-sm text-slate-400">Email</p>
                    <p className="text-white">{user?.email}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="text-sm text-slate-400">Display Name</p>
                    <p className="text-white">{user?.displayName || 'Not set'}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-purple-400" />
                  <div>
                    <p className="text-sm text-slate-400">User ID</p>
                    <p className="text-white font-mono text-sm">{user?.uid?.substring(0, 20)}...</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {user?.emailVerified ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-400" />
                  )}
                  <div>
                    <p className="text-sm text-slate-400">Email Verified</p>
                    <p className={`${user?.emailVerified ? 'text-green-400' : 'text-red-400'}`}>
                      {user?.emailVerified ? 'Verified' : 'Not Verified'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Info */}
            <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3">
                🎉 Authentication Features Included:
              </h3>
              <ul className="space-y-2 text-slate-300">
                <li>✅ Email/Password Sign In & Sign Up</li>
                <li>✅ Forgot Password with Email Reset</li>
                <li>✅ Real-time Authentication State</li>
                <li>✅ Form Validation & Error Handling</li>
                <li>✅ Loading States & User Feedback</li>
                <li>✅ Protected Routes Component</li>
                <li>✅ Responsive Design with Tailwind</li>
              </ul>
            </div>
          </div>
        ) : (
          /* Not Authenticated - Sign In Prompt */
          <div className="bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-700/50 p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-red-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <User className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Sign in to your account or create a new one to access all features. 
              The authentication system includes email/password login and forgot password functionality.
            </p>
            
            <button
              onClick={() => setShowSignIn(true)}
              className="px-8 py-3 bg-gradient-to-r from-blue-700 to-red-800 text-white rounded-lg font-medium hover:from-blue-800 hover:to-red-900 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30"
            >
              Sign In / Sign Up
            </button>

            {/* Instructions */}
            <div className="mt-8 bg-slate-700/30 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3">
                How to Use:
              </h3>
              <div className="text-left text-slate-300 space-y-2">
                <p><strong>1.</strong> Click "Sign In / Sign Up" above</p>
                <p><strong>2.</strong> Create a new account or sign in with existing credentials</p>
                <p><strong>3.</strong> Use "Forgot your password?" if you need to reset</p>
                <p><strong>4.</strong> Once signed in, you'll see your user dashboard</p>
              </div>
            </div>
          </div>
        )}

        {/* Implementation Guide */}
        <div className="mt-8 bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-700/50 p-8">
          <h2 className="text-2xl font-bold text-white mb-4">
            🚀 How to Import & Use
          </h2>
          
          <div className="bg-slate-900/50 rounded-lg p-4 mb-4">
            <pre className="text-sm text-green-400 overflow-x-auto">
{`// Import the components you need
import { 
  FirebaseSignIn,
  FirebaseAuthProvider, 
  useFirebaseAuth,
  ProtectedRoute 
} from './components/auth';

// Wrap your app with the provider
function App() {
  return (
    <FirebaseAuthProvider>
      <YourAppContent />
    </FirebaseAuthProvider>
  );
}

// Use the auth hook in any component
function YourComponent() {
  const { user, isAuthenticated, logout } = useFirebaseAuth();
  
  return (
    <div>
      {isAuthenticated ? (
        <p>Welcome {user.email}!</p>
      ) : (
        <FirebaseSignIn onSuccess={(user) => console.log('Signed in:', user)} />
      )}
    </div>
  );
}`}
            </pre>
          </div>

          <div className="text-slate-300 space-y-2">
            <p><strong>Files Created:</strong></p>
            <ul className="list-disc list-inside ml-4 space-y-1 text-sm">
              <li><code>src/firebase/config.js</code> - Firebase configuration</li>
              <li><code>src/components/auth/FirebaseSignIn.jsx</code> - Main sign-in component</li>
              <li><code>src/components/auth/FirebaseAuthProvider.jsx</code> - Auth context provider</li>
              <li><code>src/components/auth/ProtectedRoute.jsx</code> - Route protection component</li>
              <li><code>src/components/auth/index.js</code> - Barrel exports</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthDemo;