# QUORIX MOD v3.1.0

Steam oyunlarını ara, kütüphanene ekle. Sade, hızlı, açık kaynak.

## ⚠️ Önemli uyarı

Bu proje eğitim ve araştırma amaçlıdır. Steam Kullanım Şartları ile çelişebilecek işlemler içerebilir. Oyunları satın almanızı öneririz. Yalnızca kullanmaya yetkili olduğunuz dosyalarla çalışın ve yapılandırmanızı önceden yedekleyin. Ana hesabınızı deneysel işlemlerde riske atmayın. Geliştirici, kullanım sonucu oluşan sorunlardan sorumluluk kabul etmez. Araç oyun indirmez.

## ✨ Özellikler

- Steam oyun adı ve App ID araması, tür kategorileri ve kalıcı kütüphane
- Ana sayfa vitrini, öneriler ve geliştirici/yayıncı bilgileri
- Açık ve koyu tema, mavi/mor/turkuaz paletler
- Türkçe, İngilizce, Rusça ve Arapça temel arayüz çevirileri
- Arama sonuçlarında tür, kütüphane ve ad sıralaması filtreleri
- Kütüphane tür istatistikleri ve disk kapak önbelleği
- Çerçevesiz pencere, QM simgesi ve açılış introsu

## 📦 Kurulum

Node.js 22 veya üzeri ve Windows önerilir. Steam entegrasyonu için Steam kurulum yolunu ayarlardan seçin.

    git clone <depo-adresi>
    cd QUORIX-MOD
    npm install
    npm start

Testler için `npm test`, Windows kurulum paketi için `npm run build` çalıştırın. Çıktı `dist/` içindedir.

`icon.ico` derleme için gereklidir ve repoda bulunur.


## 🚀 Kullanım

Mağazada oyun arayın, detaylarını açın ve kütüphaneye ekleyin. Kütüphanedeki çöp simgesi kaydı kaldırır. Ayarlardan görünümü ve dili seçebilirsiniz.

## ⚙️ Ayarlar

Steam yolu yerel olarak saklanır. Bakım aracı mevcut yerel Lua kopyalarını karşılaştırır, farklı hedefleri yedekler ve eksik kopyaları yeniler. Kaynak dosya bulunamazsa ilgili kaydı atlar. Kapak önbelleğini ayarlardan temizleyebilirsiniz.

## 🧩 Lua kayıtları

Mevcut sürümde üçüncü taraf steamtools.games entegrasyonu bulunur. "Lua bulunamadı" kaynakta ilgili dosyanın bulunmadığını belirtir. Üçüncü taraf dosyaların güvenilirliği ve kullanım izinleri ayrıca değerlendirilmelidir.

Yerel `lib/lua.js` dosyasında GitHub ManifestHub yedek kodu da bulunuyor.
Bu kaynakların erişilebilirliği veya kullanım izinleri garanti edilmez.
Yalnızca yetkili olduğunuz dosyalarla çalışın.

## Sürüm Dosyaları

- `release.json` — otomatik güncelleme kontrolü için sürüm bilgisi
- `RELEASE_NOTES.md` — GitHub release açıklaması

## Görsel dosyaları ve lisans

`icon.png` ve `logo.png` önceki proje paketinden devralındı.
Özgün kaynakları ve lisansları doğrulanmadı. Dağıtmadan önce hak sahiplerini
ve kullanım izinlerini doğrulayın. GPL lisansı üçüncü taraf görseller için
kendiliğinden izin sağlamaz.

## 🏗️ Mimari

- `main.js` — Electron süreçleri, IPC ve önbellek
- `preload.js` — sınırlı renderer köprüsü
- `lib/` — Steam araması, katalog ve mevcut Lua işlemleri
- `renderer/` — HTML, CSS ve Vanilla JavaScript
- `tests/` — Node testleri

## 🤝 Katkı

Fork oluşturun, dal açın, test edin ve odaklı bir PR gönderin. Ayrıntılar CONTRIBUTING.md içindedir.

## 🐛 Hata bildirimi

GitHub Issues üzerinden işletim sistemi, Node sürümü, tekrar adımları ve hata mesajını paylaşın. Kişisel bilgileri ekran görüntülerinden kaldırın.

## 📜 Lisans

Proje kodu GPL-3.0-only altında sunulur. Koşullar için LICENSE dosyasına bakın. Dağıtılan türevlerde lisans ve karşılık gelen kaynak yükümlülükleri geçerlidir. Üçüncü taraf görseller ve markalar kendi hak sahiplerine aittir.

## ⚖️ Yasal uyarı
Bu proje yalnızca **eğitim ve araştırma** amaçlıdır.

- **Steam Kullanım Şartları**'na aykırı olabilir.
- Oyunları **satın almanızı** öneririz.
- Bu program **oyun indirmez**; yalnızca Steam'in yerel klasörüne lua dosyası yazar.
- Kullanımdan doğacak her türlü sorundan (hesap banı, veri kaybı, yasal sorunlar) **geliştirici sorumlu değildir**.
- **Ana Steam hesabınızla test etmeyin**, yan hesap kullanın.
- Bu programı kullanarak tüm riski kabul etmiş sayılırsınız.
- Yalnızca kullanmaya yetkili olduğunuz dosyalarla çalışın.
- Yapılandırmanızı önceden yedekleyin.

**Bu araç, herhangi bir oyun yayıncısı veya Valve Corporation ile ilişkili değildir.**.

## 🙏 Teşekkürler

Electron, Steam Web API ve kullanılan üçüncü taraf hizmetlerin geliştiricilerine teşekkürler.
