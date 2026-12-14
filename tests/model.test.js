import test from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  key,
  load,
  persist,
  add,
  edit,
  remove,
  stats,
  filter,
  validate,
} from "../src/model.js";
const f = {
  title: "Test",
  description: "Açıklama",
  category: "Arayüz",
  priority: "Orta",
  status: "Açık",
};
const defaults = {
  search: "",
  status: "Tümü",
  priority: "Tümü",
  category: "Tümü",
  sort: "newest",
};
test("CRUD", () => {
  let a = add(seed, f);
  assert.equal(a.length, 5);
  const id = a[0].id;
  assert.equal(filter(a, { ...defaults, search: "Test" }).length, 1);
  a = edit(a, id, { ...f, status: "Çözüldü" });
  assert.equal(stats(a).resolved, 2);
  assert.deepEqual(remove(a, id), seed);
});
test("LocalStorage, boş ve bozuk kayıt", () => {
  const m = new Map();
  const s = {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
  };
  assert.equal(load(s).length, 4);
  persist(s, []);
  assert.deepEqual(load(s), []);
  persist(s, seed);
  assert.deepEqual(load(s), seed);
  m.set(key, "{");
  assert.equal(load(s).length, 4);
});
test("Filtre ve öncelik", () => {
  assert.equal(filter(seed, { ...defaults, status: "İnceleniyor" }).length, 2);
  assert.equal(
    filter(seed, { ...defaults, sort: "priority" })[0].priority,
    "Kritik",
  );
  assert.equal(filter(seed, { ...defaults, search: "MOBİL" }).length, 1);
});
test("Doğrulama", () => {
  assert.ok(validate({ ...f, title: " " }));
  assert.equal(validate(f), "");
});
test("İstatistikler", () => {
  assert.deepEqual(stats(seed), {
    total: 4,
    open: 1,
    progress: 2,
    resolved: 1,
    critical: 1,
  });
});
test("Depolama hatası", () => {
  const s = {
    getItem() {
      throw Error();
    },
    setItem() {
      throw Error();
    },
  };
  assert.equal(load(s).length, 4);
  assert.equal(persist(s, []), false);
});
