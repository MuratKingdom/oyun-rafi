# Bant Hattı

**Kanat:** sandbox/inşa
**Tek cümle:** Soldaki kaynaktan gelen kırmızı ve mavi parçaları, sınırlı sayıda bant ve ayırıcı döşeyerek sağdaki doğru renkli kutulara yönlendiriyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/banthatti/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/banthatti` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
Oyun bir başlangıç ekranıyla açılır; kurallar orada yazar. Oyuncu dokunana / tuşa basana kadar hiçbir şey akmaz.
- **Dokunmatik:** başlangıç ekranına dokun → hazırlık başlar. Hücreye dokun = bant koy, tekrar dokun = yönünü
  çevir (boş → ▶ → ▼ → ◀ → ▲ → ayırıcı → boş). Hazırlıkta ızgaranın altındaki yeşil **▶ Bandı başlat** düğmesi
  bekleme süresini atlar. Bitiş ekranına dokun = yeniden başla.
- **Klavye/fare:** Boşluk / Enter / tık = başla. Ok tuşları (veya WASD) imleci taşır, Boşluk ya da tık imlecin
  altındaki hücreyi çevirir. Enter hazırlığı atlar. R: yeniden başla · M: ses aç/kapat.
- Alt paneldeki yardım metni cihaza göre (dokunmatik / klavye) yazılır.

## Ana mekanik, amaç ve kurallar
Yeşil kaynak hücreden sürekli kırmızı/mavi parça çıkar; parçalar her adımda bulundukları hücrenin okunun
yönünde bir hücre ilerler. Ayırıcı (üst yarısı kırmızı, alt yarısı mavi) gelen parçayı rengine göre
çevirir: kırmızı sola, mavi sağa döner (ilerleme yönüne göre). Boş hücreye, kayaya ya da ızgaranın dışına
giden parça kaybolur; yanlış renkli kutuya giren parça da kayıptır. 3 kayıpta oyun biter ve sebep ekranda yazar.
Toplam 22 bant hakkın var (HUD'da "Bant"). 12 parçayı doğru kutuya ulaştırırsan kazanırsın; skor teslim edilen
parça sayısıdır. Sıradaki 5 parçanın rengi alt panelde baştan görünür (hazırlıkta da). Teslim arttıkça bant hızlanır (adım 0,60 sn'den teslim başına 0,01 sn kısalır) ve 6. teslimden sonra parçalar sıklaşır.
Başlangıç ekranında ayırıcının kuralı kısa bir Türkçe açıklama ve simgeyle gösterilir.
Kaynak, kutular ve kayalar her oyunda yeni bir tohumla değişir. Rekor `localStorage`'da tutulur.

## NE ÇALIŞIYOR
- Başlangıç ekranı: başlamadan zaman akmaz, parça çıkmaz; ilk dokunuş yalnızca başlatır, bant koymaz (kanıt: T8, T9, T5e)
- Dokunmatik "▶ Bandı başlat" düğmesi hazırlığı bitirir (kanıt: T5f; Playwright 393x852 dokunmatik öykünmesinde denendi)
- Sıradaki parça göstergesi gerçek sırayla aynı (kanıt: T10); hedef 12 teslim (kanıt: T11)
- Parça akışı, ok/ayırıcı yönlendirmesi, kutuya teslim ve skor (kanıt: T1, T3, T5c)
- Kayıp sebepleri ekranda: "Parça boşluğa düştü", "Parça bantın dışına düştü", "Yanlış kutu: …" (kanıt: T2, T2b)
- Çözüm bot tarafından 3 seed'de 12 teslimle bitiriliyor, kayalar çözüm yolunu 200 seed'de kesmiyor (kanıt: T3, T7)
- Bant hakkı sınırı ve temiz yeniden başlatma (kanıt: T6, T4, T5d)
- Canvas çizimi, klavye ve tıklama girdisi (kanıt: T5b, T5c, grep W1–W4)

## NE EKSİK / İSKELE
- İnsan oynanışına göre denge ayarlanmadı; 12 sn hazırlığın ve 22 parça hakkının insan için uygun olup olmadığı bilinmiyor
- Dokunmatik: Chromium dokunmatik öykünmesinde baştan sona oynandı, gerçek telefonda denenmedi
- Kırmızı kutu her zaman kaynağın üstünde, mavi altında: tek ayırıcı kırmızıyı hep sola çevirdiği için ızgarada
  ters yerleşim çözülemez. Bu yüzden her oyunun çözüm şablonu aynı; çeşitlilik yalnızca kayalardan geliyor
- Tek bir çözüm şablonu test edildi; tek bir ayırıcıdan başka ara bileşen (köprü, bekletici) yok
- Görsel çeşitlilik minimal

## Doğrulama durumu
Bu klasörde koşulan kontroller: `node --check` (tüm JS), `node test.js` (T1–T4, T2b, T6–T11), `node test-dom.js` (T5a–T5f),
ağ/`file://` taraması, telif taraması, referans bütünlüğü ve `node build-single.js`. Çıktıları koşu raporundadır.
Denetim düzeltmelerinden sonra `oyun-tek-dosya.html` Playwright/Chromium ile 393x852 (dokunmatik) ve 1280x800'de
gerçek dokunuş/tıklamayla baştan sona oynandı (12/12 teslim, konsol hatası yok). Bir insan tarafından elle oynanmadı.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; taşıyıcı bant yönlendirme
bulmacası mekaniğinden genel düzeyde esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `tick()` fonksiyonuna üçüncü bir parça rengi ve ona ait üçüncü bir kutu ekle, ya da `createState()`'teki kaya sayısını ve `MAXT`/`GRACE` sabitlerini insan oynanışına göre dengele.
