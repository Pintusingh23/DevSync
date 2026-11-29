import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Users, UserPlus, Shield, Loader2, Mail } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

interface TeamMember {
  id: string;
  role: string;
  joinedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
    jobTitle?: string;
  };
}

interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string;
  ownerId: string;
  owner: { id: string; name: string; email: string };
  members: TeamMember[];
  _count?: { projects: number; members: number };
}

export default function TeamsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [teamDesc, setTeamDesc] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);

  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('DEVELOPER');
  const [inviting, setInviting] = useState(false);

  const fetchTeams = async () => {
    try {
      const { data } = await api.get('/teams');
      setTeams(data);
      if (data.length > 0) {
        setSelectedTeam((prev) => data.find((t: Team) => t.id === prev?.id) || data[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (e: FormEvent) => {
    e.preventDefault();
    setCreatingTeam(true);
    try {
      const { data } = await api.post('/teams', {
        name: teamName,
        description: teamDesc || undefined,
      });
      toast('success', `Team "${data.name}" created!`);
      setTeamName('');
      setTeamDesc('');
      setTeamModalOpen(false);
      await fetchTeams();
      setSelectedTeam(data);
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to create team');
    } finally {
      setCreatingTeam(false);
    }
  };

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTeam) return;
    setInviting(true);
    try {
      await api.post(`/teams/${selectedTeam.id}/members`, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      toast('success', `Added ${inviteEmail} to team`);
      setInviteEmail('');
      setMemberModalOpen(false);
      await fetchTeams();
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to add member');
    } finally {
      setInviting(false);
    }
  };

  const handleRoleChange = async (targetUserId: string, newRole: string) => {
    if (!selectedTeam) return;
    try {
      await api.patch(`/teams/${selectedTeam.id}/members/${targetUserId}`, { role: newRole });
      toast('success', 'Member role updated');
      await fetchTeams();
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to update role');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Teams & Members</h1>
          <p className="text-sm text-slate-500 mt-1">Manage workspaces, collaborator roles, and team rosters</p>
        </div>
        <button
          onClick={() => setTeamModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Team
        </button>
      </div>

      {teams.length === 0 ? (
        <EmptyState
          icon={<Users className="w-7 h-7" />}
          title="No teams found"
          description="Create a team to organize projects and invite developers."
          action={
            <button
              onClick={() => setTeamModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Create Team
            </button>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Team selector sidebar */}
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">Organization Teams</span>
            <div className="space-y-2">
              {teams.map((team) => (
                <button
                  key={team.id}
                  onClick={() => setSelectedTeam(team)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedTeam?.id === team.id
                      ? 'bg-blue-50/70 border-blue-200 text-slate-900 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 text-sm">{team.name}</span>
                    <span className="text-xs text-slate-500 px-2 py-0.5 rounded-full bg-slate-100 font-medium">
                      {team.members?.length ?? 1} members
                    </span>
                  </div>
                  {team.description && (
                    <p className="text-xs text-slate-500 line-clamp-1">{team.description}</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Team Members */}
          <div className="lg:col-span-8">
            {selectedTeam && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-950">{selectedTeam.name}</h2>
                    <p className="text-xs text-slate-500 mt-1">{selectedTeam.description || 'Core development team.'}</p>
                  </div>
                  <button
                    onClick={() => setMemberModalOpen(true)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-blue-600" /> Add Member
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Members ({selectedTeam.members?.length ?? 0})
                  </h3>
                  <div className="space-y-2">
                    {selectedTeam.members?.map((m) => {
                      const isOwner = selectedTeam.ownerId === m.user?.id;
                      return (
                        <div
                          key={m.id}
                          className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shadow-sm">
                              {m.user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900">{m.user?.name}</span>
                                {isOwner && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold">
                                    OWNER
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-500">{m.user?.email}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-xs">
                            <Shield className="w-3.5 h-3.5 text-blue-600" />
                            <select
                              value={m.role}
                              disabled={isOwner || user?.id !== selectedTeam.ownerId}
                              onChange={(e) => handleRoleChange(m.user.id, e.target.value)}
                              className="bg-white border border-slate-200 text-slate-700 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-blue-600 disabled:opacity-60 font-medium"
                            >
                              <option value="ADMIN">ADMIN</option>
                              <option value="MANAGER">MANAGER</option>
                              <option value="DEVELOPER">DEVELOPER</option>
                              <option value="VIEWER">VIEWER</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Create Team */}
      <Modal isOpen={teamModalOpen} onClose={() => setTeamModalOpen(false)} title="Create New Team">
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Team Name</label>
            <input
              type="text"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
              placeholder="e.g. Core Engineering"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Description (optional)</label>
            <textarea
              value={teamDesc}
              onChange={(e) => setTeamDesc(e.target.value)}
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600 resize-none"
              placeholder="What does this team focus on?"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setTeamModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingTeam}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {creatingTeam ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Add Member */}
      <Modal isOpen={memberModalOpen} onClose={() => setMemberModalOpen(false)} title={`Add Member to ${selectedTeam?.name}`}>
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">User Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
                placeholder="colleague@devsync.dev"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1.5">User must have an account on DevSync.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
            >
              <option value="DEVELOPER">DEVELOPER (Default)</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="VIEWER">VIEWER</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviting}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {inviting ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
