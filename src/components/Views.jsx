import {
  ArrowUpRight,
  Circle,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  Folder,
  CalendarDays,
  MoreHorizontal,
  Pencil,
  Trash2,
  ArrowRight,
  Bug,
  BarChart3,
  Inbox,
  UserRound,
  ListFilter,
} from "lucide-react";
import { statuses, priorities, categories, today } from "../model.js";
import { getMetrics, overdue, projectsOf } from "../workspace.js";
export const idLabel = (x) => "BD-" + String(x.id).slice(-8);
export const dateLabel = (v) =>
  v
    ? new Intl.DateTimeFormat("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(v + "T12:00:00"))
    : "—";
export function Priority({ value }) {
  return (
    <span className={"priority p" + priorities.indexOf(value)}>
      <span className="priority-bars">
        <i />
        <i />
        <i />
        <i />
      </span>
      {value}
    </span>
  );
}
export function Status({ value }) {
  const Icon =
    value === "Çözüldü"
      ? CheckCircle2
      : value === "İnceleniyor"
        ? Clock3
        : Circle;
  return (
    <span className={"status s" + statuses.indexOf(value)}>
      <Icon size={14} />
      {value}
    </span>
  );
}
export function Empty({ onReset, filtered = false }) {
  return (
    <div className="empty">
      <Inbox size={32} />
      <h3>{filtered ? "Eşleşen hata bulunamadı" : "Henüz hata kaydı yok"}</h3>
      <p>
        {filtered
          ? "Aramanızı veya filtreleri değiştirin."
          : "Yeni bir hata bildirerek başlayın."}
      </p>
      {onReset && (
        <button className="secondary-button" onClick={onReset}>
          {filtered ? "Filtreleri temizle" : "Yeni hata"}
        </button>
      )}
    </div>
  );
}
export function RecordList({
  items,
  onEdit,
  onDelete,
  onMove,
  onReset,
  filtered,
}) {
  if (!items.length) return <Empty filtered={filtered} onReset={onReset} />;
  return (
    <div className="record-list">
      <div className="list-heading">
        <span>Hata / Proje</span>
        <span>Öncelik</span>
        <span>Durum</span>
        <span>Sorumlu</span>
        <span>Son tarih</span>
        <span>İşlem</span>
      </div>
      {items.map((x) => (
        <div className="record-row" key={x.id}>
          <div className="min-w-0">
            <span className="record-id">
              {idLabel(x)} · {x.project}
            </span>
            <button className="record-title" onClick={() => onEdit(x)}>
              {x.title}
            </button>
            <p className="record-desc">{x.description || x.category}</p>
          </div>
          <div>
            <Priority value={x.priority} />
          </div>
          <div>
            <select
              className={"status-select s" + statuses.indexOf(x.status)}
              aria-label={x.title + " durumu"}
              value={x.status}
              onChange={(e) => onMove(x.id, e.target.value)}
            >
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="owner">
            <span className="owner-avatar">
              {x.owner ? (
                x.owner.slice(0, 2).toLocaleUpperCase("tr")
              ) : (
                <UserRound size={13} />
              )}
            </span>
            <span>{x.owner || "Atanmamış"}</span>
          </div>
          <div className={overdue(x) ? "late" : "muted"}>
            {dateLabel(x.due)}
          </div>
          <div className="flex items-center gap-1">
            <button
              className="icon-button"
              title="Düzenle"
              aria-label={x.title + " düzenle"}
              onClick={() => onEdit(x)}
            >
              <Pencil size={15} />
            </button>
            <button
              className="icon-button delete"
              title="Sil"
              aria-label={x.title + " sil"}
              onClick={() => onDelete(x)}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
export function Board({ items, onEdit, onMove }) {
  const [a, b, c] = statuses;
  return (
    <div className="board">
      {[a, b, c].map((s, i) => (
        <section
          className={"board-column board-" + i}
          key={s}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const id = Number(e.dataTransfer.getData("text/plain"));
            if (items.some((x) => x.id === id)) onMove(id, s);
          }}
        >
          <header>
            <Status value={s} />
            <b>{items.filter((x) => x.status === s).length}</b>
          </header>
          <div className="grid gap-3">
            {items
              .filter((x) => x.status === s)
              .map((x) => (
                <article
                  className="board-card"
                  key={x.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(x.id));
                    e.dataTransfer.effectAllowed = "move";
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="record-id">{idLabel(x)}</span>
                    <Priority value={x.priority} />
                  </div>
                  <button
                    className="record-title mt-2"
                    onClick={() => onEdit(x)}
                  >
                    {x.title}
                  </button>
                  <p className="muted text-xs mt-1">
                    {x.project} · {x.category}
                  </p>
                  <div className="board-bottom">
                    <span className="muted text-xs truncate">
                      {x.owner || "Atanmamış"}
                    </span>
                    <select
                      className="board-move"
                      aria-label={x.title + " durumu"}
                      value={s}
                      onChange={(e) => onMove(x.id, e.target.value)}
                    >
                      {statuses.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            {!items.some((x) => x.status === s) && (
              <p className="board-empty">Bu aşamada kayıt yok.</p>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
export function Dashboard({ items, onEdit, onNavigate, onFilter }) {
  const m = getMetrics(items),
    rate = m.total ? Math.round((m.done / m.total) * 100) : 0;
  const attention = items
    .filter(
      (x) =>
        x.status !== "Çözüldü" &&
        (x.priority === "Kritik" || x.priority === "Yüksek" || overdue(x)),
    )
    .slice(0, 4);
  const recent = [...items]
    .sort((a, b) => b.updated.localeCompare(a.updated) || b.id - a.id)
    .slice(0, 5);
  return (
    <>
      <div className="metrics-grid">
        {[
          ["Toplam hata", m.total, Bug, "violet", "Tümü"],
          ["Açık / İnceleme", m.open + m.review, Clock3, "blue", "active"],
          ["Çözülen", m.done, CheckCircle2, "green", "Çözüldü"],
          [
            "Kritik / Geciken",
            m.critical,
            m.late ? AlertTriangle : AlertTriangle,
            "red",
            "critical",
          ],
        ].map(([label, n, Icon, tone, target], i) => (
          <button
            className="metric"
            key={label}
            onClick={() => onFilter(target)}
          >
            <div className="flex items-center justify-between">
              <span className={"metric-icon " + tone}>
                <Icon size={19} />
              </span>
              <ArrowUpRight size={16} className="muted" />
            </div>
            <span className="metric-label">{label}</span>
            <strong>
              {n}
              {i === 3 && <small> / {m.late}</small>}
            </strong>
            <span className="metric-note">
              {
                [
                  "Tüm projelerde",
                  "Çözüm bekleyen kayıtlar",
                  "Tamamlanan hata kayıtları",
                  "Kritik / süresi geçen",
                ][i]
              }
            </span>
          </button>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="surface dashboard-panel">
          <div className="section-head">
            <div>
              <h2>Çözüm performansı</h2>
              <p>Mevcut hata kayıtlarının dağılımı</p>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate("reports")}
            >
              Raporlar <ArrowRight size={15} />
            </button>
          </div>
          <div className="performance">
            <div className="donut" style={{ "--rate": rate + "%" }}>
              <div>
                <strong>%{rate}</strong>
                <span>Çözüldü</span>
              </div>
            </div>
            <div className="distribution">
              {[
                ["Açık", m.open, "#7584ee"],
                ["İnceleniyor", m.review, "#e8ae60"],
                ["Çözüldü", m.done, "#32a989"],
              ].map(([name, count, color]) => (
                <div key={name}>
                  <span className="flex items-center gap-2">
                    <i style={{ background: color }} />
                    {name}
                  </span>
                  <b>{count}</b>
                  <div className="mini-track">
                    <i
                      style={{
                        background: color,
                        width: (m.total ? (count / m.total) * 100 : 0) + "%",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="surface dashboard-panel">
          <div className="section-head">
            <div>
              <h2>Öncelikli işler</h2>
              <p>İlgilenilmesi gereken kayıtlar</p>
            </div>
            <span className="small-count">{attention.length}</span>
          </div>
          {attention.length ? (
            <div className="attention-list">
              {attention.map((x) => (
                <button key={x.id} onClick={() => onEdit(x)}>
                  <span
                    className={
                      "attention-dot p" + priorities.indexOf(x.priority)
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <b>{x.title}</b>
                    <small>
                      {x.project} · {overdue(x) ? "Gecikmiş" : x.priority}
                    </small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          ) : (
            <p className="muted py-8 text-sm">
              Öncelikli açık kayıt bulunmuyor.
            </p>
          )}
        </section>
      </div>
      <section className="surface dashboard-panel">
        <div className="section-head">
          <div>
            <h2>Son hareketler</h2>
            <p>En son güncellenen hata kayıtları</p>
          </div>
          <button className="text-button" onClick={() => onNavigate("issues")}>
            Tüm hatalar <ArrowRight size={15} />
          </button>
        </div>
        <div className="recent-list">
          {recent.map((x) => (
            <button key={x.id} onClick={() => onEdit(x)}>
              <span className="recent-icon">
                <Bug size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <b>{x.title}</b>
                <small>
                  {idLabel(x)} · {x.project}
                </small>
              </div>
              <Status value={x.status} />
              <span className="recent-date muted">{dateLabel(x.updated)}</span>
              <ArrowUpRight size={16} />
            </button>
          ))}
          {!recent.length && (
            <p className="muted py-5 text-sm">Henüz hareket yok.</p>
          )}
        </div>
      </section>
    </>
  );
}
export function Projects({ items, onProject, onNew }) {
  const names = projectsOf(items);
  return (
    <div className="project-grid">
      {names.map((name) => {
        const m = getMetrics(items.filter((x) => x.project === name));
        const rate = m.total ? Math.round((m.done / m.total) * 100) : 0;
        return (
          <button
            className="surface project-card"
            key={name}
            onClick={() => onProject(name)}
          >
            <div className="flex justify-between items-center">
              <span className="metric-icon violet">
                <Folder size={22} />
              </span>
              <ArrowUpRight size={18} />
            </div>
            <h2>{name}</h2>
            <p>
              {m.total} hata · {m.open + m.review} açık / inceleme
            </p>
            <div className="mini-track">
              <i style={{ width: rate + "%", background: "#6b70d8" }} />
            </div>
            <div className="flex justify-between text-xs muted">
              <span>Çözüm oranı</span>
              <b>%{rate}</b>
            </div>
          </button>
        );
      })}
      <button className="project-new" onClick={onNew}>
        <Folder size={25} />
        <b>Yeni projede hata bildir</b>
        <span>Yeni proje adı yazarak oluştur</span>
      </button>
    </div>
  );
}
export function Reports({ items }) {
  const m = getMetrics(items);
  return (
    <div className="dashboard-grid">
      <section className="surface dashboard-panel">
        <div className="section-head">
          <div>
            <h2>Öncelik dağılımı</h2>
            <p>Tüm hata kayıtları</p>
          </div>
          <BarChart3 size={20} />
        </div>
        <div className="report-bars">
          {priorities.map((p, i) => {
            const count = items.filter((x) => x.priority === p).length;
            return (
              <div key={p}>
                <div className="flex justify-between">
                  <Priority value={p} />
                  <b>{count}</b>
                </div>
                <div className="mini-track">
                  <i
                    style={{
                      width: (m.total ? (count / m.total) * 100 : 0) + "%",
                      background: ["#d36a71", "#d49a5d", "#7784da", "#56a591"][
                        i
                      ],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="surface dashboard-panel">
        <div className="section-head">
          <div>
            <h2>Kategori dağılımı</h2>
            <p>En sık bildirilen hata türleri</p>
          </div>
          <ListFilter size={20} />
        </div>
        <div className="report-bars">
          {categories.map((c) => {
            const n = items.filter((x) => x.category === c).length;
            return (
              <div key={c}>
                <div className="flex justify-between text-sm">
                  <span>{c}</span>
                  <b>{n}</b>
                </div>
                <div className="mini-track">
                  <i
                    style={{
                      width: (m.total ? (n / m.total) * 100 : 0) + "%",
                      background: "#6b70d8",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="surface dashboard-panel col-span-full">
        <div className="section-head">
          <div>
            <h2>Proje bazlı performans</h2>
            <p>Her projenin çözüm ilerlemesi</p>
          </div>
        </div>
        {projectsOf(items).map((p) => {
          const m = getMetrics(items.filter((x) => x.project === p));
          return (
            <div key={p} className="report-project">
              <b>{p}</b>
              <span>
                {m.done}/{m.total} çözüldü
              </span>
              <div className="mini-track">
                <i
                  style={{
                    width: (m.total ? (m.done / m.total) * 100 : 0) + "%",
                    background: "#32a989",
                  }}
                />
              </div>
            </div>
          );
        })}
        {!items.length && <p className="muted">Raporlanacak kayıt yok.</p>}
      </section>
    </div>
  );
}
