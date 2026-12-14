import test from "node:test";
import assert from "node:assert/strict";
import { seed, key } from "../src/model.js";
import {
  readWorkspace,
  writeWorkspace,
  blank,
  saveRecord,
  moveRecord,
  selectRecords,
  defaultFilters,
  getMetrics,
  overdue,
  makeCsv,
  parseBackup,
  mergeBackup,
} from "../src/workspace.js";
const store = () => {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
  };
};
test("Önceki veriler korunur ve yeni alanlar eklenir", () => {
  const s = store();
  s.setItem(key, JSON.stringify(seed));
  const a = readWorkspace(s);
  assert.equal(a.length, 4);
  assert.equal(a[0].title, seed[0].title);
  assert.equal(a[0].project, "Genel");
  assert.equal(a[0].steps, "");
  assert.ok(writeWorkspace(s, a));
  assert.deepEqual(readWorkspace(s), a);
});
test("Yeni kayıt, düzenleme ve pano durum değişikliği", () => {
  let a = saveRecord([], {
    ...blank,
    title: " Test ",
    project: "Nova",
    owner: "Ekip",
  });
  const id = a[0].id;
  assert.equal(a[0].title, "Test");
  a = saveRecord(a, { ...blank, title: "Güncel", project: "Nova" }, id);
  a = moveRecord(a, id, "Çözüldü");
  assert.equal(a[0].status, "Çözüldü");
  assert.equal(a[0].title, "Güncel");
});
test("Proje ve arama filtresi", () => {
  const a = readWorkspace(store());
  assert.equal(
    selectRecords(a, { ...defaultFilters, project: "Web uygulaması" }).length,
    2,
  );
  assert.equal(
    selectRecords(a, { ...defaultFilters, search: "Frontend" }).length,
    2,
  );
});
test("Gecikme ve kritik kayıtlar", () => {
  let a = saveRecord([], {
    ...blank,
    title: "Test",
    due: "2000-01-01",
    priority: "Kritik",
  });
  assert.ok(overdue(a[0]));
  assert.equal(getMetrics(a).late, 1);
  a = moveRecord(a, a[0].id, "Çözüldü");
  assert.equal(getMetrics(a).late, 0);
  assert.equal(getMetrics(a).critical, 0);
});
test("CSV hücrelerini güvenli biçimde kaçışla", () => {
  const a = saveRecord([], { ...blank, title: "=1+1", description: 'A"B' });
  const csv = makeCsv(a);
  assert.ok(csv.includes("'=1+1"));
  assert.ok(csv.includes('A""B'));
  assert.ok(csv.startsWith("\ufeff"));
});
test("Yedek doğrulama ve birleştirme", () => {
  const a = readWorkspace(store());
  assert.throws(() => parseBackup("{}"));
  assert.throws(() => parseBackup('[{"id":1}]'));
  assert.deepEqual(
    mergeBackup(a, parseBackup(JSON.stringify({ version: 2, records: a }))),
    a,
  );
  const b = saveRecord([], { ...blank, title: "Yeni" });
  assert.equal(mergeBackup(a, parseBackup(JSON.stringify(b))).length, 5);
});
