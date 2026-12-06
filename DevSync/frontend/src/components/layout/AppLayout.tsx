import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import Logo from '../ui/Logo';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 flex flex-col lg:flex-row">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-20 h-14 bg-white border-b border-zinc-200 px-4 flex items-center justify-between">
        <Link to="/app/dashboard" className="flex items-center gap-2">
          <Logo size={24} />
          <span className="text-sm font-semibold text-zinc-950 tracking-tight">DevSync</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
          className="p-2 rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>
      </header>

      {/* Main Workspace Canvas */}
      <main className="flex-1 lg:ml-60 min-h-[calc(100vh-3.5rem)] lg:min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
