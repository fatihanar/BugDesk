import { useEffect, useRef, useState } from "react";
import { X, Save, Trash2, Bug, CalendarDays, CheckCircle2 } from "lucide-react";
import { blank, sampleProjects } from "../workspace.js";
import { categories, priorities, statuses } from "../model.js";
export function Modal({ children, onClose, title, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? "wide-dialog" : ""}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
function Field({
  label,
  name,
  form,
  onChange,
  options,
  rows,
  type = "text",
  placeholder,
  maxLength = 120,
  children,
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <select
          aria-label={label}
          name={name}
          value={form[name]}
          onChange={onChange}
        >
          {options.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      ) : rows ? (
        <textarea
          aria-label={label}
          rows={rows}
          name={name}
          value={form[name]}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
        />
      ) : (
        <input
          aria-label={label}
          name={name}
          type={type}
          value={form[name]}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          list={name === "project" ? "project-options" : undefined}
        />
      )}
      {children}
    </label>
  );
}
export default function IssueEditor({
  issue,
  project,
  projects,
  onClose,
  onSave,
  onDelete,
}) {
  const [form, setForm] = useState(
    issue
      ? { ...blank, ...issue }
      : {
          ...blank,
          project: project === "Tümü" ? "Genel" : project || "Genel",
        },
  );
  const [error, setError] = useState("");
  const change = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  };
  function submit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Hata başlığı zorunludur.");
      return;
    }
    if (!form.project.trim()) {
      setError("Proje adı zorunludur.");
      return;
    }
    onSave(form);
  }
  return (
    <Modal
      title={issue ? "Hata ayrıntıları" : "Yeni hata"}
      onClose={onClose}
      wide
    >
      <form onSubmit={submit} className="flex flex-col max-h-[88dvh]">
        <header className="modal-header">
          <div className="flex items-center gap-3">
            <div className="modal-icon">
              <Bug size={22} />
            </div>
            <div>
              <p className="eyebrow">
                {issue ? "BD-" + String(issue.id).slice(-8) : "YENİ KAYIT"}
              </p>
              <h2>{issue ? "Hata ayrıntıları" : "Hata bildir"}</h2>
            </div>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Kapat"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </header>
        <div className="modal-body">
          <Field
            label="Hata başlığı *"
            name="title"
            form={form}
            onChange={change}
            maxLength={90}
            placeholder="Örn. Giriş ekranı yanıt vermiyor"
          />
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Proje *"
              name="project"
              form={form}
              onChange={change}
              placeholder="Proje adı"
              maxLength={50}
            />
            <datalist id="project-options">
              {[...new Set([...projects, ...sampleProjects, "Genel"])].map(
                (p) => (
                  <option key={p} value={p} />
                ),
              )}
            </datalist>
            <Field
              label="Sorumlu kişi / ekip"
              name="owner"
              form={form}
              onChange={change}
              placeholder="Atanmamış"
              maxLength={50}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field
              label="Durum"
              name="status"
              form={form}
              onChange={change}
              options={statuses}
            />
            <Field
              label="Öncelik"
              name="priority"
              form={form}
              onChange={change}
              options={priorities}
            />
            <Field
              label="Kategori"
              name="category"
              form={form}
              onChange={change}
              options={categories}
            />
          </div>
          <Field
            label="Son tarih"
            name="due"
            form={form}
            onChange={change}
            type="date"
          />
          <div className="section-rule">Hata raporu</div>
          <Field
            label="Açıklama"
            name="description"
            form={form}
            onChange={change}
            rows={3}
            maxLength={1000}
            placeholder="Sorunun kapsamı ve etkisi"
          />
          <Field
            label="Tekrarlama adımları"
            name="steps"
            form={form}
            onChange={change}
            rows={3}
            maxLength={2000}
            placeholder="1. Sayfayı aç ..."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Beklenen sonuç"
              name="expected"
              form={form}
              onChange={change}
              rows={2}
              maxLength={1000}
            />
            <Field
              label="Gerçek sonuç"
              name="actual"
              form={form}
              onChange={change}
              rows={2}
              maxLength={1000}
            />
          </div>
          {issue && (
            <p className="muted text-xs flex items-center gap-2">
              <CalendarDays size={14} /> Oluşturulma: {issue.date} · Güncelleme:{" "}
              {issue.updated}
            </p>
          )}
        </div>
        <footer className="modal-footer">
          {issue && (
            <button
              type="button"
              className="danger-quiet mr-auto"
              onClick={() => onDelete(issue)}
            >
              <Trash2 size={16} />
              Sil
            </button>
          )}
          <button type="button" className="secondary-button" onClick={onClose}>
            Vazgeç
          </button>
          <button type="submit" className="primary-button">
            <Save size={16} />
            Kaydet
          </button>
        </footer>
      </form>
    </Modal>
  );
}
export function Confirm({ issue, onClose, onConfirm }) {
  return (
    <Modal title="Kaydı sil" onClose={onClose}>
      <div className="modal-header">
        <h2>Bu hata silinsin mi?</h2>
        <button className="icon-button" aria-label="Kapat" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      <div className="modal-body">
        <p>
          <b>{issue.title}</b> kaydı kalıcı olarak silinecek.
        </p>
      </div>
      <footer className="modal-footer">
        <button className="secondary-button" onClick={onClose}>
          Vazgeç
        </button>
        <button className="danger-button" onClick={onConfirm}>
          <Trash2 size={16} />
          Sil
        </button>
      </footer>
    </Modal>
  );
}
