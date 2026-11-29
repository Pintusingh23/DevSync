import { useEffect, useState, type FormEvent } from 'react';
import { Plus, FileText, Loader2, Save, Clock, Trash2 } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../contexts/ToastContext';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';

interface Project {
  id: string;
  name: string;
}

interface DocumentItem {
  id: string;
  title: string;
  content: string;
  version: number;
  updatedAt: string;
  projectId: string;
  project?: { name: string; key: string };
  author?: { name: string };
  lastEditedBy?: { name: string };
}

export default function DocumentsPage() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [docContent, setDocContent] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New doc modal
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProjectId, setNewProjectId] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchDocs = async () => {
    try {
      const { data } = await api.get('/documents');
      setDocuments(data);
      if (data.length > 0 && !selectedDoc) {
        setSelectedDoc(data[0]);
        setDocTitle(data[0].title);
        setDocContent(data[0].content || '');
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
    api.get('/projects').then((r) => setProjects(r.data)).catch(() => {});
  }, []);

  const selectDocument = (doc: DocumentItem) => {
    setSelectedDoc(doc);
    setDocTitle(doc.title);
    setDocContent(doc.content || '');
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newProjectId) {
      toast('warning', 'Please select a project');
      return;
    }
    setCreating(true);
    try {
      const { data } = await api.post('/documents', {
        title: newTitle,
        projectId: newProjectId,
        content: '# ' + newTitle + '\n\nStart documenting technical specifications...',
      });
      toast('success', 'Document created');
      setNewTitle('');
      setNewProjectId('');
      setModalOpen(false);
      await fetchDocs();
      selectDocument(data);
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to create document');
    } finally {
      setCreating(false);
    }
  };

  const handleSave = async () => {
    if (!selectedDoc) return;
    setSaving(true);
    try {
      const { data } = await api.patch(`/documents/${selectedDoc.id}`, {
        title: docTitle,
        content: docContent,
      });
      toast('success', 'Document saved');
      setSelectedDoc(data);
      setDocuments((prev) => prev.map((d) => (d.id === data.id ? data : d)));
    } catch (err: any) {
      toast('error', err?.response?.data?.message || 'Failed to save document');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      toast('success', 'Document deleted');
      const filtered = documents.filter((d) => d.id !== id);
      setDocuments(filtered);
      if (selectedDoc?.id === id) {
        if (filtered.length > 0) {
          selectDocument(filtered[0]);
        } else {
          setSelectedDoc(null);
        }
      }
    } catch (err: any) {
      toast('error', 'Failed to delete document');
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
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Collaborative Documents</h1>
          <p className="text-sm text-slate-500 mt-1">Project documentation, RFCs, and API contract specifications</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Document
        </button>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-7 h-7" />}
          title="No documents yet"
          description="Create shared technical documents to capture requirements, API designs, and setup guides."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Create Document
            </button>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 min-h-[600px]">
          {/* Doc List Column */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col space-y-2 shadow-sm">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
              All Documents ({documents.length})
            </span>
            <div className="flex-1 space-y-2 overflow-y-auto">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => selectDocument(doc)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start justify-between group ${
                    selectedDoc?.id === doc.id
                      ? 'bg-blue-50/70 border-blue-200 text-slate-900 shadow-sm'
                      : 'bg-slate-50/60 border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{doc.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <span className="text-blue-600 font-mono font-semibold">{doc.project?.key || 'DOC'}</span>
                      <span>· v{doc.version}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(doc.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-all cursor-pointer"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Doc Editor Column */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm">
            {selectedDoc ? (
              <div className="flex-1 flex flex-col space-y-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex-1 mr-4">
                    <input
                      type="text"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      className="w-full bg-transparent text-xl font-extrabold text-slate-950 focus:outline-none"
                    />
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span>Project: <strong className="text-slate-700">{selectedDoc.project?.name}</strong></span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Updated {new Date(selectedDoc.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>· Version {selectedDoc.version}</span>
                    </div>
                  </div>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>

                <textarea
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  placeholder="Type document content here (supports Markdown)..."
                  className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white resize-none min-h-[420px] transition-colors"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                Select a document from the list to view or edit.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Create Doc */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Shared Document">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Project</label>
            <select
              value={newProjectId}
              onChange={(e) => setNewProjectId(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
            >
              <option value="">Select project...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">Document Title</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-blue-600"
              placeholder="e.g. Database Schema Migration Plan"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Document'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
