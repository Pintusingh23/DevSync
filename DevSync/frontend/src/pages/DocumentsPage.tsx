import { useEffect, useState, type FormEvent } from 'react';
import { Plus, FileText, Loader2, Save, Trash2 } from 'lucide-react';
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
    api
      .get('/projects')
      .then((r) => setProjects(r.data))
      .catch(() => {});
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
    } catch {
      toast('error', 'Failed to delete document');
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
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950">Docs</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Versioned technical specs, architecture notes, and API contracts.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Document
        </button>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-5 h-5" />}
          title="No documents yet"
          description="Create shared technical documents to capture requirements, API designs, and setup guides."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="px-3.5 py-2 rounded-md bg-zinc-950 text-white text-[13px] font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Create Document
            </button>
          }
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-5 min-h-[560px]">
          {/* Document List */}
          <div className="lg:col-span-4 bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider">
                Documents ({documents.length})
              </span>
            </div>
            <div className="divide-y divide-zinc-100 overflow-y-auto flex-1">
              {documents.map((doc) => {
                const active = selectedDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => selectDocument(doc)}
                    className={`p-3.5 cursor-pointer transition-colors flex items-start justify-between gap-2 group ${
                      active ? 'bg-zinc-100/80' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className={`text-[13px] font-medium truncate ${active ? 'text-zinc-950' : 'text-zinc-800'}`}>
                        {doc.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-500 font-mono">
                        <span>v{doc.version}</span>
                        {doc.project && (
                          <>
                            <span>·</span>
                            <span>{doc.project.key}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(doc.id);
                      }}
                      aria-label={`Delete ${doc.title}`}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Document Editor */}
          <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-lg flex flex-col overflow-hidden">
            {selectedDoc ? (
              <>
                <div className="px-5 py-3.5 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    aria-label="Document title"
                    className="text-base font-semibold text-zinc-950 bg-transparent border-none focus:outline-none flex-1 min-w-0"
                  />
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[11px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">
                      v{selectedDoc.version}
                    </span>
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
                <textarea
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  aria-label="Document markdown content"
                  className="flex-1 p-5 font-mono text-[13px] text-zinc-800 bg-white resize-none focus:outline-none leading-relaxed min-h-[420px]"
                  placeholder="Write markdown specifications here..."
                />
                <div className="px-5 py-2.5 border-t border-zinc-100 bg-zinc-50 text-[11px] text-zinc-500 flex items-center justify-between">
                  <span>Markdown supported</span>
                  <span className="font-mono">
                    Updated {new Date(selectedDoc.updatedAt).toLocaleString()}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-[13px] text-zinc-500 p-8">
                Select a document to edit
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Document Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create document">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Document title
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] placeholder-zinc-400 focus:outline-none focus:border-blue-600"
              placeholder="e.g. REST API Specification"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">Project</label>
            <select
              required
              value={newProjectId}
              onChange={(e) => setNewProjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-zinc-200 text-zinc-950 text-[13px] focus:outline-none focus:border-blue-600"
            >
              <option value="">Select project...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3.5 py-2 rounded-md text-[13px] font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-md bg-zinc-950 hover:bg-zinc-800 text-white text-[13px] font-medium disabled:opacity-50 cursor-pointer"
            >
              {creating ? 'Creating...' : 'Create Document'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
