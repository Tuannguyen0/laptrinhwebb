import { useState, useEffect } from 'react';
import { HomePage } from './components/HomePage';
import { PostDetail } from './components/PostDetail';
import { WritePost } from './components/WritePost';
import { ProfilePage } from './components/ProfilePage';
import { AdminPage } from './components/AdminPage';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { AppProvider, useApp } from './components/AppContext';

function AppContent() {
  const { currentPage, currentUser } = useApp();

  const renderPage = () => {
    if (!currentUser && currentPage !== 'register') {
      return <LoginPage />;
    }

    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'post-detail':
        return <PostDetail />;
      case 'write':
        return <WritePost />;
      case 'edit':
        return <WritePost />;
      case 'profile':
        return <ProfilePage />;
      case 'admin':
        return currentUser?.role === 'admin' ? <AdminPage /> : <HomePage />;
      case 'register':
        return <RegisterPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {renderPage()}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
