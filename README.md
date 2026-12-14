# BugDesk 2.0 — Yazılım Hata Takip Sistemi

React, Vite ve Tailwind CSS 4 ile geliştirilmiş, yazılım hatalarını proje bazında yönetmeye yönelik mobil uyumlu bir frontend uygulaması.

![Genel bakış](screenshots/01-genel-bakis.png)

## Özellikler

- Hata ekleme, listeleme, güncelleme ve silme (CRUD)
- Proje, sorumlu, öncelik, kategori, durum ve son tarih alanları
- Hatanın açıklaması, tekrarlama adımları, beklenen ve gerçek sonuç
- Kanban panosu: sürükle-bırak veya durum seçimi ile geçiş
- Genel bakış, proje grupları ve raporlar; kritik ve gecikmiş kayıt filtreleri
- Arama ve sıralama, Ctrl+K kısayolu
- CSV dışa aktarma, JSON yedekleme ve mevcut kayıtları koruyan içe aktarma
- LocalStorage, açık/koyu tema, mobil menü ve form doğrulama
- Önceki sürümdeki kayıtlar yeni veri modeline uyarlanır.

## Çalıştırma

Node.js (Vite 7 için 20.19+ veya 22.12+ uyumlu sürüm) ve npm gerekir.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

Windows için üretim paketi oluşturulduktan sonra BugDesk_Baslat.cmd ile yerel sunucu açılabilir.

## Dosya yapısı

- src/App.jsx — uygulama state'i, gezinme ve kullanıcı işlemleri
- src/components/IssueEditor.jsx — kayıt formu ve silme onayı
- src/components/Views.jsx — liste, Kanban, proje ve rapor bileşenleri
- src/workspace.js — veri geçişi, kayıt işlemleri, filtreler, dışa/içe aktarma
- src/model.js — temel veri modeli ve örnek kayıtlar
- src/styles.css — Tailwind CSS 4, tema değişkenleri ve özel responsive stiller
- tests — 12 otomatik birim testi
- screenshots — gerçek uygulama ekran görüntüleri
- netlify.toml — Netlify yapılandırması

## Doğrulama

12 birim testi ve tarayıcı üzerinden CRUD, yenileme, proje filtresi, sürükle-bırak, raporlar, CSV ve JSON işlemleri, tema ve mobil görünüm testleri uygulanmıştır. Üretim derlemesi başarıyla tamamlanmıştır.

## Teslim ve yayınlama

GitHub public depo ve canlı yayın bağlantıları eğitim yönergesinde zorunludur. Kaynak dosyaları GitHub'a yükleyin; node_modules ve dist dizinleri kaynak depoya eklenmemelidir. Netlify'da GitHub deponuzu içe aktarın (build: npm run build, publish: dist) veya hazır yayın paketini yükleyin. Canlı yayın ve GitHub işlemleri hesap sahibi tarafından yapılmalıdır.

## Kapsam ve sınırlar

Uygulama yalnızca tarayıcıda çalışan bir frontend projesidir. Projeler hata kayıtlarına bağlı gruplardır; ayrı proje üyeliği veya hesap yönetimi bulunmaz. Sorumlu alanı yerel metindir, gerçek ekip üyelerine bildirim göndermez. Sunucu, çok kullanıcılı oturum, cihazlar arası senkronizasyon ve gerçek zamanlı ortak çalışma yoktur. Tarayıcı verileri temizlenirse kayıtlar silinebilir; JSON yedeği önerilir. Örnek kayıtlar kurgusaldır.

Geliştirici: Mehmet Fatih Anar
