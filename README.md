# Rüzgâr Katı

**Kanat:** arcade/fizik
**Tek cümle:** Sıcak hava balonunu yalnızca brülörle yükseltip alçaltıyorsun; yatayda seni hangi yüksekliğin rüzgârı taşıyorsa oraya gidiyorsun ve yeşil alana yavaşça inmeye çalışıyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/ruzgar-kati/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/ruzgar-kati` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- **Boşluk / ↑ / W (basılı tut):** brülör — balon ısınır, ısı %50'yi geçince yükselir
- **Fare / dokunma (canvas üzerinde basılı tut):** brülör
- **Bırak:** balon yavaşça soğur, ısı %50'nin altına inince alçalır
- **R:** yeniden başla (oyun bittiğinde Boşluk veya tıklama da yeniden başlatır)
- **M:** sesi aç/kapat

## Ana mekanik, amaç ve kurallar
- Gökyüzü 5 yatay katmana ayrılır; her katmanın rüzgâr yönü ve hızı sol kenarda yazılıdır (← / →).
  Balonun yatay hızı bulunduğu katmanın rüzgârına doğru yaklaşır. Yatay kontrol yoktur:
  doğru yöne gitmek için doğru yüksekliği seçersin.
- Isı gecikmeli çalışır: ısıtma 0,6/sn, soğuma 0,25/sn. Dikey ivme = 120 × (0,5 − ısı).
  Yani frene/gaza önceden basmak gerekir.
- Yeşil alan hedeftir. Yere dikey hız **45 px/sn'nin altında** değersen inersin; üstündeysen
  "Sert indin" ile oyun biter. Sağ üstteki dikey hız göstergesi sarı/kırmızıya döner.
- Hedefe iniş: 100 puan + merkeze yakınlık bonusu (en fazla 50), depo dolar, rüzgârlar yeniden
  karılır, hedef başka yere ve biraz daralarak taşınır, rüzgârlar biraz sertleşir (tavan 40).
- Hedef dışına yumuşak iniş serbesttir; tekrar ısıtıp kalkarsın.
- Yakıt yalnızca brülör yanarken azalır (3,5/sn). Havada biterse balon soğuyup düşer;
  yerde hedef dışında biterse oyun biter.
- Kenarlarda yamaç vardır; balon yamaca yaslanır, dışarı çıkamaz.
- Yere en yakın katman her zaman diğerlerinin yarı hızındadır; her dağılımda iki yönde de
  en az bir katman vardır.
- **8 hedefe inersen kazanırsın.** En yüksek skor `localStorage`'da tutulur.

## NE ÇALIŞIYOR
- Katmanlı rüzgârla sürüklenme, ısı gecikmesi, yakıt tüketimi (kanıt: T1)
- Sert iniş ve yakıt bitmesiyle kayıp, sebebi ekranda yazılı (kanıt: T2, T2b)
- Hedefe iniş, puan, kazanma: test botu 8 seed'in 2'sinde 8/8 hedefle kazandı (kanıt: T3)
- Aynı seed ile temiz başlangıç; her başlangıçta iki yönlü rüzgâr (kanıt: T4, T4b)
- Yükleme, çizim, Boşluk girdisi, R ile yeniden başlatma, pointer dinleyicisi (kanıt: T5a–T5e)
- `index.html` ve `oyun-tek-dosya.html` headless Chromium'da `file://` ile açıldı, konsol hatası 0,
  harici istek 0, Boşluk basılı tutulunca balon kalktı (kanıt: tarayıcı, headless)

## NE EKSİK / İSKELE
- Zorluk dengesi yalnızca botla denendi (20 seed'de 7 galibiyet); insan için zor/kolay olabilir.
- Rüzgâr sabittir; katman içinde esinti, rüzgâr değişimi uyarısı yok.
- Engel (kuş, ağaç, kule) yok; tek kayıp kaynağı iniş hızı ve yakıttır.
- Ses yalnızca kısa prosedürel tonlardan ibaret; müzik yok.

## Doğrulama durumu
- `node --check`: 6 JS dosyası, hepsi çıkış kodu 0.
- `node test.js`: T1, T2, T2b, T3, T4, T4b PASS (çıkış 0).
- `node test-dom.js`: T5a–T5e PASS (çıkış 0).
- Headless Chromium (Playwright) ile iki HTML dosyası açıldı: konsol/sayfa hatası 0, harici istek 0.
- Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; gerçek sıcak hava
balonculuğundaki "yükseklik seçerek rüzgârla yön bulma" fikrinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `rollWinds` fonksiyonuna, her hedeften sonra değil her 15 saniyede bir
tek katmanın yönünü çeviren bir "rüzgâr dönüşü" ekle ve dönüşten 3 sn önce `render.js`'te
o katmanın etiketini yanıp söndür; `test.js` T4b'yi dönüş sonrası için de koştur.
