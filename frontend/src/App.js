import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { Search, Upload, Play, Users, Star, ExternalLink, X, Github, Globe, Tag, LogIn, LogOut } from 'lucide-react';
import ProjectDetailsPage from './components/ProjectDetailsPage';
import { AuthProvider, useAuth } from './components/AuthContext';
import LoginModal from './components/LoginModal';
import "./App.css";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const helloWorldApi = async () => {
    try {
      const response = await axios.get(`${API}/`);
      console.log(response.data.message);
    } catch (e) {
      console.error(e, `errored out requesting / api`);
    }
  };

  useEffect(() => {
    helloWorldApi();
  }, []);

  return (
    <div>
      <header className="App-header">
        <a
          className="App-link"
          href="https://emergent.sh"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src="https://avatars.githubusercontent.com/in/1201222?s=120&u=2686cf91179bbafbc7a71bfbc43004cf9ae1acea&v=4" />
        </a>
        <p className="mt-5">Building something incredible ~!</p>
        
        {/* Add link to test Firebase Auth */}
        <div className="mt-8">
          <Link 
            to="/firebase-auth-test" 
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            🔥 Test Firebase Authentication
          </Link>
        </div>
      </header>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />}>
            <Route index element={<Home />} />
          </Route>
          <Route path="/firebase-auth-test" element={<TestFirebaseAuth />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
