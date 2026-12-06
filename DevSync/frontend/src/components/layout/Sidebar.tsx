import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  MessageSquare,
  FileText,
  Activity,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import Logo from '../ui/Logo';
import { useAuth } from '../../contexts/AuthContext';

const coreNav = [
  { to: '/app/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { to: '/app/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/app/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/app/teams', icon: Users, label: 'Teams' },
];

const collabNav = [
  { to: '/app/chat', icon: MessageSquare, label: 'Channels' },
  { to: '/app/documents', icon: FileText, label: 'Docs' },
  { to: '/app/activity', icon: Activity, label: 'Activity' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderLinks = (items: typeof coreNav) =>
    items.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={onClose}
        className={({ isActive }) =>
          `flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
            isActive
              ? 'bg-zinc-100 text-zinc-950 font-medium'
              : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 font-normal'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <item.icon
              className={`w-4 h-4 flex-shrink-0 ${
                isActive ? 'text-zinc-900' : 'text-zinc-400'
              }`}
            />
            <span className="truncate">{item.label}</span>
          </>
        )}
      </NavLink>
    ));

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-zinc-200 select-none">
      {/* Workspace Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-zinc-200">
        <Link
          to="/app/dashboard"
          onClick={onClose}
          className="flex items-center gap-2.5 min-w-0"
        >
          <Logo size={26} />
          <div className="min-w-0">
            <span className="text-sm font-semibold text-zinc-950 tracking-tight block leading-none">
              DevSync
            </span>
            <span className="text-[11px] text-zinc-500 block mt-0.5 truncate">
              Engineering Workspace
            </span>
          </div>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
            Workspace
          </p>
          <div className="space-y-0.5">{renderLinks(coreNav)}</div>
        </div>

        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
            Collaboration
          </p>
          <div className="space-y-0.5">{renderLinks(collabNav)}</div>
        </div>
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-zinc-200">
        <div className="flex items-center gap-2.5 p-2 rounded-md hover:bg-zinc-50 transition-colors">
          <Link
            to="/app/settings"
            onClick={onClose}
            className="flex items-center gap-2.5 flex-1 min-w-0"
          >
            <div className="w-7 h-7 rounded-md bg-zinc-900 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-zinc-900 truncate leading-tight">
                {user?.name || 'Developer'}
              </p>
              <p className="text-[11px] text-zinc-500 truncate leading-tight mt-0.5">
                {user?.email || 'dev@devsync.dev'}
              </p>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 h-screen fixed left-0 top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-zinc-950/30 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
