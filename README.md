# Yangın Kuşağı

**Kanat:** sandbox/inşa (kaynak yönetimi; kısıtlı alanda odun ekonomisi)
**Tek cümle:** Her dalgada kırmızı işaretli ağaç tutuşur; ağaç keserek yangın kuşağı açar, odunla yanan kareyi söndürür, 8 yangın boyunca ormanı 14 ağacın üstünde tutarsın.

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
- Oklar / WASD → imleci bir kare taşır
- Boşluk / Enter / X → imlecin altındaki ağacı keser (+1 odun); yanan kareyse 2 odun harcayıp söndürür
- Fare/dokunma → o kareye gider ve aynı eylemi yapar
- R / Boşluk / dokunma → kayıp veya kazanç ekranında yeniden başlat
- M → sesi aç/kapat

## Ana mekanik, amaç ve kurallar
10x8 ormanda her dalga: hazırlık (6 sn) → uyarı (3,5 sn, tutuşacak ağaçlar kırmızı çerçeveli) → yangın.
Yanan kare komşu ağaçlara %85 ihtimalle yayılır; yayılma hızı dalgayla artar; tutuşan nokta sayısı 1→4 olur.
Kesilen kare yangını durdurur ama ağaç kaybedersin; odun yalnızca söndürmede kullanılır.
Her yangından sonra 3 ağaç yeniden büyür ve +1 odun gelir. Skor = her yangın sonunda kalan ağaç sayısı toplamı.
Ağaç sayısı 14'ün altına inerse kaybedersin (sebep ekranda yazar); 8. yangını atlatırsan kazanırsın.

## NE ÇALIŞIYOR
- Mantık: ilerleme, kayıp sebebi, kazanç, temiz yeniden başlatma (kanıt: T1, T2, T3, T4, T4b)
- Boşta bırakılan oyun 10 seed'in 10'unda kaybediyor (kanıt: T2b)
- Yükleme, çizim, tuş girdisi ve R ile yeniden başlatma sahte DOM altında bağlı (kanıt: T5a–T5d)
- Sözdizimi ve harici istek/telif taramaları temiz (kanıt: node --check, grep)

## NE EKSİK / İSKELE
- Zorluk dengesi yalnızca ışınlanan imleçli bir botla ölçüldü (10/10 kazandı); insan oyuncu için zorluk ölçülmedi, muhtemelen daha zor
- İmleç tuş basılı tutmayla tekrarlamaz; her kare için ayrı basış gerekir (fare/dokunma bunu aşar)
- Ses ve parçacıklar yalnızca kodla yazıldı, duyularak/görülerek denenmedi
- Seviye/harita çeşitliliği yok; yalnızca tohuma göre ağaç dağılımı değişir

## Doğrulama durumu
node --check hepsi 0; test.js ve test-dom.js çıkış kodu 0.
Headless Chromium ile file:// üzerinden açıldı, bir tuş basışı gönderildi, konsol hatası çıkmadı; ekran görüntüsünde 10x8 orman çizildiği görüldü.
Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; kısıtlı kaynakla
hayatta kalma/ekonomi ve yayılma (hücresel yangın) mekaniklerinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içinde `step()` yangın bölümüne rüzgâr yönü ekle (yayılma olasılığını komşu yönüne göre değiştir), `render.js`'e ok göstergesi çiz.
