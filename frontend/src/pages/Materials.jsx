import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  FileText,
  FileType2,
  Presentation,
  UploadCloud,
  X,
  Loader2,
  Sparkles,
  Layers,
  ListChecks,
  Clock,
  Trash2,
  Plus,
} from "lucide-react";
import Topbar from "../components/layout/Topbar";
import { Card, Button, Badge, ProgressBar, PageLoading, ErrorBanner } from "../components/ui/Primitives";
import { subjectStyle, masteryTone, SUBJECT_STYLES } from "../lib/colors";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

const TYPE_ICON = { pdf: FileText, docx: FileType2, pptx: Presentation };

export default function Materials() {
  const [params, setParams] = useSearchParams();
  const { data, loading, error, refetch, setData } = useApi(() => api.materials(), []);
  const [showUpload, setShowUpload] = useState(params.get("upload") === "1");
  const [showAddSubject, setShowAddSubject] = useState(false);
  const activeSubject = params.get("subject");
  const searchQuery = (params.get("search") || "").trim().toLowerCase();
  const pollRef = useRef(null);

  const materials = data?.materials || [];
  const subjects = data?.subjects || [];

  const filtered = useMemo(() => {
    let list = activeSubject ? materials.filter((m) => m.subjectId === activeSubject) : materials;
    if (searchQuery) {
      list = list.filter((m) => {
        const subject = subjects.find((s) => s.id === m.subjectId);
        return (
          m.title.toLowerCase().includes(searchQuery) ||
          (subject?.name || "").toLowerCase().includes(searchQuery)
        );
      });
    }
    return list;
  }, [materials, subjects, activeSubject, searchQuery]);

  async function handleDeleteMaterial(id) {
    await api.deleteMaterial(id);
    setData((prev) => ({ ...prev, materials: (prev?.materials || []).filter((m) => m.id !== id) }));
  }

  async function handleAddSubject(subject) {
    const { subject: created } = await api.createSubject(subject);
    setData((prev) => ({ ...prev, subjects: [...(prev?.subjects || []), created] }));
    setShowAddSubject(false);
  }

  useEffect(() => () => clearInterval(pollRef.current), []);

  function setSubjectFilter(id) {
    const next = new URLSearchParams(params);
    if (id) next.set("subject", id);
    else next.delete("subject");
    next.delete("upload");
    setParams(next, { replace: true });
  }

  async function handleUploaded(file) {
    const { material } = await api.uploadMaterial(file, activeSubject || subjects[0]?.id);
    setData((prev) => ({ ...prev, materials: [material, ...(prev?.materials || [])] }));
    setShowUpload(false);

    pollRef.current = setInterval(async () => {
      const { material: updated } = await api.material(material.id).catch(() => ({ material: null }));
      if (!updated) return;
      setData((prev) => ({
        ...prev,
        materials: (prev?.materials || []).map((m) => (m.id === updated.id ? updated : m)),
      }));
      if (updated.status !== "processing") clearInterval(pollRef.current);
    }, 1500);
  }

  if (loading) return (<><Topbar title="Study materials" /><PageLoading label="Loading your materials…" /></>);
  if (error) return (<><Topbar title="Study materials" /><div className="px-6 py-6 lg:px-10"><ErrorBanner message={error.message} onRetry={refetch} /></div></>);

  return (
    <>
      <Topbar title="Study materials" subtitle="Upload notes, slides, or textbook chapters — StudyAI turns them into summaries, flashcards, and quizzes." />

      <div className="flex-1 space-y-5 px-6 py-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <FilterChip label="All" active={!activeSubject} onClick={() => setSubjectFilter(null)} />
            {subjects.map((s) => (
              <FilterChip
                key={s.id}
                label={s.name}
                active={activeSubject === s.id}
                onClick={() => setSubjectFilter(s.id)}
                dotClass={subjectStyle(s.color).dot}
              />
            ))}
            <button
              onClick={() => setShowAddSubject(true)}
              className="flex items-center gap-1.5 rounded-full border border-dashed border-black/20 px-3.5 py-1.5 text-sm font-semibold text-ink-soft hover:border-black/30 hover:text-ink"
            >
              <Plus size={14} /> Add subject
            </button>
          </div>
          <Button onClick={() => setShowUpload(true)}>
            <UploadCloud size={16} />
            Upload material
          </Button>
        </div>

        {filtered.length === 0 ? (
          <Card className="p-10 text-center text-sm text-ink-soft">
            {searchQuery ? "No materials match your search." : "No materials in this subject yet."}
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((m) => (
              <MaterialCard key={m.id} material={m} subjects={subjects} onDelete={handleDeleteMaterial} />
            ))}
          </div>
        )}
      </div>

      {showUpload && (
        <UploadModal onClose={() => setShowUpload(false)} onUploaded={handleUploaded} />
      )}
      {showAddSubject && (
        <AddSubjectModal onClose={() => setShowAddSubject(false)} onAdd={handleAddSubject} />
      )}
    </>
  );
}

