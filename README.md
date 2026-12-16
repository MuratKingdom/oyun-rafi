# Set Adası

**Kanat:** sandbox/inşa
**Tek cümle:** Her 10 saniyede bir yükselen denize karşı, adadaki kuru karelerin ürettiği kumla kareleri yükseltip köyün çevresine set çekiyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/setadasi/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/setadasi` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- Açılışta oyun bekler: kurallar ekranda yazar, gelgit sayacı akmaz. İlk girdi (Boşluk, ok tuşu, dokunuş) yalnızca başlatır; kare yükseltmez.
- Ok tuşları (veya WASD): seçili kareyi (sarı çerçeve) taşı (hızlı art arda basışlar kaybolmaz)
- Boşluk / Enter: seçili kareyi 1 kum harcayarak 1 birim yükselt
- Fare / dokunuş: tıklanan kareyi seç ve 1 birim yükselt (oynamak için tek başına yeter; dokunmatik cihazda ekrandaki yardım dokunuşa göre yazılır)
- Yükseltme olmazsa üst çubukta sebebi yazar: "Kum yetmiyor: biraz bekle", "Köy karesi yükseltilemez", "Batmış kare yükseltilemez", "Bu kare en yüksekte (15)"
- R: yeniden başla (bitiş ekranında Boşluk, Enter veya tıklama da başlatır)
- M: ses aç/kapat

## Ana mekanik, amaç ve kurallar
11x11'lik ada ızgarasında her karenin bir yüksekliği var (sayı). Her 10 saniyede bir gelgit gelir
ve deniz seviyesi 1 artar. Yüksekliği deniz seviyesine eşit veya altında olan kare, denize **dört
yönden bağlıysa** kalıcı olarak su altında kalır. Yani alçak bir kare, çevresi denizden yüksek bir
setle kapalıysa kuru kalır. Kırmızı çerçeveli kareler sıradaki gelgitte batacak olanlardır.

Bu kural HUD'un üçüncü satırında ve açılış ekranında yazar: "Setle çevrili alçak kare batmaz".

Her kuru kare saniyede 0,05 kum üretir; ada küçüldükçe gelir azalır. Kare yükseltmek 1 kum,
yükseklik tavanı 15. Ortadaki köy karesi (ev çizimi, yükseklik 2) yükseltilemez: korumanın tek yolu
çevresine set çekmektir. Köy su altında kalırsa oyun biter ("Köy sular altında kaldı"). Köy geçinmek için toprağa muhtaç: bir gelgitten
sonra 16'dan az kuru kare kalırsa da oyun biter ("Köy aç kaldı"). HUD "Kuru kare: 30 → gelgitte 25 (en az 16)"
diye sıradaki gelgitten sonra kalacak sayıyı gösterir, sınırın altındaysa kırmızı yazar. Böylece yalnızca köyün
8 komşusunu yükseltmek (9 kare) artık bedava zafer değil; en az yarıçapı 2 olan bir alanı çevirmek gerekir. 12 gelgiti
atlatırsan kazanırsın. Her atlatılan gelgit 10 + o anki kuru kare sayısı kadar puan verir; yani
geniş bir alanı çevirmek daha çok puan ama daha pahalı set demektir. Rekor `localStorage`'da tutulur.

## NE ÇALIŞIYOR
- Gelgit, denize bağlı kareleri bulan su yayılımı, setle çevrili alanın kuru kalması (kanıt: T1, T3)
- Kayıp ve sebebi ekranda: "Köy sular altında kaldı (gelgit n)"; boşta bekleyen oyuncu 3. gelgitte kaybediyor (kanıt: T2, W4, tarayıcı)
- Köy ve su altındaki kare yükseltilemiyor (kanıt: T2b)
- Köyün çevresine Chebyshev yarıçapı 3 olan halkayı yükselten bot 3 seed'de 12 gelgiti bitirip kazanıyor (kanıt: T3)
- Başlamadan hiçbir şey işlemez, ilk dokunuş kare yükseltmez (kanıt: T6, T7, T5e, T5f; tarayıcıda 12 sn beklendi, durum "ready")
- Denge: yalnızca köyün 8 komşusu (yarıçap 1) her seed'de "Köy aç kaldı" ile kaybeder; yarıçap 2 halkası 300/300, yarıçap 3 halkası 228/300 seed kazanır (bot simülasyonu; kanıt: T8)
- Kum yetmeyince ve diğer retlerde sebep ekranda yazar (kanıt: T9, tarayıcı ekran görüntüsü)
- Aynı karede gelen iki ok basışı imleci iki kare taşır (kanıt: T5g)
- Telefonda (393x852) yalnızca dokunuşla 12 gelgit kazanıldı; masaüstünde yalnızca klavyeyle kazanıldı (Playwright)
- Tek tuşla temiz yeniden başlatma (kanıt: T4, T5d, tarayıcı)
- Canvas çizimi, kum/deniz/gelgit/skor/rekor göstergesi, gelgit sayacı çubuğu, sıradaki gelgitte batacak karelerin kırmızı işareti (kanıt: T5b, W3, headless Chromium ekran görüntüsü)
- Ok tuşu + Boşluk ve fare tıklamasıyla kare yükseltme (kanıt: T5c, headless Chromium otomatik girdi)

## NE EKSİK / İSKELE
- İnsan oynanışına göre denge ayarlanmadı; gelir (0,05), gelgit aralığı (10 sn) ve en az kuru kare (16) bot simülasyonuyla seçildi.
- Yüksekliğe göre artan yükseltme maliyeti (ör. `Math.ceil(h / 4)`) denendi ve uygulanmadı: her set sonunda 13'e çıkmak zorunda olduğu için bu maliyet bütün stratejileri aynı oranda vuruyor, küçük halka yine en güvenli kalıyor ya da hiçbir strateji kazanamıyor.
- Dokunuşla yükseltme Playwright'ın dokunmatik bağlamında denendi, gerçek telefonda denenmedi; ayrı mobil buton düzeni yok.
- Yükseltme geri alınamaz, kare alçaltma/yıkma yok.
- Tek kaynak (kum) ve tek bina (set); olay/hava değişkeni yok.
- Görsel çeşitlilik minimal (düz renk kareler, sayı ile yükseklik).

## Doğrulama durumu
Koşulan kontroller: `node --check` (tüm JS, çıkış 0), `node test.js` (9/9 PASS: T1–T4, T2b, T6–T9),
`node test-dom.js` (7/7 PASS: T5a–T5g), ağ/`file://` taraması, telif taraması, referans bütünlüğü,
`node build-single.js`. Ayrıca headless Chromium (Playwright) ile `index.html` ve `oyun-tek-dosya.html`
`file://` üzerinden açıldı; otomatik girdiyle ok tuşu imleci taşıdı, fare tıklaması kareyi yükseltti,
36 sn boşta kalınca kayıp ekranı çıktı, R ile yeniden başladı; konsol hatası 0, dış istek 0.
Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; genel "yükselen suya karşı
set çekme / alan kapatma" mekaniğinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `C.INCOME`, `C.TIDE_T` ve `C.MIN_DRY` değerlerini insan oynanışına göre dengele.
