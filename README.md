# Yerçekimi Tüneli

**Kanat:** arcade/fizik
**Tek cümle:** Tek tuşla yerçekimini ters çevirip dar bir tünelde engellerden kaçarak mesafe biriktiriyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/gravtunel/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/gravtunel` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
Oyun bir başlangıç ekranıyla açılır; kurallar orada yazar. İlk dokunuş / tuş yalnızca başlatır, ondan önce küre
hareket etmez ve kaybedilmez.
- **Dokunmatik:** başlamak için dokun; sonra her dokunuş yerçekimini ters çevirir. Kaybettiysen dokun = yeniden.
  Telefonda (dikey ekran) tünel dikey çizilir: küre yukarı ilerler, yerçekimi sola / sağa çeker.
- **Klavye/fare:** Boşluk / Yukarı ok / tık: başla, yerçekimini ters çevir. Kaybettiysen R, Boşluk ya da tık:
  yeniden. **M:** sesi aç/kapat.
- Ekrandaki ve alttaki yardım metni cihaza göre (dokunmatik / klavye) yazılır.

## Ana mekanik, amaç ve kurallar
Küre otomatik olarak sağa doğru ilerler (ekranda sabit x, dünya kayar) ve sabit bir yerçekimi
onu sürekli yukarı ya da aşağı iter (yerçekimi 600, en yüksek düşme hızı 300). Tuşa her bastığında yerçekimi
yönü tersine döner; kürenin yanındaki ok ve parlak duvar çekim yönünü gösterir. **Tavan ve taban güvenlidir:**
küre oraya oturur ve kayar. Tünelin üstünden ve altından uzanan turuncu engellerin arasındaki boşluktan geçmen
gerekir; engele çarparsan oyun biter. İlk engel ~2,7 sn sonra gelir. Skor kat edilen mesafedir (`Mesafe: N`);
mesafe arttıkça hız artar ve boşluklar daralır. En yüksek mesafe (`Rekor`) tarayıcıda saklanır.

## NE ÇALIŞIYOR
- Başlangıç ekranı: başlamadan küre hareket etmez, rekor yazılmaz; ilk dokunuş yalnızca başlatır (kanıt: T6, T7, T5e, T5f)
- Tavan/taban güvenli, küre orada kayar; yalnızca engel öldürür (kanıt: T8, T2)
- Yeniden başlatma rekoru korur ve başlangıç ekranına döner (kanıt: T9, T5d); ilk engel ≥ 2,5 sn sonra (kanıt: T10)
- Yerçekimi flip mekaniği, engel çarpışması ve kayıp sebebi gösterimi (kanıt: T1-T4, T5c, tarayıcı)
- Artan zorluk (hız + daralan boşluk) ve mesafe skoru (kanıt: T1, T3)
- Tek tuşla anında yeniden başlama, aynı seed'den temiz state (kanıt: T4, T5d)
- Canvas çizimi, skor/rekor göstergesi, kayıp ekranı (kanıt: T5b, tarayıcı ekran görüntüsü)
- WebAudio ile flip/çarpma sesleri, `M` ile sessize alma, `localStorage` rekor kaydı (kanıt: kod okuma + tarayıcıda konsol hatası yok)

## NE EKSİK / İSKELE
- Dokunmatik yalnızca Chromium dokunmatik öykünmesinde denendi, gerçek telefonda değil. Telefonda yatay
  tutuşta yatay tünel çizilir (küçük kalır).
- Zorluk botlarla ayarlandı: ileriyi planlayan bot 1–2 dk dayanıyor, yalnızca 0,6 sn ileriyi gören bot 10–15 sn.
  Bir insanın ne kadar dayanacağı ölçülmedi.
- Zorluk eğrisi bir üst sınırda (hız ve minimum boşluk) sabitleniyor; sonsuz artış yok.
- Görsel/ses çeşitliliği minimaldir (tek renk paleti, iki ton).

## Doğrulama durumu
`node --check` tüm dosyalarda temiz. `test.js` (T1-T4, T6-T10) ve `test-dom.js` (T5a-T5f) hepsi PASS,
çıkış kodu 0. Ağ/`file://` taraması ve telif taraması sıfır eşleşme. Ayrıca ortamda bulunan
headless Chromium (Playwright) ile sayfa gerçekten açıldı, konsol hatası 0, boşluk tuşuyla flip
denendi ve çarpışma sonrası kayıp ekranı ekran görüntüsüyle doğrulandı — ama bu otomatik bir
kontroldü; bir insanın elle, uzun süre oynayarak yaptığı bir doğrulama değildir.
Denetim düzeltmelerinden sonra `oyun-tek-dosya.html` 393x852 (dokunmatik, dikey tünel) ve 1280x800'de yeniden
açıldı: başlangıç ekranında 3 sn beklenince hiçbir şey ilerlemedi; gerçek dokunuşlarla oynayan planlı bot 60 sn
boyunca ~1620 m gitti; konsol hatası yok.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; yerçekimi yönünü
değiştirerek dar bir koridordan geçme mekaniğinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `currentGapH` ve `currentSpeed` fonksiyonlarındaki sabitleri değiştirerek
zorluk eğrisini ayarlayabilir veya yeni bir engel tipi (örn. hareketli engel) `spawnObstacle`
fonksiyonuna eklenebilir.
