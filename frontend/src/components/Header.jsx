import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useAnalysis } from '../hooks/useAnalysis';

const Header = () => {
  const { resetAnalysis, uploadedData } = useAnalysis();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoClick = () => {
    resetAnalysis();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div 
          onClick={handleLogoClick}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="p-2 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/10 group-hover:scale-105 transition-transform duration-200">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white">WasteLens <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">AI</span></span>
          </div>
        </div>

        <nav className="flex items-center space-x-6">
          <Link 
            to="/" 
            className={`text-sm font-medium transition-colors ${
              location.pathname === '/' ? 'text-accent-cyan' : 'text-gray-400 hover:text-white'
            }`}
          >
            Home
          </Link>
          <Link 
            to="/upload" 
            className={`text-sm font-medium transition-colors ${
              location.pathname === '/upload' ? 'text-accent-cyan' : 'text-gray-400 hover:text-white'
            }`}
          >
            Upload
          </Link>
          
          {uploadedData && (
            <button
              onClick={() => {
                resetAnalysis();
                navigate('/upload');
              }}
              className="text-xs border border-gray-800 hover:border-gray-700 bg-gray-900/60 px-3 py-1.5 rounded-md text-gray-400 hover:text-white transition-colors"
            >
              Reset Session
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
