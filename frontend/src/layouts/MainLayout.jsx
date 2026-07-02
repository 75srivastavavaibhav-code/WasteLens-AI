import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Dynamic ambient mesh background orbs */}
      <div className="mesh-bg-orb mesh-orb-1" />
      <div className="mesh-bg-orb mesh-orb-2" />
      <div className="mesh-bg-orb mesh-orb-3" />

      <Header />
      <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-8 relative z-10">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
