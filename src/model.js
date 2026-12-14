export const statuses = ["Açık", "İnceleniyor", "Çözüldü"];
export const priorities = ["Kritik", "Yüksek", "Orta", "Düşük"];
export const categories = [
  "Arayüz",
  "İşlevsellik",
  "Performans",
  "Güvenlik",
  "Diğer",
];
export const key = "bugdesk.issues.v1";
// Kurgusal örnekler yalnızca ilk açılışta yüklenir.
export const seed = [
  {
    id: 104,
    title: "Mobil menü kapanmıyor",
    description: "Sayfa değişiminden sonra mobil menü açık kalıyor.",
    category: "Arayüz",
    priority: "Yüksek",
    status: "Açık",
    date: "2026-12-07",
  },
  {
    id: 103,
    title: "E-posta doğrulaması eksik",
    description: "Form hatalı e-posta biçimini kabul ediyor.",
    category: "İşlevsellik",
    priority: "Kritik",
    status: "İnceleniyor",
    date: "2026-12-06",
  },
  {
    id: 102,
    title: "Ürün listesi geç yükleniyor",
    description: "Çok sayıda kayıt olduğunda listeleme yavaşlıyor.",
    category: "Performans",
    priority: "Orta",
    status: "İnceleniyor",
    date: "2026-12-05",
  },
  {
    id: 101,
    title: "Buton hizalama sorunu",
    description: "Kaydet butonu dar ekranlarda hizadan çıkıyor.",
    category: "Arayüz",
    priority: "Düşük",
    status: "Çözüldü",
    date: "2026-12-04",
  },
];
export function load(s) {
  try {
    const raw = s.getItem(key);
    if (raw === null) return seed;
    const a = JSON.parse(raw);
    if (
      Array.isArray(a) &&
      a.every(
        (x) =>
          Number.isInteger(x.id) &&
          typeof x.title === "string" &&
          typeof x.description === "string" &&
          typeof x.date === "string" &&
          statuses.includes(x.status) &&
          priorities.includes(x.priority) &&
          categories.includes(x.category),
      )
    )
      return a;
  } catch {}
  return seed;
}
export function persist(s, a) {
  try {
    s.setItem(key, JSON.stringify(a));
    return true;
  } catch {
    return false;
  }
}
export function today() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function add(a, f) {
  return [
    { ...f, id: Math.max(100, ...a.map((x) => x.id)) + 1, date: today() },
    ...a,
  ];
}
export function edit(a, id, f) {
  return a.map((x) => (x.id === id ? { ...x, ...f } : x));
}
export function remove(a, id) {
  return a.filter((x) => x.id !== id);
}
export function stats(a) {
  return {
    total: a.length,
    open: a.filter((x) => x.status === "Açık").length,
    progress: a.filter((x) => x.status === "İnceleniyor").length,
    resolved: a.filter((x) => x.status === "Çözüldü").length,
    critical: a.filter((x) => x.priority === "Kritik" && x.status !== "Çözüldü")
      .length,
  };
}
export function filter(a, f) {
  let q = f.search.trim().toLocaleLowerCase("tr-TR");
  return a
    .filter(
      (x) =>
        (f.status === "Tümü" || x.status === f.status) &&
        (f.priority === "Tümü" || x.priority === f.priority) &&
        (f.category === "Tümü" || x.category === f.category) &&
        (!q ||
          [x.title, x.description, x.category, "BD-" + x.id]
            .join(" ")
            .toLocaleLowerCase("tr-TR")
            .includes(q)),
    )
    .sort((a, b) =>
      f.sort === "priority"
        ? priorities.indexOf(a.priority) - priorities.indexOf(b.priority) ||
          b.id - a.id
        : f.sort === "oldest"
          ? a.date.localeCompare(b.date) || a.id - b.id
          : b.date.localeCompare(a.date) || b.id - a.id,
    );
}
export function validate(f) {
  return !f.title.trim()
    ? "Hata başlığı zorunludur."
    : f.title.trim().length > 90
      ? "En fazla 90 karakter kullanın."
      : f.description.length > 1000
        ? "Açıklama en fazla 1000 karakter olabilir."
        : !statuses.includes(f.status) ||
            !priorities.includes(f.priority) ||
            !categories.includes(f.category)
          ? "Geçerli seçenekleri kullanın."
          : "";
}
