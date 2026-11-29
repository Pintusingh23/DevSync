import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckSquare,
  Users,
  MessageSquare,
  FileText,
  ArrowRight,
  Activity,
  Sparkles,
} from 'lucide-react';
import Logo from '../components/ui/Logo';

const features = [
  {
    icon: FolderKanban,
    title: 'Project Architecture',
    description: 'Keep microservices, client repositories, and APIs synchronized with milestones, deadline tracking, and status health.',
    badge: 'Structure',
  },
  {
    icon: CheckSquare,
    title: 'Dynamic Kanban',
    description: 'Track engineering velocity across sprints with clear priority tagging, drag-ready columns, and instant member assignment.',
    badge: 'Velocity',
  },
  {
    icon: Users,
    title: 'Multi-Tier Teams',
    description: 'Granular permissions (Admin, Manager, Developer, Viewer) designed for high-caliber software engineering teams.',
    badge: 'RBAC',
  },
  {
    icon: MessageSquare,
    title: 'Real-Time Channels',
    description: 'Instant WebSocket discussions with live presence detection, typing indicators, and scoped project rooms.',
    badge: 'Socket.IO',
  },
  {
    icon: FileText,
    title: 'Living Documentation',
    description: 'Markdown-ready architecture specifications, technical designs, and sprint briefs stored side-by-side with code.',
    badge: 'Specs',
  },
  {
    icon: Activity,
    title: 'Domain Audit Trail',
    description: 'Complete trace of project deployments, member promotions, and ticket closures recorded via domain events.',
    badge: 'Observer',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <span className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              DevSync
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
                v1.0
              </span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/20 transition-all transform hover:-translate-y-0.5"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-8">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          The Modern Collaboration Workspace for Developers
        </div>

        <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-slate-950 max-w-4xl mx-auto leading-[1.15] mb-6">
          Architect. Build. Ship.
          <br />
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
            With Complete Clarity.
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          DevSync unites project workflows, Kanban issue boards, real-time developer chat, and live documentation into one fast, clean white platform.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
          <Link
            to="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/25 transition-all hover:scale-[1.02]"
          >
            Start Collaborating Free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-base shadow-sm transition-all hover:border-slate-400"
          >
            Launch Demo Workspace
          </Link>
        </div>

        {/* Mock Interface Card */}
        <div className="max-w-5xl mx-auto rounded-2xl p-1 bg-gradient-to-b from-slate-200 via-slate-100 to-transparent shadow-2xl">
          <div className="bg-white rounded-[15px] border border-slate-200 p-6 md:p-8 text-left shadow-sm">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono text-slate-400 ml-2">devsync://core/sprint-14</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Synced
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-mono text-blue-600 font-semibold"># DEV-102</span>
                <h4 className="text-sm font-semibold text-slate-900 mt-1">Implement WebSocket Gateway</h4>
                <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold border border-amber-200">HIGH</span>
                  <span>In Progress</span>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-mono text-blue-600 font-semibold"># DEV-103</span>
                <h4 className="text-sm font-semibold text-slate-900 mt-1">Clean Modern White Theme</h4>
                <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">DONE</span>
                  <span>Completed</span>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-mono text-blue-600 font-semibold"># DEV-104</span>
                <h4 className="text-sm font-semibold text-slate-900 mt-1">Multi-Channel Notification Strategy</h4>
                <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">MEDIUM</span>
                  <span>Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-200 bg-slate-50/50">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-4">
            Engineered for high-performing tech teams
          </h2>
          <p className="text-slate-600 text-base">
            Clean, accessible, and fast. Everything you need to coordinate projects from PR to production.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 transition-all duration-200 hover:-translate-y-1 shadow-sm group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                  <f.icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 font-semibold">
                  {f.badge}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-10 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <Logo size={22} />
            <span className="font-semibold text-slate-900">DevSync</span> — Modern Developer Platform
          </div>
          <p className="text-xs text-slate-500">
            Built with React 19, NestJS, Tailwind & Prisma.
          </p>
        </div>
      </footer>
    </div>
  );
}
