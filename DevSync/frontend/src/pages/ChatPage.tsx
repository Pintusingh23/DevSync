import { useEffect, useState, useRef } from 'react';
import { Send, Users, Loader2, Hash } from 'lucide-react';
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
    api
      .get('/projects')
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
    api
      .get(`/chat/${conversationId}/messages`)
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
      <div className="flex items-center justify-center h-[55vh]">
        <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<Users className="w-5 h-5" />}
        title="No project channels"
        description="Create a project to unlock real-time team messaging channels."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Channels</h1>
        <p className="text-[13px] text-zinc-500 mt-0.5">
          Real-time project rooms powered by Socket.IO WebSockets.
        </p>
      </div>

      <div className="h-[calc(100vh-12rem)] min-h-[480px] bg-white border border-zinc-200 rounded-lg overflow-hidden grid lg:grid-cols-12">
        {/* Channel list */}
        <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-zinc-200 bg-[#FAFAFA] flex flex-col">
          <div className="px-4 py-3 border-b border-zinc-200">
            <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
              Project Channels
            </span>
          </div>
          <div className="p-2 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto">
            {projects.map((p) => {
              const active = selectedProject?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedProject(p)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-[13px] transition-colors whitespace-nowrap lg:whitespace-normal text-left cursor-pointer ${
                    active
                      ? 'bg-white border border-zinc-200 text-zinc-950 font-medium shadow-2xs'
                      : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80'
                  }`}
                >
                  <Hash className={`w-3.5 h-3.5 flex-shrink-0 ${active ? 'text-blue-600' : 'text-zinc-400'}`} />
                  <span className="truncate">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message stream */}
        <div className="lg:col-span-9 flex flex-col min-h-0">
          {/* Room header */}
          <div className="px-5 py-3 border-b border-zinc-200 flex items-center justify-between bg-white">
            <div className="flex items-center gap-2 min-w-0">
              <Hash className="w-4 h-4 text-zinc-400 flex-shrink-0" />
              <span className="text-sm font-semibold text-zinc-950 truncate">
                {selectedProject?.name}
              </span>
              {selectedProject?.key && (
                <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded">
                  {selectedProject.key}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 flex-shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span className="font-mono">{Math.max(1, onlineUsers.length)} online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-white">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <p className="text-[13px] font-medium text-zinc-700">No messages yet</p>
                <p className="text-xs text-zinc-500 mt-1">
                  Start a conversation in #{selectedProject?.name}.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderId === user?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isMe ? 'flex-row-reverse' : ''}`}
                  >
                    <div className="w-7 h-7 rounded-md bg-zinc-900 text-white flex items-center justify-center text-[11px] font-semibold flex-shrink-0 mt-0.5">
                      {msg.sender?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className={`max-w-[75%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-2 mb-1 text-[11px] text-zinc-500">
                        <span className="font-medium text-zinc-700">
                          {msg.sender?.name || 'Member'}
                        </span>
                        <span className="font-mono">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div
                        className={`px-3.5 py-2 rounded-lg text-[13px] leading-relaxed ${
                          isMe
                            ? 'bg-zinc-950 text-white'
                            : 'bg-zinc-100 text-zinc-900 border border-zinc-200'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Typing indicator */}
          {typingUser && (
            <div className="px-5 py-1.5 text-xs text-zinc-500 bg-zinc-50 border-t border-zinc-100">
              {typingUser} is typing...
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-3.5 border-t border-zinc-200 bg-[#FAFAFA] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={inputContent}
              onChange={(e) => handleTyping(e.target.value)}
              placeholder={`Message #${selectedProject?.name || 'channel'}...`}
              className="flex-1 px-3.5 py-2 rounded-md bg-white border border-zinc-200 text-[13px] text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
            <button
              type="submit"
              disabled={!inputContent.trim()}
              aria-label="Send message"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
