# Halka Dışı

**Kanat:** arcade/fizik
**Tek cümle:** Dairesel bir platformda diskini sürüp kütleleri farklı rakip diskleri çarparak halkanın dışına itiyorsun; sen düşersen oyun biter.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/halkadisi/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/halkadisi` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
Oyun bir başlangıç ekranıyla açılır; kurallar orada yazar. Oyuncu dokunana / tuşa basana kadar hiçbir şey
ilerlemez. Başladıktan sonra 2 sn'lik "Hazır…" sayımında rakipler hareket etmez (kontrolleri dene).
- **Dokunmatik:** parmağını basılı tutup sürükle = disk o noktaya doğru hızlanır. **HAMLE** düğmesi (alt panel,
  sağda) ya da sürüklerken **ikinci parmakla** ekrana dokunmak = hamle. Bitiş ekranına dokun = yeniden.
- **Klavye/fare:** Ok tuşları / WASD diski o yöne hızlandırır (kayar, hemen durmaz). Boşluk: hamle — o anki yönde
  ani hız patlaması (1 sn bekleme; diskin çevresindeki halka dolunca hazır). Fare basılı tut: o noktaya hızlan.
  R: yeniden başla (bitiş ekranında Boşluk, Enter veya tıklama da başlatır) · M: ses aç/kapat.
- Alt paneldeki ve sayfadaki yardım metni cihaza göre (dokunmatik / klavye) yazılır.

## Ana mekanik, amaç ve kurallar
Mavi disk sensin. Rakip diskler sana doğru hızlanır ve seni itmeye çalışır. Çarpışmalar kütleye
göre esnek hesaplanır: sarı (hafif) kolay savrulur, turuncu (orta), mor (ağır) zor kıpırdar ve seni
geri iter. Sert darbe alan rakip 0,6 sn sersemler (çevresinde beyaz yay) ve o sürede itilmeye açıktır.
Merkezi halkanın dışına çıkan rakip düşer: dalga numarası × 10 puan. Dalgadaki herkes düşünce
dalga × 25 bonus ve sıradaki dalga gelir (2'den 7'ye kadar rakip, ağır rakip oranı artar).
Senin merkezin kırmızı kenarı geçerse oyun biter ("Halkanın dışına düştün (dalga n)").
8 dalgayı temizlersen kazanırsın. Rekor `localStorage`'da tutulur.

## NE ÇALIŞIYOR
- Başlangıç ekranı ve 2 sn "Hazır…" sayımı: başlamadan zaman akmaz; sayımda rakipler durur (kanıt: T6, T7, T5e, T5f)
- Dokunmatik hamle: HAMLE düğmesi ve ikinci parmak (kanıt: T5g, T5h, T8; Playwright dokunmatik öykünmesinde
  70 sn'de dalga 4, 470 puan — düzeltmeden önce aynı stratejiyle 0 puan, dalga 1)
- Ataletli hareket, hamle, kütleye göre esnek çarpışma, rakip takibi ve kenardan kaçınması (kanıt: T1, T5c, tarayıcı)
- Kayıp ve sebebi ekranda; sağa basılı tutan veya boşta bekleyen oyuncu dalga 1'de düşüyor (kanıt: T2, T2b, W4, tarayıcı)
- Rakibi merkezin karşı tarafından iten bot 12 seed'in hepsinde puan topluyor, 5'inde 8 dalgayı bitirip kazanıyor (kanıt: T3, T3b)
- Tek tuşla temiz yeniden başlatma (kanıt: T4, T4b, T5d, tarayıcı)
- Canvas çizimi, skor/dalga/rekor göstergesi, hamle bekleme halkası, sersemleme yayı, parçacık ve ekran sarsıntısı (kanıt: T5b, W3, headless Chromium ekran görüntüsü)

## NE EKSİK / İSKELE
- İnsan oynanışına göre denge ayarlanmadı; rakip ivmeleri ve sersemleme süresi yalnızca bot simülasyonuyla seçildi (bot 30 seed'de ortalama 7. dalgaya ulaşıyor, 6'sında kazanıyor).
- Dokunmatik yalnızca Chromium dokunmatik öykünmesinde (CDP çoklu dokunuş) denendi, gerçek telefonda değil.
- Platform küçülmüyor, engel/güçlendirme yok; tek arena.
- Görsel çeşitlilik minimal (düz renkli diskler).

## Doğrulama durumu
Koşulan kontroller: `node --check` (tüm JS, çıkış 0), `node test.js` (T1–T4 + T2b, T3b, T4b, T6–T8 PASS, çıkış 0),
`node test-dom.js` (T5a–T5h PASS, çıkış 0), ağ/`file://` taraması, telif taraması, referans bütünlüğü,
`node build-single.js`. Ayrıca headless Chromium (Playwright) ile `index.html` ve `oyun-tek-dosya.html`
`file://` üzerinden açıldı; otomatik girdiyle ok tuşu + Boşluk hareket/hamle yaptı, sağa basılı tutunca
kayıp ekranı çıktı, R ile yeniden başladı, fare basılı tutunca disk imlece hareket etti; konsol hatası 0, dış istek 0.
Denetim düzeltmelerinden sonra `oyun-tek-dosya.html` 393x852 (dokunmatik) ve 1280x800'de yeniden oynandı; konsol
hatası 0. Bir insan tarafından elle oynanmadı.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; genel "halkadan dışarı itme"
güreş fikrinden ve kütleli esnek çarpışma fiziğinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `KINDS` ivmelerini ve `C.STUN_T`/`C.DASH_CD` değerlerini insan oynanışına göre dengele,
ya da `startWave()`'e her dalgada `C.R`'yi birkaç piksel küçülten bir halka daraltması ekle.
