import React from 'react';
import { FirebaseAuthProvider } from './components/auth';
import AuthDemo from './components/auth/AuthDemo';
import './App.css';

function TestFirebaseAuth() {
  return (
    <FirebaseAuthProvider>
      <div className="TestFirebaseAuth">
        <AuthDemo />
      </div>
    </FirebaseAuthProvider>
  );
}

export default TestFirebaseAuth;