function FilterChip({ label, active, onClick, dotClass }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
        active
          ? "border-brand-600 bg-brand-600 text-white"
          : "border-black/10 bg-white text-ink-soft hover:text-ink"
      }`}
    >
      {dotClass && <span className={`h-2 w-2 rounded-full ${active ? "bg-white" : dotClass}`} />}
      {label}
    </button>
  );
}

function MaterialCard({ material, subjects, onDelete }) {
  const subject = subjects.find((s) => s.id === material.subjectId);
  const style = subjectStyle(subject?.color);
  const TypeIcon = TYPE_ICON[material.type] || FileText;
  const processing = material.status === "processing";
  const failed = material.status === "failed";
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Delete "${material.title}"? This can't be undone.`)) return;
    setDeleting(true);
    try {
      await onDelete(material.id);
    } catch {
      setDeleting(false);
    }
  }

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.soft} ${style.text}`}>
          <TypeIcon size={20} />
        </div>
        <div className="flex items-center gap-2">
          {processing ? (
            <Badge tone="sun">
              <Loader2 size={12} className="animate-spin" /> Processing
            </Badge>
          ) : failed ? (
            <Badge tone="coral">Failed</Badge>
          ) : (
            <Badge tone="neutral">{material.type.toUpperCase()}</Badge>
          )}
          <button
            onClick={handleDelete}
            disabled={deleting}
            title="Delete material"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-soft hover:bg-coral-400/10 hover:text-coral-500 disabled:opacity-50"
          >
            {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
          </button>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 font-bold leading-snug text-ink">{material.title}</p>
      <p className="mt-0.5 text-xs text-ink-soft">
        {subject?.name} · {material.pages} pages · {material.uploadedAt}
      </p>

      {processing ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl bg-black/[0.03] py-6 text-center">
          <Sparkles size={18} className="text-brand-500" />
          <p className="text-xs font-semibold text-ink-soft">
            Generating summary, flashcards &amp; quiz…
          </p>
        </div>
      ) : failed ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl bg-coral-400/5 py-6 text-center">
          <p className="text-xs font-semibold text-coral-500">
            Something went wrong processing this file.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-soft">Mastery</span>
              <span className={`font-bold ${masteryTone(material.mastery).text}`}>{material.mastery}%</span>
            </div>
            <ProgressBar value={material.mastery} barClassName={masteryTone(material.mastery).bar} className="mt-1.5" />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <Link to={`/materials/${material.id}`}>
              <Button variant="outline" size="sm" className="w-full">
                <FileText size={14} /> Summary
              </Button>
            </Link>
            <Link to={`/flashcards?material=${material.id}`}>
              <Button variant="outline" size="sm" className="w-full">
                <Layers size={14} /> {material.flashcardCount}
              </Button>
            </Link>
            <Link to={`/quiz?material=${material.id}`}>
              <Button variant="outline" size="sm" className="w-full">
                <ListChecks size={14} /> {material.quizCount}
              </Button>
            </Link>
          </div>
        </>
      )}
    </Card>
  );
}

function UploadModal({ onClose, onUploaded }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  async function handleFiles(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      await onUploaded(file);
    } catch (err) {
      setUploadError(err.message || "Upload failed");
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm">
      <Card className="w-full max-w-lg p-6">
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-ink">Upload study material</p>
          <button onClick={onClose} className="text-ink-soft hover:text-ink">
            <X size={20} />
          </button>
        </div>
        <p className="mt-1 text-sm text-ink-soft">
          PDF, DOCX, or PPTX — StudyAI extracts the text and generates a summary, flashcards, and a quiz automatically.
        </p>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
            dragging ? "border-brand-500 bg-brand-50" : "border-black/15 bg-black/[0.02]"
          }`}
        >
          <input
            type="file"
            accept=".pdf,.docx,.pptx"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          {uploading ? (
            <>
              <Loader2 size={24} className="animate-spin text-brand-500" />
              <p className="text-sm font-semibold text-ink">Uploading…</p>
            </>
          ) : (
            <>
              <UploadCloud size={26} className="text-brand-500" />
              <p className="text-sm font-semibold text-ink">Drag a file here, or click to browse</p>
              <p className="text-xs text-ink-soft">Max 25MB · sent only to your local backend</p>
            </>
          )}
        </label>

        {uploadError && <p className="mt-3 text-xs font-semibold text-coral-500">{uploadError}</p>}

        <div className="mt-5 flex items-center gap-2 text-xs text-ink-soft">
          <Clock size={13} />
          Processing runs in the background — this card updates automatically when it's ready.
        </div>
      </Card>
    </div>
  );
}

function AddSubjectModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("brand");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await onAdd({ name: name.trim(), color });
    } catch (err) {
      setError(err.message || "Could not add subject");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm">
      <Card className="w-full max-w-sm p-6">
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-ink">Add subject</p>
          <button onClick={onClose} className="text-ink-soft hover:text-ink">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Computer Networks"
              className="mt-1.5 w-full rounded-xl border border-black/10 px-3 py-2.5 text-sm outline-none focus:border-brand-400"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-ink-soft">Color</label>
            <div className="mt-2 flex gap-2">
              {Object.keys(SUBJECT_STYLES).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  className={`h-8 w-8 rounded-full ${SUBJECT_STYLES[key].dot} ${
                    color === key ? "ring-2 ring-offset-2 ring-ink/30" : ""
                  }`}
                  aria-label={key}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-semibold text-coral-500">{error}</p>}

          <Button type="submit" className="w-full justify-center" disabled={saving || !name.trim()}>
            {saving ? "Adding…" : "Add subject"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
