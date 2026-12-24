# ROUTEMAP: Keşke Alsaydım

> Projenin durumu burada. Oturum başında okunur, iş bitince güncellenir.

**Durum**: DEVELOPMENT (tasarımın ikinci turu)
**Dal**: `claude/upbeat-ptolemy-4n7dtw`. 24 Aralık 2026 hâli sahibinin onayıyla `main`de; sonraki turlar için yine onay alınır.
**Güncelleme**: 24 Aralık 2026

## Sahibinin isteği

"Grafiğin renklerini sevemedim, onun dışında bir tık daha sınırlarını zorla, kusursuz yap, tekrar incele her
sayfayı detayı, tasarımı tekrar ele al." Limit dolduğu için iş burada bölündü; kalanlar sıradaki oturumda
kendiliğinden gündeme alınır.

## Nasıl devam edilir

1. `docs/redesign/LEAD.md` (ortak kararlar), sonra `shell.md`, sonra sayfanın kendi planı. Planların yanında `.webp` taslaklar var.
2. Çıta `/compare` sayfasıdır: sahne, bitiş, ses. Fikir: **altın "keşke", mürekkep (koyuda gümüş) sizinki.**
3. Planlardaki `<scratchpad>` yolları ve ekran görüntüsü betikleri eski oturuma aitti, artık yok.
4. Aşağıdaki sırayla ilerle: ortak parçalar bitmeden sayfalara dağılma.

## İşler

| # | İş | Durum | Plan |
|---|---|---|---|
| 1 | Grafiğin yeni renkleri, katlanmış dağ, güneş/ay imleci | DONE | |
| 2 | Karşılaştır ve paylaşım sayfası (`/s/:token`) | IN_PROGRESS | `compare.md` |
| 3 | Kabuk: üst çubuk, kenar menüsü, sekme çubuğu, hesap menüsü, `<Page>` | IN_PROGRESS | `shell.md` |
| 4 | Düğme, alan, pencere, bildirim, liste parçaları | IN_PROGRESS | `shell.md` 4, 6, 7, 8 |
| 5 | Keşke Araması ("Keşke [Aselsan] Alsaydım") | IN_PROGRESS | `shell.md` 2 |
| 6 | Sahnenin on hamlesi, en önemlisi "Alış Gününü Çekin" | NOT_STARTED | `jury.md` |
| 7 | Sunucu: 1 yıllık küçük grafik verisi, pozisyon başına alternatif | NOT_STARTED | aşağıda |
| 8 | Panel | NOT_STARTED | `dashboard.md` |
| 9 | Portföy ve pencereleri | NOT_STARTED | `portfolio.md` |
| 10 | Piyasa ve hisse sayfası | NOT_STARTED | `market-stock.md` |
| 11 | İzleme listesi, alarmlar, bildirimler | NOT_STARTED | `watch-alerts.md` + `watch-alerts-code/` |
| 12 | Giriş, kayıt, ayarlar, 404 | NOT_STARTED | `account.md` |
| 13 | Ana sayfa | NOT_STARTED | `landing.md` |
| 14 | Bağımsız denetim ve son kontroller | NOT_STARTED | `system.md` |
| 15 | dev-starter'a dersler | NOT_STARTED | aşağıda |

### 2. Karşılaştır'dan kalan
- **Önce bu:** makine çok yüklüyken 1440 px'te iki kez dağ çizilmedi, güneş yatay bir şerit gibi uzadı (tuval yanlış
  boyutta kalmış gibi). Sonraki 8 tam sayfa denemede görülmedi, nedeni bulunmadı. Yer: `scene/RidgeScene.tsx`, `draw` ve `ResizeObserver`.
- Yeni yazıldı, tarayıcıda tek tek denenmedi: parmakla okuma, hata durumları ("Başka Hisse Seçin", "Dönemi Değiştir"),
  satış günü seçilmiş cümle, Tutar ↔ Adet çevrimi, "Kaydedildi", paylaşım penceresi, paylaşım sayfasında kelime değiştirme.
- "Bağlantıyı Kopyala" gerçek iPhone'da denenmeli (pano, kaydetme sürerken söz verilerek yazılıyor).
- İlk seçicide "Elinizdekiler", telefonda liste satırının tek satır tarihi, beklerken dağ kartının yerini tutması,
  telefonda açıklamanın desenin altına inmesi, noktaların dağla birlikte kayması, `role="status"` özeti.
- Komşular: izleme listesinden "Karşılaştır" `/compare?b=`, çıkışta `keske:last-asked` silinsin.

### 3-5. Ortak parçalarda nerede kalındı
- Çerçevenin yarım hâli çalışan uygulamadan çıkarıldı ve `docs/redesign/frame-wip.patch` içinde duruyor
  (App, main, rota listesi, Bar, SideNav, TabBar, Page, oturum ve ziyaret izi). `git apply` ile başlangıç noktası olur, bitmiş değildir.
- Kodda hazır, henüz kullanılmayan: `ui/land-mark.tsx`, `lib/{month-scale,search-groups,recent-symbols}.ts`, `scene/LandStrip.tsx`, `.page`, `.field`, `.hit` sınıfları.
- `ui/button.tsx` yenilendi; diğer `ui/*` parçaları eski.

### 7. Sunucu
- Yeni dizin yok (Vercel sınırı 12). `GET /api/stocks?action=spark` için `range` (tarihli bir yıl), `api/portfolio` `action=history` için
  pozisyon başına "aynı lirayla altın, dolar, BIST 100" (günün kuruyla).

### 14. Son kontroller
1440/1024/768/390, iki tema: taşma, karşıtlık, renk körlüğü, klavye, azaltılmış hareket, hız, konsol hataları; lint, test, build, `go vet`, `go test`.

### 15. dev-starter
Altın/mürekkep ayrımı, OKLab ile çamursuz karışım, zaman imleci olarak güneş, bütün günlerin deseni, cümlenin arayüz olması;
`machine/brain/taste.md` ret satırı: grafikte kahverengi ve gri-yeşil sevilmedi.

## Sahibine sorulacaklar
- Sonraki tur bitince `main`e alınsın mı?
- dev-starter dalının eski bir commit'inde referans site adları duruyor; silmek geçmişi yeniden yazmayı gerektirir.
