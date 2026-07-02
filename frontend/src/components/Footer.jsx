import React from 'react';
import { Layers } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-[#05070e] py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center space-x-3 mb-6 md:mb-0">
          <Layers className="h-5 w-5 text-accent-cyan" />
          <span className="font-bold text-gray-200 tracking-tight">WasteLens AI</span>
        </div>
        
        <div className="flex flex-col md:flex-row items-center space-x-0 md:space-x-8 space-y-4 md:space-y-0 text-xs text-text-muted">
          <span>&copy; {new Date().getFullYear()} WasteLens AI Inc. All rights reserved.</span>
          <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-gray-300 transition-colors">Support</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
