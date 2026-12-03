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
- **Dokunma / fare:** tuvalin sağ yarısına basılı tut = hızlan, sol yarısına = yavaşla
- **R** (veya oyun bitince Boşluk / tıklama): yeniden başla
- **M:** sesi aç/kapat

## Ana mekanik, amaç ve kurallar
- Gemi merkezdeki yıldızın ters-kare çekiminde serbestçe döner; dümen yok, yalnızca hız
  yönünde ileri/geri itki var. Mavi noktalar itkisiz gelecek 6 saniyelik yolu gösterir.
- Yeşil halkaya değmek 1 işarettir: yakıt eklenir (32'den başlayıp 14'e kadar azalır) ve yeni
  işaret yıldızın başka bir yanında, farklı bir yarıçapta çıkar.
- İlk itkiden sonra yakıt saniyede 4 azalır, itki sırasında ek 15/sn harcanır.
- **Kayıp:** "Yıldıza düştün" (yıldıza çarpma), "Yörüngeden koptun: uzaya savruldun" (kesikli
  kırmızı sınırı aşma), "Yakıt bitti".
- **Kazanç:** 15 işaret. Skor = toplanan işaret; rekor `localStorage`'da tutulur.
- Her yeniden başlatma yeni bir tohumla farklı işaret dizisi üretir.

## NE ÇALIŞIYOR
- Ters-kare çekimli yörünge, hız yönünde itki/fren, yakıt tüketimi (kanıt: T1, T5c)
- Üç kayıp sebebi ve ekranda yazılması; boşta kalan oyuncu ~25 sn'de yakıtsız kalır (kanıt: T2, T2b, T2c, W4, tarayıcı)
- İleri simülasyonla oynayan bot 8 seed'in hepsinde işaret topluyor (4–15), 4'ünde 15'e ulaşıp kazanıyor (kanıt: T3)
- Tek tuşla temiz yeniden başlatma (kanıt: T4, T5d, tarayıcı)
- Canvas çizim, skor/yakıt/rekor göstergesi, tahmini yol, dokunmayla itki (kanıt: T5b, T5e, W3, headless Chromium ekran görüntüsü)

## NE EKSİK / İSKELE
- İnsan oynanışına göre denge ayarlanmadı (itki, yakıt ve işaret yarıçapı bot simülasyonuyla seçildi)
- Dokunma kontrolü kodda var, gerçek dokunmatik cihazda denenmedi; ayrı mobil buton görseli yok
- Tek çekim merkezi; ikinci gezegen, engel veya hareketli işaret yok
- Ses ve parçacıklar duyulup görülerek denenmedi

## Doğrulama durumu
- `node --check`: 6 JS dosyası, çıkış kodu 0
- `node test.js`: T1, T2, T2b, T2c, T3, T4, T4b PASS (çıkış 0)
- `node test-dom.js`: T5a–T5e PASS (çıkış 0)
- Headless Chromium (Playwright) ile `index.html` ve `oyun-tek-dosya.html` `file://` üzerinden açıldı;
  Boşluk itki verdi, ↓ basılı tutulunca "Yakıt bitti" ekranı çıktı, R yeniden başlattı; konsol hatası 0, dış istek 0.

Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; genel "Kepler yörüngesi
ve hız yönünde itkiyle yörünge değiştirme" fizik fikrinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `C.THRUST`, `C.DRAIN`/`C.BURN` ve `placeBeacon()`'daki yarıçap aralığını insan
oynanışına göre dengele; ardından `physics()`'e ikinci bir küçük çekim merkezi ekle.
