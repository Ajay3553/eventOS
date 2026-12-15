import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import { RealtimeAnnouncements } from '../announcements';
import { PageTransition } from '../common/MotionPrimitives';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      <div
        className={`sticky top-0 z-50 transition-shadow duration-200 ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
      </div>

      <RealtimeAnnouncements />

      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      <div
        className={`flex flex-col flex-1 transition-[padding] duration-200 ease-out ${
          sidebarOpen ? 'md:pl-64' : 'md:pl-0'
        }`}
      >
        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
            <PageTransition key={location.pathname}>
              {children || <Outlet />}
            </PageTransition>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Layout;
