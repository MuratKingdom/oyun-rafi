# Yangın Kuşağı

**Kanat:** sandbox/inşa (kaynak yönetimi; kısıtlı alanda kova ekonomisi)
**Tek cümle:** Her dalgada kırmızı işaretli ağaç tutuşur; çevresindeki ağaçları keserek yangın kuşağı açar, az sayıdaki kovayla yanan kareyi söndürür, 8 yangın boyunca ormanı 14 ağacın üstünde tutarsın.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/yangin-kusagi/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/yangin-kusagi` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- Oyun açılışta bekler: kuralların yazdığı başlangıç ekranında **dokun / tıkla / Boşluk** ile başlar (başlamadan süre akmaz)
- Dokunma / fare → o kareye gider ve eylemi yapar: ağaçsa keser, yanıyorsa 1 kova döküp söndürür
- Oklar / WASD → imleci bir kare taşır; basılı tutunca imleç kayar
- Boşluk / Enter / X → imlecin altındaki kareye aynı eylem
- R / Boşluk / dokunma → kayıp veya kazanç ekranında yeniden başlat
- M → sesi aç/kapat
- Ekrandaki yardım satırı cihaza göre değişir: dokunmatikte "dokun", klavye/farede "tıkla / Boşluk" der

## Ana mekanik, amaç ve kurallar
10x8 ormanda her dalga: hazırlık (ilkinde 9 sn, sonra 6 sn) → uyarı (3,5 sn, tutuşacak ağaçlar kırmızı çerçeveli) → yangın.
Yanan kare komşu ağaçlara %85 ihtimalle yayılır; yayılma hızı dalgayla artar; tutuşan nokta sayısı 1→4 olur.
**Asıl fikir:** uyarı süresinde kırmızı ağacın çevresindeki ağaçları kes; ateş kesilmiş boşluğu geçemez. Kesmek ağaç kaybettirir, kaynak vermez.
**Kova:** yanan kareyi söndürmenin tek yolu (1 kova). Oyun 2 kovayla başlar, her yangından sonra +1 kova gelir. Kova yokken yanan kareye dokunursan ekranda "Kova yok!" uyarısı çıkar.
Her yangından sonra 3 ağaç yeniden büyür. Skor = her yangın sonunda kalan ağaç sayısı toplamı.
Ağaç sayısı 14'ün altına inerse kaybedersin (sebep ekranda yazar); 8. yangını atlatırsan kazanırsın.
Kural ekranda üç yerde yazar: başlangıç ekranı, oyun alanının altındaki aşamaya göre değişen ipucu şeridi ("Kırmızı ağacın çevresini kes: ateş boşluğu geçemez") ve sayfa altındaki yardım satırı.
Ayarlar `logic.js` başındadır: `START_BUCKETS`, `BUCKETS_PER_WAVE`, `DOUSE_COST`, `REPEAT_DELAY`, `REPEAT_EVERY`.

## NE ÇALIŞIYOR
- Mantık: ilerleme, kayıp sebebi, kazanç, temiz yeniden başlatma (kanıt: T1, T2, T3, T4, T4b)
- Başlamadan önce zaman akmaz; ilk dokunuş yalnızca başlatır, ağaç kesmez (kanıt: T0, T0b, T5e, T5f)
- Kova ekonomisi: kesmek kova vermez, söndürmek 1 kova harcar, kova yokken uyarı çıkar (kanıt: T6a–T6c)
- Tuş basılı tutulunca imleç kayar (kanıt: T7; tarayıcıda 0,8 sn sol ok imleci 5→0 götürdü)
- Boşta bırakılan oyun 10 seed'in 10'unda kaybediyor (T2b); yalnızca yanan kareye tıklayan acemi 10/10 kaybediyor (T2c); kuşak açıp söndüren bot 10/10 kazanıyor (T3)
- Yükleme, çizim, dokunuşla başlatma, tuş girdisi ve R ile yeniden başlatma sahte DOM altında bağlı (kanıt: T5a–T5f)
- Chromium'da 393x852 dokunmatik ve 1280x800'de konsol hatasız; dokunmayla kuralı bilen oyun 8/8 dalgayı kazandı

## NE EKSİK / İSKELE
- Zorluk dengesi botlarla ve betikli tarayıcı oyunuyla ölçüldü; gerçek insan oyuncuyla ölçülmedi
- Tarayıcıda 150 ms tepkiyle yalnız söndüren betik 8. dalgaya kadar dayandı (18 ağaçla, sınırda); kuşak açan strateji 25 ağaçla kazandı. Mantık testinde acemi 10/10 kaybediyor; fark gerçek tepki süresine bağlı
- Gerçek telefonda denenmedi (Playwright mobil öykünmesi)
- Ses ve parçacıklar yalnızca kodla yazıldı, duyularak/görülerek denenmedi
- Seviye/harita çeşitliliği yok; yalnızca tohuma göre ağaç dağılımı değişir

## Doğrulama durumu
node --check hepsi 0; test.js (14/14) ve test-dom.js (6/6) çıkış kodu 0.
Headless Chromium ile file:// üzerinden 393x852 (dokunmatik) ve 1280x800'de açıldı; konsol hatası yok. Dokunma ve klavye/fareyle gerçek girdiyle oynandı (betikli).

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; kısıtlı kaynakla
hayatta kalma/ekonomi ve yayılma (hücresel yangın) mekaniklerinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içinde `step()` yangın bölümüne rüzgâr yönü ekle (yayılma olasılığını komşu yönüne göre değiştir), `render.js`'e ok göstergesi çiz.
