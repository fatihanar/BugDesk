import { seed, key, categories, priorities, statuses, today } from "./model.js";
export const defaultFilters = {
  search: "",
  status: "Tümü",
  priority: "Tümü",
  category: "Tümü",
  project: "Tümü",
  sort: "newest",
};
export const blank = {
  title: "",
  description: "",
  project: "Genel",
  owner: "",
  due: "",
  steps: "",
  expected: "",
  actual: "",
  category: "İşlevsellik",
  priority: "Orta",
  status: "Açık",
};
export const sampleProjects = ["Web uygulaması", "Mobil uygulama", "API"];
const text = (v) => (typeof v === "string" ? v : "");
export function normalize(x) {
  const date =
    /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") &&
    !Number.isNaN(Date.parse(x.date))
      ? x.date
      : today();
  return {
    ...blank,
    ...x,
    id: x.id,
    title: text(x.title),
    description: text(x.description),
    project: text(x.project).trim() || "Genel",
    owner: text(x.owner),
    due:
      /^\d{4}-\d{2}-\d{2}$/.test(x.due || "") &&
      !Number.isNaN(Date.parse(x.due))
        ? x.due
        : "",
    steps: text(x.steps),
    expected: text(x.expected),
    actual: text(x.actual),
    date,
    updated: text(x.updated) || date,
    category: categories.includes(x.category) ? x.category : "Diğer",
    priority: priorities.includes(x.priority) ? x.priority : "Orta",
    status: statuses.includes(x.status) ? x.status : "Açık",
  };
}
export function readWorkspace(storage) {
  try {
    const raw = storage.getItem(key);
    if (raw !== null) {
      const a = JSON.parse(raw);
      if (
        Array.isArray(a) &&
        a.every(
          (x) => x && Number.isInteger(x.id) && typeof x.title === "string",
        )
      )
        return a.map(normalize);
    }
  } catch {}
  return seed.map((x, i) =>
    normalize({
      ...x,
      project: ["Mobil uygulama", "Web uygulaması", "API", "Web uygulaması"][i],
      owner: ["Mobil ekip", "Frontend ekip", "Backend ekip", "Frontend ekip"][
        i
      ],
    }),
  );
}
export function writeWorkspace(storage, items) {
  try {
    storage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}
export function saveRecord(items, fields, id) {
  const clean = {
    ...fields,
    title: fields.title.trim(),
    description: fields.description.trim(),
    project: fields.project.trim() || "Genel",
    owner: fields.owner.trim(),
    updated: today(),
  };
  if (id != null)
    return items.map((x) =>
      x.id === id ? normalize({ ...x, ...clean, id }) : x,
    );
  return [
    normalize({
      ...clean,
      id: Math.max(Date.now(), ...items.map((x) => x.id + 1)),
      date: today(),
    }),
    ...items,
  ];
}
export function moveRecord(items, id, status) {
  return statuses.includes(status)
    ? items.map((x) => (x.id === id ? { ...x, status, updated: today() } : x))
    : items;
}
export function overdue(x, now = today()) {
  return !!x.due && x.due < now && x.status !== "Çözüldü";
}
export function selectRecords(items, f) {
  const q = f.search.trim().toLocaleLowerCase("tr-TR");
  const matches = items.filter(
    (x) =>
      ["status", "priority", "category", "project"].every(
        (k) => f[k] === "Tümü" || x[k] === f[k],
      ) &&
      (!q ||
        [
          x.title,
          x.description,
          x.project,
          x.owner,
          "BD-" + String(x.id).slice(-8),
        ]
          .join(" ")
          .toLocaleLowerCase("tr-TR")
          .includes(q)),
  );
  return matches.sort((a, b) =>
    f.sort === "priority"
      ? priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
        b.id - a.id
      : f.sort === "due"
        ? (a.due || "9999").localeCompare(b.due || "9999") || b.id - a.id
        : f.sort === "oldest"
          ? a.date.localeCompare(b.date) || a.id - b.id
          : b.date.localeCompare(a.date) || b.id - a.id,
  );
}
export function projectsOf(items) {
  return [...new Set(items.map((x) => x.project))].sort((a, b) =>
    a.localeCompare(b, "tr"),
  );
}
export function getMetrics(items) {
  return {
    total: items.length,
    open: items.filter((x) => x.status === "Açık").length,
    review: items.filter((x) => x.status === "İnceleniyor").length,
    done: items.filter((x) => x.status === "Çözüldü").length,
    critical: items.filter(
      (x) => x.priority === "Kritik" && x.status !== "Çözüldü",
    ).length,
    late: items.filter((x) => overdue(x)).length,
  };
}
export function makeCsv(items) {
  const escape = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replace(/"/g, '""') +
    '"';
  return (
    "\ufeff" +
    [
      [
        "ID",
        "Başlık",
        "Proje",
        "Kategori",
        "Öncelik",
        "Durum",
        "Sorumlu",
        "Oluşturulma",
        "Son tarih",
        "Açıklama",
        "Tekrarlama adımları",
        "Beklenen sonuç",
        "Gerçek sonuç",
      ],
      ...items.map((x) => [
        x.id,
        x.title,
        x.project,
        x.category,
        x.priority,
        x.status,
        x.owner,
        x.date,
        x.due,
        x.description,
        x.steps,
        x.expected,
        x.actual,
      ]),
    ]
      .map((r) => r.map(escape).join(";"))
      .join("\r\n")
  );
}
export function parseBackup(raw) {
  const parsed = JSON.parse(raw);
  const a = Array.isArray(parsed) ? parsed : parsed?.records;
  if (
    !Array.isArray(a) ||
    a.length > 5000 ||
    !a.every(
      (x) =>
        x &&
        Number.isSafeInteger(x.id) &&
        x.id > 0 &&
        typeof x.title === "string" &&
        x.title.trim() &&
        x.title.length <= 90 &&
        typeof x.description === "string" &&
        categories.includes(x.category) &&
        priorities.includes(x.priority) &&
        statuses.includes(x.status),
    )
  )
    throw new Error("Geçerli bir BugDesk yedeği seçin.");
  return [...new Map(a.map((x) => [x.id, normalize(x)])).values()];
}
export function mergeBackup(items, imported) {
  const existing = new Set(items.map((x) => x.id));
  return [...items, ...imported.filter((x) => !existing.has(x.id))];
}
