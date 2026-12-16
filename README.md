# Tek Atış

**Kanat:** arcade/fizik
**Tek cümle:** Topu açı ve güç ayarlayıp tek denemede yere inen bir hedefe atıyorsun; rüzgâr ve duvar araya girer, ıskalarsan oyun biter.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/tekatis/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/tekatis` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- Yukarı/Aşağı ok (veya W/S): açı
- Sol/Sağ ok (veya A/D): güç
- Boşluk / Enter: ateş
- Dokunma / fare: ekranın herhangi bir yerinden **sürükle ve bırak**. Sürükleme yönü açı, uzunluğu güç olur
  (200 CSS px'te tam güç); yörünge önizlemesi sürüklerken güncellenir, bırakınca ateşlenir.
  24 px'ten kısa sürükleme ya da tek dokunuş **ateş etmez** (ekranda "kısa dokunuş ateş etmez" uyarısı çıkar).
- Ekrandaki ipucu cihaza göre değişir: dokunmatikte sürükle-bırak, klavyede ok tuşları anlatılır
- R: yeniden başla (bitiş ekranında boşluk veya dokunuş da başlatır) · M: ses aç/kapat

## Ana mekanik, amaç ve kurallar
Her seviyede tek atış hakkın var. Top sabit yerçekimiyle uçar; 2. seviyeden itibaren yatay rüzgâr
topu iter, 3. seviyeden itibaren hedefle top arasında bir duvar durur. Top hedef şeridine inerse
100 puan + ortaya yakınlığa göre en çok 50 bonus alırsın ve sonraki seviyeye geçersin; hedef her
seviyede daralır. Önüne düşer, ötesine düşer, duvara çarpar ya da alandan çıkarsan oyun biter; sebep
ekranda yazar. 10 hedefi vurursan kazanırsın.
Noktalı yörünge önizlemesi (rüzgârsız) ilk 2 seviyede 1 sn uzunluğunda (öğretici), sonra 0,35 sn (`C.PREVIEW_*`).
Top ekranın üstünden çıkarsa üst kenarda sarı ok yerini gösterir.
"Tek atış hakkın var: ıskalarsan oyun biter" kuralı ilk hedef vurulana kadar oyun ekranında yazar.
Dikey telefonda canvas'ın altına bilgi paneli eklenir (açı, güç, rüzgâr, kural, kontrol); yazılar en az ~12,5 CSS px. Rekor `localStorage`'da tutulur; her oyun yeni seed ile başlar.

## NE ÇALIŞIYOR
- Açı/güç ayarı, atış, rüzgârlı yörünge, iniş ve puan (kanıt: T1, T3, T5c)
- Dört kayıp sebebi ekranda: "Hedefin önüne düştü", "Hedefi geçtin", "Duvara çarptın", "Alanın dışına çıktın" (kanıt: T2, T2b, T2c)
- İleri simülasyonla atış bulan bot 3 seed'de 10 hedefi de vuruyor, kazanç erişilebilir (kanıt: T3)
- Tek tuşla temiz yeniden başlatma (kanıt: T4, T5d)
- Canvas çizim, skor/seviye/rekor, klavye girdisi, sürükle-bırak atış (kanıt: T5b, T5c, T5f)
- Tek dokunuş ateş etmez, göreli sürükleme açı/güç verir (kanıt: T7, T7b, T5e, T5f)
- Önizleme ilk 2 seviyede uzun, sonra kısa ve gerçek uçuşla örtüşüyor (kanıt: T6, T6b)
- Chromium'da 393x852 dokunmatik, 852x393 yatay ve 1280x800'de konsol hatası 0; dokunmatik sürükle-bırakla seviye 1–2 vuruldu, tek dokunuş ateşlemedi

## NE EKSİK / İSKELE
- İnsan oynanışına göre zorluk dengesi ayarlanmadı; botun çözümü brute-force bulduğu için seviyelerin insanca vurulabilirliği bilinmiyor
- Sürükle-bırak Playwright dokunma öykünmesiyle denendi, gerçek dokunmatik cihazda denenmedi
- Dikey telefonda oyun alanı genişliğe göre küçük kalıyor (dünya 900x400); yatay çevirmek önerilir
- Hedef/duvar/rüzgâr dışında engel türü yok, can yok (ilk ıska oyunu bitirir)
- Görsel çeşitlilik minimal

## Doğrulama durumu
`node --check` tüm JS dosyalarında çıkış 0. `node test.js`: 10/10 PASS (çıkış 0). `node test-dom.js`: 6/6 PASS (çıkış 0).
Ağ/`file://` ve telif taramaları: 0 eşleşme. Headless Chromium ile `file://` açıldı; telefon (dokunma), yatay telefon ve masaüstünde (klavye/fare) betikli gerçek girdiyle oynandı, konsol hatası 0. Gerçek insanla zorluk ölçülmedi.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; atış açısı + tek deneme
yörünge mekaniğinden genel düzeyde esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `genLevel()` ile `C.G`, `C.PW_MAX` sabitlerini insan oynanışına göre dengele veya `flight()`'a hareketli hedef ekle.
