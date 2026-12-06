import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Clock,
  FileCode2,
  GitBranch,
  Hash,
  Lock,
  Terminal,
} from 'lucide-react';
import Logo from '../components/ui/Logo';

const sampleIssues = [
  {
    key: 'DEV-104',
    title: 'Add Redis adapter for multi-node WebSocket rooms',
    status: 'In Progress',
    statusDot: 'bg-blue-600',
    priority: 'High',
    assignee: 'PS',
    updated: '4m ago',
  },
  {
    key: 'DEV-105',
    title: 'Enforce strict RBAC guards on team mutation routes',
    status: 'In Review',
    statusDot: 'bg-amber-500',
    priority: 'Urgent',
    assignee: 'AR',
    updated: '18m ago',
  },
  {
    key: 'DEV-106',
    title: 'Auto-increment document revision history on save',
    status: 'Done',
    statusDot: 'bg-emerald-600',
    priority: 'Medium',
    assignee: 'KM',
    updated: '1h ago',
  },
  {
    key: 'DEV-107',
    title: 'Compound index on tasks(projectId, status)',
    status: 'To Do',
    statusDot: 'bg-zinc-400',
    priority: 'Medium',
    assignee: 'PS',
    updated: '3h ago',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950 selection:bg-blue-600/15 selection:text-blue-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 h-14 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <Logo size={26} />
              <span className="text-sm font-semibold tracking-tight text-zinc-950">
                DevSync
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-600">
              <a href="#workspace" className="hover:text-zinc-950 transition-colors">
                Workspace
              </a>
              <a href="#architecture" className="hover:text-zinc-950 transition-colors">
                Capabilities
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-md text-[13px] font-medium text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="px-3.5 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 pb-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Issue tracking, real-time channels, and living specs
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-zinc-950 leading-[1.12] mb-5">
            The unified workspace for software teams that ship.
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 leading-relaxed mb-8 max-w-xl">
            Stop context-switching between issue trackers, chat threads, and stale wikis. DevSync keeps sprint tasks, WebSocket discussions, and versioned technical docs in one fast interface.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
            >
              Create workspace <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-sm font-medium transition-colors"
            >
              Open existing workspace
            </Link>
          </div>
        </div>

        {/* Product Surface Preview */}
        <div id="workspace" className="mt-14 rounded-lg border border-zinc-200 bg-white shadow-sm overflow-hidden">
          {/* Window Chrome */}
          <div className="h-10 px-4 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-zinc-500">devsync / core-platform</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                WebSocket Connected
              </span>
            </div>
          </div>

          {/* Split Product Frame */}
          <div className="grid lg:grid-cols-12">
            {/* Left Mini Sidebar */}
            <div className="hidden lg:block lg:col-span-3 border-r border-zinc-200 bg-[#FAFAFA] p-4 space-y-4">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500 px-2">
                <span>ACTIVE PROJECT</span>
                <span className="font-mono text-zinc-400">DEV</span>
              </div>
              <div className="space-y-1 text-[13px]">
                <div className="px-2.5 py-1.5 rounded-md bg-white border border-zinc-200 text-zinc-950 font-medium flex items-center justify-between">
                  <span>Sprint Backlog</span>
                  <span className="text-xs font-mono text-zinc-500">4</span>
                </div>
                <div className="px-2.5 py-1.5 rounded-md text-zinc-600 flex items-center justify-between">
                  <span># core-engineering</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                </div>
                <div className="px-2.5 py-1.5 rounded-md text-zinc-600 flex items-center justify-between">
                  <span>API Spec v2.4</span>
                  <span className="text-[11px] font-mono text-zinc-400">doc</span>
                </div>
              </div>
            </div>

            {/* Right Issue List */}
            <div className="lg:col-span-9 divide-y divide-zinc-100">
              <div className="px-4 py-2.5 bg-white flex items-center justify-between text-xs text-zinc-500 font-medium">
                <span>Current Sprint Issues</span>
                <span className="font-mono">4 active</span>
              </div>
              {sampleIssues.map((issue) => (
                <div
                  key={issue.key}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-zinc-50/80 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${issue.statusDot}`} />
                    <span className="text-xs font-mono text-zinc-500 flex-shrink-0">
                      {issue.key}
                    </span>
                    <span className="text-[13px] font-medium text-zinc-900 truncate">
                      {issue.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-500 flex-shrink-0 pl-5 sm:pl-0">
                    <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 font-medium">
                      {issue.status}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400">{issue.updated}</span>
                    <span className="w-6 h-6 rounded bg-zinc-900 text-white text-[10px] font-semibold flex items-center justify-center">
                      {issue.assignee}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="architecture" className="border-t border-zinc-200 bg-[#FAFAFA] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 mb-3">
              Built around how engineering teams actually work.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Every module shares one domain model—when a task moves or a spec is updated, your team sees it immediately.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Block 1: Tasks & Kanban */}
            <div className="p-6 rounded-lg bg-white border border-zinc-200 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-2">
                  <GitBranch className="w-3.5 h-3.5 text-blue-600" />
                  <span>ISSUE TRACKING</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-950 mb-1.5">
                  Kanban and list views backed by one state
                </h3>
                <p className="text-[13px] text-zinc-600 leading-relaxed">
                  Switch seamlessly between board columns and dense filterable lists. Update priorities and statuses without page reloads.
                </p>
              </div>
              <div className="p-3 rounded-md bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <CircleDot className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-medium text-zinc-800">Migrate auth tokens to short-lived JWT</span>
                </div>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                  IN_PROGRESS
                </span>
              </div>
            </div>

            {/* Block 2: Real-Time Channels */}
            <div className="p-6 rounded-lg bg-white border border-zinc-200 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-2">
                  <Hash className="w-3.5 h-3.5 text-emerald-600" />
                  <span>SOCKET.IO CHANNELS</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-950 mb-1.5">
                  Project-scoped real-time messaging
                </h3>
                <p className="text-[13px] text-zinc-600 leading-relaxed">
                  Every project gets a dedicated WebSocket room with live typing indicators and persisted message history.
                </p>
              </div>
              <div className="p-3 rounded-md bg-zinc-50 border border-zinc-200 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-zinc-500">
                  <span className="font-medium text-zinc-900">Pintu Singh</span>
                  <span className="font-mono text-[11px]">11:42 AM</span>
                </div>
                <p className="text-zinc-600">Deployed the updated task sync fix to production.</p>
              </div>
            </div>

            {/* Block 3: Living Specs */}
            <div className="p-6 rounded-lg bg-white border border-zinc-200 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-2">
                  <FileCode2 className="w-3.5 h-3.5 text-zinc-700" />
                  <span>VERSIONED DOCS</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-950 mb-1.5">
                  Markdown specs with automatic versioning
                </h3>
                <p className="text-[13px] text-zinc-600 leading-relaxed">
                  Write architecture notes and API contracts alongside your projects. Every save increments the revision counter automatically.
                </p>
              </div>
              <div className="p-3 rounded-md bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-800">System Architecture & LLD.md</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-zinc-200/70 text-zinc-700">
                  v4 · saved
                </span>
              </div>
            </div>

            {/* Block 4: RBAC & Audit Trail */}
            <div className="p-6 rounded-lg bg-white border border-zinc-200 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-2">
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span>RBAC & AUDIT TRAIL</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-950 mb-1.5">
                  Role-based teams and immutable event logs
                </h3>
                <p className="text-[13px] text-zinc-600 leading-relaxed">
                  Manage Admin, Manager, Developer, and Viewer permissions while domain events record every project and task change.
                </p>
              </div>
              <div className="p-3 rounded-md bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>project.updated · DEV</span>
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px] text-zinc-400">
                  <Clock className="w-3 h-3" /> just now
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[13px] text-zinc-600">
            <Logo size={20} />
            <span className="font-semibold text-zinc-950">DevSync</span>
            <span className="text-zinc-400">·</span>
            <span>Developer Collaboration Platform</span>
          </div>
          <div className="flex items-center gap-5 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Terminal className="w-3.5 h-3.5" /> NestJS · React 19 · Prisma
            </span>
            <Link to="/login" className="hover:text-zinc-900 transition-colors">
              Sign in
            </Link>
            <Link to="/signup" className="hover:text-zinc-900 transition-colors">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
