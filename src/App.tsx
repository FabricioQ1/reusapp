import { useEffect, useState } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { DemoProvider } from '@/context/DemoContext';
import Header, { type Page } from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppFab from '@/components/WhatsAppFab';
import Home from '@/pages/Home';
import Market from '@/pages/Market';
import Sell from '@/pages/Sell';
import Orders from '@/pages/Orders';
import Tracking from '@/pages/Tracking';
import Auth from '@/pages/Auth';

function AppShell() {
  const [page, setPage] = useState<Page>('home');

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Restore page from hash for basic deep-linking
  useEffect(() => {
    const hash = window.location.hash.replace('#', '') as Page;
    if (['home', 'market', 'sell', 'orders', 'tracking', 'auth'].includes(hash)) setPage(hash);
  }, []);

  useEffect(() => {
    window.location.hash = page;
  }, [page]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header current={page} onNavigate={navigate} />
      <main className="flex-1">
        {page === 'home' && <Home onNavigate={navigate} />}
        {page === 'market' && <Market onNavigate={navigate} />}
        {page === 'sell' && <Sell onNavigate={navigate} />}
        {page === 'orders' && <Orders onNavigate={navigate} />}
        {page === 'tracking' && <Tracking onNavigate={navigate} />}
        {page === 'auth' && <Auth onNavigate={navigate} />}
      </main>
      <Footer onNavigate={navigate} />
      <WhatsAppFab />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DemoProvider>
          <AppShell />
        </DemoProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
