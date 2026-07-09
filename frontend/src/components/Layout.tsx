import React from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col">
      <Navbar />
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {children}
      </main>
      <footer className="bg-[#050507] border-t border-gray-900 py-6 text-center text-xs text-text-muted">
        <p>&copy; {new Date().getFullYear()} Aura Trading Journal. All rights reserved. Designed for discipline.</p>
      </footer>
    </div>
  );
};

export default Layout;
