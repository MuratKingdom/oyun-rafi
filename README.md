# Yörünge Avı

**Kanat:** arcade/fizik
**Tek cümle:** Bir yıldızın çekiminde dönen gemini yalnızca hız yönünde itip frenleyerek yörüngeni değiştiriyor, yakıt bitmeden yeşil işaretlere değiyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/yorunge-avi/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/yorunge-avi` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- **Boşluk / ↑ / W** (basılı tut): hız yönünde it — hızlanırsın, yörüngenin karşı tarafı yükselir
- **↓ / S / Shift** (basılı tut): hızına ters it — yavaşlarsın, yörüngenin karşı tarafı alçalır
- **Dokunma / fare:** tuvalin sağ yarısına basılı tut = hızlan, sol yarısına = yavaşla (dokunmatikte altta "◀ yavaşla / hızlan ▶" etiketleri)
- **R:** oyun sırasında da yeniden başlatır (oyun bitince Boşluk / dokunma / tıklama da)
- Oyun ilk itkiye kadar bekler: gemi döner ama yakıt azalmaz, kaybedilmez; ekranda "Başlamak için…" yazar
- Alt paneldeki yardım ve sayfa altındaki satır cihaza göre değişir (dokunmatik / klavye)
- **M:** sesi aç/kapat

## Ana mekanik, amaç ve kurallar
- Gemi merkezdeki yıldızın ters-kare çekiminde serbestçe döner; dümen yok, yalnızca hız
  yönünde ileri/geri itki var. Mavi noktalar itkisiz gelecek 6 saniyelik yolu gösterir;
  yol kırmızı sınırı aşıyor ya da yıldıza iniyorsa noktalar **kırmızı** olur ve altta "yavaşla!" / "hızlan!" uyarısı çıkar.
- Asıl kural ekranda yazar: hızlanınca yörüngenin karşı tarafı yükselir, yavaşlayınca alçalır.
- İlk işaret öğreticidir: yörüngenin tam karşısında, 22 px dışarıda; tek kısa itkiyle (~0,2 sn) alınır.
- Yeşil halkaya değmek 1 işarettir: yakıt eklenir (32'den başlayıp 14'e kadar azalır) ve yeni
  işaret yıldızın başka bir yanında, farklı bir yarıçapta çıkar.
- İtki ivmesi 30 px/s² (`C.THRUST`, eskiden 70). İlk itkiden sonra yakıt saniyede 1 azalır (`C.DRAIN`, eskiden 4), itki sırasında ek 15/sn harcanır.
- **Kayıp:** "Yıldıza düştün" (yıldıza çarpma), "Yörüngeden koptun: uzaya savruldun" (kesikli
  kırmızı sınırı aşma), "Yakıt bitti".
- **Kazanç:** 15 işaret. Skor = toplanan işaret; rekor `localStorage`'da tutulur.
- Her yeniden başlatma yeni bir tohumla farklı işaret dizisi üretir.

## NE ÇALIŞIYOR
- Ters-kare çekimli yörünge, hız yönünde itki/fren, yakıt tüketimi (kanıt: T1, T5c)
- Üç kayıp sebebi ve ekranda yazılması; bir kez itip boşta kalan oyuncu ~100 sn'de yakıtsız kalır (kanıt: T2, T2b, T2c)
- Başlamadan kaybedilmez, yakıt azalmaz (kanıt: T7); yarım saniyelik itki/fren 2 sn içinde öldürmez (kanıt: T8)
- Öğretici ilk işaret tek kısa itkiyle alınır, itkisiz alınmaz (kanıt: T6; tarayıcıda 0,17 sn sağ dokunuşla alındı)
- İleri simülasyonla oynayan bot 8 seed'de 6–15 işaret, 6/8 kazanç (kanıt: T3); 0,25 sn gecikmeli, 0,2 sn'lik itki dilimleriyle oynayan "insan benzeri" bot 4–15 işaret, 3/8 kazanç (eski ayarla 2–10, 0 kazanç)
- Oyun sırasında ve sonunda R ile temiz yeniden başlatma (kanıt: T4, T5d, T5f, tarayıcı)
- Canvas çizim, skor/yakıt/rekor göstergesi, tahmini yol, dokunmayla itki ve fren (kanıt: T5b, T5e, T5g)
- Chromium'da 393x852 dokunmatik ve 1280x800'de konsol hatası 0; yazılar telefonda ≥12 CSS px

## NE EKSİK / İSKELE
- İnsan oynanışına göre denge ayarlanmadı (itki, yakıt ve işaret yarıçapı bot simülasyonuyla seçildi)
- Dokunma Playwright öykünmesiyle denendi, gerçek dokunmatik cihazda denenmedi
- Acemi 0,8 sn basılı tutarsa ~3,4 sn sonra yine savrulur (eskiden 2 sn); yol kırmızıya döner ve uyarı çıkar, frenle kurtarılabilir
- Tek çekim merkezi; ikinci gezegen, engel veya hareketli işaret yok
- Ses ve parçacıklar duyulup görülerek denenmedi

## Doğrulama durumu
- `node --check`: 6 JS dosyası, çıkış kodu 0
- `node test.js`: 10/10 PASS (çıkış 0)
- `node test-dom.js`: 7/7 PASS (çıkış 0)
- Headless Chromium (Playwright) ile `oyun-tek-dosya.html` `file://` üzerinden 393x852 (dokunmatik) ve 1280x800'de açıldı;
  dokunma ve klavyeyle betikli gerçek girdiyle oynandı, konsol hatası 0. Gerçek insanla zorluk ölçülmedi.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; genel "Kepler yörüngesi
ve hız yönünde itkiyle yörünge değiştirme" fizik fikrinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `C.THRUST`, `C.DRAIN`/`C.BURN` ve `placeBeacon()`'daki yarıçap aralığını insan
oynanışına göre dengele; ardından `physics()`'e ikinci bir küçük çekim merkezi ekle.
