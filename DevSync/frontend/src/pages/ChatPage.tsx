import { useEffect, useState, useRef } from 'react';
import { Send, Users, Circle, Loader2, Hash } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import EmptyState from '../components/ui/EmptyState';

interface Project {
  id: string;
  name: string;
  key: string;
}

interface ChatMessage {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

export default function ChatPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputContent, setInputContent] = useState('');
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    api.get('/projects')
      .then((r) => {
        setProjects(r.data);
        if (r.data.length > 0) {
          setSelectedProject(r.data[0]);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const backendUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
    const socket = io(`${backendUrl}/chat`, {
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      if (selectedProject && user) {
        socket.emit('join_room', {
          conversationId: `project-${selectedProject.id}`,
          userId: user.id,
          userName: user.name,
        });
      }
    });

    socket.on('new_message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('presence', (users: string[]) => {
      setOnlineUsers(users);
    });

    socket.on('user_typing', (data: { userId: string; userName: string }) => {
      if (data.userId !== user?.id) {
        setTypingUser(data.userName);
      }
    });

    socket.on('user_stop_typing', () => {
      setTypingUser(null);
    });

    return () => {
      if (selectedProject && user) {
        socket.emit('leave_room', {
          conversationId: `project-${selectedProject.id}`,
          userId: user.id,
        });
      }
      socket.disconnect();
    };
  }, [selectedProject?.id, user?.id]);

  useEffect(() => {
    if (!selectedProject) return;
    const conversationId = `project-${selectedProject.id}`;
    api.get(`/chat/${conversationId}/messages`)
      .then((r) => setMessages(r.data))
      .catch(() => setMessages([]));
  }, [selectedProject?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputContent.trim() || !selectedProject || !user || !socketRef.current) return;

    const payload = {
      conversationId: `project-${selectedProject.id}`,
      content: inputContent.trim(),
      senderId: user.id,
      projectId: selectedProject.id,
    };

    socketRef.current.emit('send_message', payload);
    socketRef.current.emit('stop_typing', {
      conversationId: `project-${selectedProject.id}`,
      userId: user.id,
    });
    setInputContent('');
  };

  const handleTyping = (text: string) => {
    setInputContent(text);
    if (!selectedProject || !user || !socketRef.current) return;
    if (text.length > 0) {
      socketRef.current.emit('typing', {
        conversationId: `project-${selectedProject.id}`,
        userId: user.id,
        userName: user.name,
      });
    } else {
      socketRef.current.emit('stop_typing', {
        conversationId: `project-${selectedProject.id}`,
        userId: user.id,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<Users className="w-7 h-7" />}
        title="No Project Channels"
        description="Create a project to start chatting in real-time with team members."
      />
    );
  }

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Real-Time Chat</h1>
        <p className="text-sm text-slate-500 mt-1">Instant project messaging channels and presence detection</p>
      </div>

      <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-hidden grid lg:grid-cols-12 shadow-sm">
        {/* Channel sidebar */}
        <div className="lg:col-span-3 border-r border-slate-200 bg-slate-50/70 flex flex-col">
          <div className="p-4 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Project Channels</span>
          </div>
          <div className="flex-1 p-2 space-y-1 overflow-y-auto">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedProject(p)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  selectedProject?.id === p.id
                    ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Hash className="w-4 h-4 opacity-70" />
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="lg:col-span-9 flex flex-col h-full bg-white">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
            <div>
              <div className="flex items-center gap-2">
                <Hash className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-bold text-slate-950">{selectedProject?.name}</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Scattered across developers & stakeholders</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <Circle className="w-2 h-2 fill-emerald-500 text-emerald-500 animate-pulse" />
              <span>{onlineUsers.length} online</span>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/40">
            {messages.length === 0 ? (
              <div className="text-center py-20 text-slate-400 text-sm">
                No messages yet. Send a message to start conversation!
              </div>
            ) : (
              messages.map((m) => {
                const isMe = m.senderId === user?.id;
                return (
                  <div key={m.id} className={`flex gap-3 ${isMe ? 'justify-end' : 'justify-start'}`}>
                    {!isMe && (
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {m.sender?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                    <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-slate-600">
                          {isMe ? 'You' : m.sender?.name || 'Developer'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div
                        className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            {typingUser && (
              <div className="text-xs text-slate-400 italic flex items-center gap-1.5 animate-pulse">
                <span>{typingUser} is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-200 flex gap-3">
            <input
              type="text"
              value={inputContent}
              onChange={(e) => handleTyping(e.target.value)}
              placeholder={`Message #${selectedProject?.name || 'project'}...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={!inputContent.trim()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:opacity-40 shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
