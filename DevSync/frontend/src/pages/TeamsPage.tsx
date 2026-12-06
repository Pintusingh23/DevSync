import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Users, UserPlus, Shield, Loader2 } from 'lucide-react';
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
      toast('success', `Team "${data.name}" created`);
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
      <div className="flex items-center justify-center h-[55vh]">
        <Loader2 className="w-6 h-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Teams</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Manage engineering groups, collaborator invitations, and RBAC permissions.
          </p>
        </div>
        <button
          onClick={() => setTeamModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Team
        </button>
      </div>

      {teams.length === 0 ? (
        <EmptyState
          icon={<Users className="w-5 h-5" />}
          title="No teams found"
          description="Create a team to organize projects and invite software engineers."
          action={
            <button
              onClick={() => setTeamModalOpen(true)}
              className="px-3.5 py-2 rounded-md bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Create Team
            </button>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Team List */}
          <div className="lg:col-span-4 space-y-2">
            <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider px-1 mb-2">
              Workspace Teams ({teams.length})
            </p>
            {teams.map((team) => {
              const active = selectedTeam?.id === team.id;
              return (
                <button
                  key={team.id}
                  onClick={() => setSelectedTeam(team)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white border-zinc-950 shadow-xs'
                      : 'bg-white border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-zinc-950 text-[13px] truncate">
                      {team.name}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded flex-shrink-0">
                      {team.members?.length ?? 1}
                    </span>
                  </div>
                  {team.description && (
                    <p className="text-xs text-zinc-500 line-clamp-1">{team.description}</p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Team Details */}
          <div className="lg:col-span-8">
            {selectedTeam && (
              <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-semibold text-zinc-950">
                        {selectedTeam.name}
                      </h2>
                      <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                        /{selectedTeam.slug}
                      </span>
                    </div>
                    {selectedTeam.description && (
                      <p className="text-[13px] text-zinc-500 mt-1">{selectedTeam.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => setMemberModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer flex-shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Add Member
                  </button>
                </div>

                <div className="px-5 py-3 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between text-xs text-zinc-500">
                  <span className="flex items-center gap-1.5 font-medium text-zinc-700">
                    <Shield className="w-3.5 h-3.5 text-zinc-500" /> Members & Roles
                  </span>
                  <span className="font-mono">{selectedTeam.members?.length || 0} total</span>
                </div>

                <div className="divide-y divide-zinc-100">
                  {(selectedTeam.members || []).map((member) => (
                    <div
                      key={member.id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-md bg-zinc-900 text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
                          {member.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[13px] font-medium text-zinc-950 truncate">
                              {member.user?.name}
                            </p>
                            {member.user?.id === user?.id && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">
                                You
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 truncate">{member.user?.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.user.id, e.target.value)}
                          aria-label={`Role for ${member.user?.name}`}
                          className="text-xs bg-white border border-zinc-200 rounded-md px-2.5 py-1.5 text-zinc-700 font-medium focus:outline-none focus:border-blue-600 cursor-pointer"
                        >
                          <option value="ADMIN">Admin</option>
                          <option value="MANAGER">Manager</option>
                          <option value="DEVELOPER">Developer</option>
                          <option value="VIEWER">Viewer</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Team Modal */}
      <Modal isOpen={teamModalOpen} onClose={() => setTeamModalOpen(false)} title="Create team">
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Team name</label>
            <input
              type="text"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              placeholder="e.g. Core Infrastructure"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Description (optional)
            </label>
            <textarea
              value={teamDesc}
              onChange={(e) => setTeamDesc(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600 resize-none"
              placeholder="Team responsibilities and focus..."
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setTeamModalOpen(false)}
              className="px-3.5 py-2 rounded-md text-[13px] font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingTeam}
              className="px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium disabled:opacity-50 cursor-pointer"
            >
              {creatingTeam ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title={`Add member to ${selectedTeam?.name || 'team'}`}
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              User email
            </label>
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600"
              placeholder="developer@company.dev"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600"
            >
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="DEVELOPER">Developer</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="px-3.5 py-2 rounded-md text-[13px] font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={inviting}
              className="px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium disabled:opacity-50 cursor-pointer"
            >
              {inviting ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
