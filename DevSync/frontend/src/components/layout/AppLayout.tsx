import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen bg-[#f8fafc] p-8 lg:p-10 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-300">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
