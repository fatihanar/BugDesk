import { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  ListChecks,
  Columns3,
  FolderOpen,
  BarChart3,
  Settings2,
  Plus,
  Search,
  Download,
  Upload,
  Moon,
  Sun,
  Bug,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Check,
  ShieldCheck,
  Database,
  List,
  FilterX,
  ArrowDownWideNarrow,
  FileJson,
  FileSpreadsheet,
  AlertTriangle,
} from "lucide-react";
import { statuses, priorities, categories, remove } from "./model.js";
import {
  readWorkspace,
  writeWorkspace,
  defaultFilters,
  selectRecords,
  saveRecord,
  moveRecord,
  getMetrics,
  projectsOf,
  overdue,
  makeCsv,
  parseBackup,
  mergeBackup,
} from "./workspace.js";
import IssueEditor, { Confirm, Modal } from "./components/IssueEditor.jsx";
import {
  Dashboard,
  RecordList,
  Board,
  Projects,
  Reports,
  Empty,
} from "./components/Views.jsx";

const nav = [
  ["dashboard", "Genel bakış", LayoutDashboard],
  ["issues", "Hata kayıtları", ListChecks],
  ["board", "Kanban panosu", Columns3],
  ["projects", "Projeler", FolderOpen],
  ["reports", "Raporlar", BarChart3],
  ["settings", "Veri ve ayarlar", Settings2],
];
const titles = {
  dashboard: ["Genel bakış", "Hata yönetiminizin bugünkü görünümü."],
  issues: ["Hata kayıtları", "Tüm sorunları bir arada inceleyin ve yönetin."],
  board: [
    "Kanban panosu",
    "Kartları aşamalar arasında taşıyın, ilerlemeyi görün.",
  ],
  projects: ["Projeler", "Kayıtları proje bazında takip edin."],
  reports: ["Raporlar", "Öncelik, kategori ve çözüm dağılımını inceleyin."],
  settings: [
    "Veri ve ayarlar",
    "Yerel verilerinizi dışa aktarın ve yedekleyin.",
  ],
};
function FilterSelect({ label, name, value, options, onChange }) {
  return (
    <select aria-label={label} name={name} value={value} onChange={onChange}>
      <option value="Tümü">{label}</option>
      {options.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
function download(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function App() {
  const [items, setItems] = useState(() => readWorkspace(window.localStorage));
  const [view, setView] = useState("dashboard"),
    [filters, setFilters] = useState(defaultFilters),
    [focus, setFocus] = useState("");
  const [editor, setEditor] = useState(null),
    [deleting, setDeleting] = useState(null),
    [notice, setNotice] = useState(null),
    [storageOK, setStorageOK] = useState(true),
    [mobileMenu, setMobileMenu] = useState(false),
    [imported, setImported] = useState(null);
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("bugdesk.theme") === "dark";
    } catch {
      return false;
    }
  });
  const fileRef = useRef(null);
  const searchRef = useRef(null);
  useEffect(
    () => setStorageOK(writeWorkspace(window.localStorage, items)),
    [items],
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("bugdesk.theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4200);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    function key(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setView("issues");
        setTimeout(() => searchRef.current?.focus(), 50);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const projects = useMemo(() => projectsOf(items), [items]),
    m = useMemo(() => getMetrics(items), [items]);
  const visible = useMemo(
    () =>
      selectRecords(items, filters).filter((x) =>
        focus === "active"
          ? x.status !== "Çözüldü"
          : focus === "critical"
            ? x.status !== "Çözüldü" && (x.priority === "Kritik" || overdue(x))
            : true,
      ),
    [items, filters, focus],
  );
  const filtered =
    !!focus ||
    !!filters.search ||
    ["status", "priority", "category", "project"].some(
      (k) => filters[k] !== "Tümü",
    );
  const showNotice = (message, error = false) => setNotice({ message, error });
  function reset() {
    setFilters(defaultFilters);
    setFocus("");
  }
  function navigate(v) {
    setView(v);
    reset();
    setMobileMenu(false);
  }
  function openNew(project = filters.project) {
    setEditor({ issue: null, project });
  }
  function openEdit(issue) {
    setEditor({ issue, project: issue.project });
  }
  function askDelete(issue) {
    setEditor(null);
    setDeleting(issue);
  }
  function save(form) {
    setItems((prev) => saveRecord(prev, form, editor.issue?.id));
    showNotice(editor.issue ? "Hata güncellendi." : "Yeni hata oluşturuldu.");
    setEditor(null);
  }
  function move(id, status) {
    setItems((prev) => moveRecord(prev, id, status));
    showNotice("Hata durumu güncellendi.");
  }
  function del() {
    setItems((prev) => remove(prev, deleting.id));
    setDeleting(null);
    showNotice("Hata kaydı silindi.");
  }
  function openProject(project) {
    setView("issues");
    setFilters({ ...defaultFilters, project });
    setFocus("");
  }
  function dashboardFilter(target) {
    setView("issues");
    reset();
    if (target === "active" || target === "critical") setFocus(target);
    else if (target !== "Tümü")
      setFilters({ ...defaultFilters, status: target });
  }
  const change = (e) =>
    setFilters((p) => ({ ...p, [e.target.name]: e.target.value }));
  function exportCsv() {
    download(
      "bugdesk-hatalar.csv",
      makeCsv(view === "issues" || view === "board" ? visible : items),
      "text/csv;charset=utf-8",
    );
    showNotice("CSV dosyası hazırlandı.");
  }
  function exportJson() {
    download(
      "bugdesk-yedek.json",
      JSON.stringify({ version: 2, records: items }, null, 2),
      "application/json",
    );
    showNotice("Yedek dosyası hazırlandı.");
  }
  async function importFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024)
        throw Error("Yedek dosyası en fazla 5 MB olabilir.");
      setImported(parseBackup(await file.text()));
    } catch (err) {
      showNotice(
        err instanceof SyntaxError ? "JSON dosyası okunamadı." : err.message,
        true,
      );
    }
  }
  const [title, subtitle] = titles[view];
  return (
    <div className="app-shell min-h-screen">
      {mobileMenu && (
        <button
          className="nav-overlay"
          aria-label="Menüyü kapat"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <aside className={"sidebar " + (mobileMenu ? "mobile-open" : "")}>
        <button className="brand" onClick={() => navigate("dashboard")}>
          <span className="brand-mark">
            <Bug size={24} strokeWidth={2} />
          </span>
          <span>
            <b>
              bugdesk<span>.</span>
            </b>
            <small>ISSUE TRACKER</small>
          </span>
        </button>
        <div className="workspace-box">
          <span className="workspace-symbol">B</span>
          <div className="min-w-0 flex-1">
            <b>Çalışma alanım</b>
            <small>Yerel çalışma alanı</small>
          </div>
          <ShieldCheck size={16} className="muted" />
        </div>
        <p className="nav-label">ÇALIŞMA ALANI</p>
        <nav aria-label="Ana menü" className="grid gap-1">
          {nav.slice(0, 5).map(([v, label, Icon]) => (
            <button
              key={v}
              className={"nav-item " + (v === view ? "nav-active" : "")}
              aria-current={v === view ? "page" : undefined}
              onClick={() => navigate(v)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {v === "issues" && <small>{m.total}</small>}
            </button>
          ))}
        </nav>
        <p className="nav-label mt-8">TERCİHLER</p>
        <nav aria-label="Tercihler">
          <button
            className={"nav-item " + (view === "settings" ? "nav-active" : "")}
            onClick={() => navigate("settings")}
          >
            <Settings2 size={18} />
            Veri ve ayarlar
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="local-note">
            <Database size={16} />
            <div>
              <b>Yerel depolama</b>
              <small>
                {storageOK
                  ? "Veriler tarayıcıda saklanıyor"
                  : "Depolama kullanılamıyor"}
              </small>
            </div>
          </div>
          <div className="sidebar-version">
            BugDesk v2.0 <span>React · Tailwind</span>
          </div>
        </div>
      </aside>
      <main className="min-w-0">
        <header className="topbar">
          <button
            className="mobile-toggle icon-button"
            aria-label="Menüyü aç"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={23} />
          </button>
          <div className="breadcrumb">
            <span>Çalışma alanı</span>
            <ChevronRight size={14} />
            <b>{title}</b>
          </div>
          <div className="top-actions">
            <button
              className="search-shortcut"
              onClick={() => {
                navigate("issues");
                setTimeout(() => searchRef.current?.focus(), 50);
              }}
            >
              <Search size={16} />
              <span>Hata ara</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon-button"
              title={dark ? "Açık tema" : "Koyu tema"}
              aria-label="Tema değiştir"
              onClick={() => setDark((d) => !d)}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <span className="user-avatar">BD</span>
          </div>
        </header>
        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                BUGDESK / {view === "settings" ? "AYARLAR" : "ÇALIŞMA ALANI"}
              </p>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            <button className="primary-button" onClick={() => openNew()}>
              <Plus size={19} />
              Yeni hata
            </button>
          </div>
          {!storageOK && (
            <p role="alert" className="error-banner">
              <AlertTriangle size={17} />
              Tarayıcı depolaması kapalı veya dolu; verilerinizi dışa aktarın.
            </p>
          )}
          {view === "dashboard" && (
            <Dashboard
              items={items}
              onEdit={openEdit}
              onNavigate={navigate}
              onFilter={dashboardFilter}
            />
          )}
          {(view === "issues" || view === "board") && (
            <>
              <section className="surface issue-panel">
                <div className="toolbar">
                  <div className="view-switch">
                    <button
                      className={view === "issues" ? "selected" : ""}
                      onClick={() => setView("issues")}
                    >
                      <List size={16} />
                      Liste
                    </button>
                    <button
                      className={view === "board" ? "selected" : ""}
                      onClick={() => setView("board")}
                    >
                      <Columns3 size={16} />
                      Pano
                    </button>
                  </div>
                  <span className="muted text-xs">
                    {visible.length} / {items.length} kayıt
                  </span>
                  <button
                    className="secondary-button ml-auto"
                    onClick={exportCsv}
                  >
                    <Download size={16} />
                    CSV
                  </button>
                </div>
                <div className="filter-bar">
                  <label className="search-field">
                    <Search size={18} />
                    <input
                      ref={searchRef}
                      aria-label="Hata ara"
                      name="search"
                      value={filters.search}
                      onChange={change}
                      placeholder="Başlık, proje, sorumlu veya ID..."
                    />
                  </label>
                  <FilterSelect
                    label="Tüm projeler"
                    name="project"
                    value={filters.project}
                    options={projects}
                    onChange={change}
                  />
                  <FilterSelect
                    label="Tüm durumlar"
                    name="status"
                    value={filters.status}
                    options={statuses}
                    onChange={change}
                  />
                  <FilterSelect
                    label="Tüm öncelikler"
                    name="priority"
                    value={filters.priority}
                    options={priorities}
                    onChange={change}
                  />
                  <FilterSelect
                    label="Tüm kategoriler"
                    name="category"
                    value={filters.category}
                    options={categories}
                    onChange={change}
                  />
                  <select
                    aria-label="Sıralama"
                    name="sort"
                    value={filters.sort}
                    onChange={change}
                  >
                    <option value="newest">En yeni</option>
                    <option value="oldest">En eski</option>
                    <option value="priority">Öncelik</option>
                    <option value="due">Son tarih</option>
                  </select>
                  {filtered && (
                    <button
                      className="icon-button"
                      title="Filtreleri temizle"
                      aria-label="Filtreleri temizle"
                      onClick={reset}
                    >
                      <FilterX size={18} />
                    </button>
                  )}
                </div>
                {focus && (
                  <div className="focus-chip">
                    {focus === "active"
                      ? "Çözüm bekleyenler"
                      : "Kritik veya gecikmiş"}{" "}
                    <button
                      aria-label="Özel filtreyi kaldır"
                      onClick={() => setFocus("")}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
                {view === "issues" ? (
                  <RecordList
                    items={visible}
                    onEdit={openEdit}
                    onDelete={askDelete}
                    onMove={move}
                    filtered={filtered}
                    onReset={filtered ? reset : () => openNew()}
                  />
                ) : null}
              </section>
              {view === "board" &&
                (visible.length ? (
                  <Board items={visible} onEdit={openEdit} onMove={move} />
                ) : (
                  <div className="surface mt-4">
                    <Empty
                      filtered={filtered}
                      onReset={filtered ? reset : () => openNew()}
                    />
                  </div>
                ))}
            </>
          )}
          {view === "projects" && (
            <Projects
              items={items}
              onProject={openProject}
              onNew={() => openNew("")}
            />
          )}
          {view === "reports" && <Reports items={items} />}
          {view === "settings" && (
            <section className="surface settings-panel">
              <div className="section-head">
                <div>
                  <h2>Veri yönetimi</h2>
                  <p>
                    {m.total} kayıt · {projects.length} proje
                  </p>
                </div>
                <Database size={21} />
              </div>
              <div className="settings-row">
                <span className="metric-icon green">
                  <FileSpreadsheet size={22} />
                </span>
                <div>
                  <b>CSV dışa aktar</b>
                  <p>Excel'de açılabilen tüm hata kayıtları.</p>
                </div>
                <button className="secondary-button" onClick={exportCsv}>
                  <Download size={16} />
                  İndir
                </button>
              </div>
              <div className="settings-row">
                <span className="metric-icon violet">
                  <FileJson size={22} />
                </span>
                <div>
                  <b>JSON yedeği</b>
                  <p>Hata kayıtlarının taşınabilir yedeği.</p>
                </div>
                <button className="secondary-button" onClick={exportJson}>
                  <Download size={16} />
                  İndir
                </button>
              </div>
              <div className="settings-row">
                <span className="metric-icon blue">
                  <Upload size={22} />
                </span>
                <div>
                  <b>Yedekten içe aktar</b>
                  <p>
                    Yalnızca yeni kimlikler eklenir; mevcut kayıtlar korunur.
                  </p>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  hidden
                  onChange={importFile}
                />
                <button
                  className="secondary-button"
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload size={16} />
                  Dosya seç
                </button>
              </div>
              <div className="settings-row">
                <span className="metric-icon violet">
                  {dark ? <Moon size={22} /> : <Sun size={22} />}
                </span>
                <div>
                  <b>Görünüm</b>
                  <p>{dark ? "Koyu" : "Açık"} tema etkin.</p>
                </div>
                <button
                  className="secondary-button"
                  onClick={() => setDark((d) => !d)}
                >
                  Temayı değiştir
                </button>
              </div>
              <div className="info-note">
                <ShieldCheck size={19} />
                <p>
                  BugDesk yerel bir frontend uygulamasıdır. Veriler başka
                  cihazlarla eşitlenmez. Tarayıcı verileri temizlenmeden önce
                  JSON yedeği alın.
                </p>
              </div>
            </section>
          )}
          <footer className="app-footer">
            <span>BugDesk · Hata yönetimi</span>
            <span>React + Tailwind CSS</span>
          </footer>
        </div>
      </main>
      {editor && (
        <IssueEditor
          issue={editor.issue}
          project={editor.project}
          projects={projects}
          onClose={() => setEditor(null)}
          onSave={save}
          onDelete={askDelete}
        />
      )}
      {deleting && (
        <Confirm
          issue={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={del}
        />
      )}
      {imported && (
        <Modal title="Yedek içe aktar" onClose={() => setImported(null)}>
          <div className="modal-header">
            <h2>Yedek içe aktar</h2>
            <button
              className="icon-button"
              aria-label="Kapat"
              onClick={() => setImported(null)}
            >
              <X size={19} />
            </button>
          </div>
          <div className="modal-body">
            <p>
              {imported.length} kayıt bulundu. Var olan kimlikler değiştirilmez;{" "}
              {mergeBackup(items, imported).length - items.length} yeni kayıt
              eklenecek.
            </p>
          </div>
          <footer className="modal-footer">
            <button
              className="secondary-button"
              onClick={() => setImported(null)}
            >
              Vazgeç
            </button>
            <button
              className="primary-button"
              onClick={() => {
                setItems((prev) => mergeBackup(prev, imported));
                setImported(null);
                showNotice("Yedek içe aktarıldı.");
              }}
            >
              İçe aktar
            </button>
          </footer>
        </Modal>
      )}
      {notice && (
        <div
          className={"toast " + (notice.error ? "toast-error" : "")}
          role="status"
        >
          {notice.error ? <AlertTriangle size={19} /> : <Check size={19} />}
          <span>{notice.message}</span>
          <button
            aria-label="Bildirimi kapat"
            className="icon-button"
            onClick={() => setNotice(null)}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
