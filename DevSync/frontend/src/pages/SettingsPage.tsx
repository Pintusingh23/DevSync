import { useState, type FormEvent } from 'react';
import { Shield, Save, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import api from '../lib/api';

export default function SettingsPage() {
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/users/me', {
        name,
        jobTitle: jobTitle || undefined,
        bio: bio || undefined,
      });
      await refreshProfile();
      toast('success', 'Profile updated');
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Settings</h1>
        <p className="text-[13px] text-zinc-500 mt-0.5">
          Manage your developer profile and workspace security settings.
        </p>
      </div>

      {/* Profile Section */}
      <div className="bg-white border border-zinc-200 rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-200 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-zinc-950 text-white flex items-center justify-center text-base font-semibold flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-zinc-950 truncate">{user?.name}</h2>
              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200">
                {user?.role}
              </span>
            </div>
            <p className="text-xs text-zinc-500 truncate mt-0.5">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Full name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Job title
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer"
                className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Tell your team about your focus areas..."
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 resize-none"
            />
          </div>

          <div className="flex justify-end pt-2 border-t border-zinc-100">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Security Summary */}
      <div className="bg-white border border-zinc-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 flex-shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[13px] font-semibold text-zinc-950">
              JWT Authentication & RBAC
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Protected via salted bcrypt hashing and role-based route guards.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md self-start sm:self-center flex-shrink-0">
          <Check className="w-3.5 h-3.5" /> Active
        </span>
      </div>
    </div>
  );
}
