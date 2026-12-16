# Sarkaç Atlayışı

**Kanat:** arcade/fizik
**Tek cümle:** Sarkaçtan doğru anda bırakılan topu yeşil platforma indiriyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/sarkac/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/sarkac` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- Açılışta oyun bekler: kural ekranda yazar, süre akmaz. İlk basış (Boşluk / dokunuş) yalnızca oyunu başlatır, topu bırakmaz.
- Boşluk / Yukarı ok / Enter / ekrana tık-dokunuş → topu bırak (kayıp ekranında yeniden başlat)
- Telefonda ekranın herhangi bir yerine dokunmak yeter (canvas dışındaki boş alan da sayılır); ekrandaki yardım yazısı dokunmatik cihazda dokunuşa göre yazılır
- R → kayıptan sonra yeniden başla
- M → sesi aç/kapat (yalnızca klavye; oynamak için gerekmez)

## Ana mekanik, amaç ve kurallar
Top bir ipte sallanır. Bıraktığın anda ipin teğet hızıyla fırlar ve yerçekimiyle uçar. Platformun üstüne inersen +1 puan (platformun orta %30'una inersen +2), top ipe geri takılır ve yeni platform çıkar. Platformlar zamanla daralır ve uzaklaşır. Üstteki mavi çubuk "Süre" etiketli: her atış için 8 sn, kalan saniye yanında yazar; süre yalnızca oyun başladıktan sonra akar. Kayıp sebepleri ekranda yazar: "Süre doldu" (seviye başına 8 sn), "Boşluğa düştün", "Platforma yandan çarptın", "Alanın dışına çıktın". En yüksek skor tarayıcıda saklanır.

## NE ÇALIŞIYOR
- sarkaç fiziği, bırakma, uçuş, iniş ve puan (kanıt: T1, T3, T5c)
- dört kayıp sebebi ekranda (kanıt: T2, T2b, W4)
- bot (ileri simülasyonla bırakma anını bulan) 3 seed'de 30+ puan alıyor, yani platformlar erişilebilir (kanıt: T3)
- tek tuşla temiz yeniden başlatma (kanıt: T4, T5d)
- başlamadan süre akmaz, ilk basış topu bırakmaz (kanıt: T6, T7, T5e, T5c; tarayıcıda 10 sn beklendi, durum "ready", süre 8,0)
- aynı karede basılıp bırakılan hızlı dokunuş kaçmaz (kanıt: T5f; Playwright'ın 0 ms dokunuşuyla bırakma çalıştı)
- telefonda (393x852) canvas içi yazılar en az ~13 CSS px; kural ve "Başlamak için dokun" açılış ekranında
- canvas çizimi, skor/rekor/süre göstergesi (kanıt: T5b, W3, headless Chromium'da açılış ve ekran görüntüsü)

## NE EKSİK / İSKELE
- İnsan oynanışına göre denge ayarlanmadı; bot kusursuz bırakıyor, insan için zorluk bilinmiyor
- Ayrı mobil buton düzeni yok; ekrana dokunma = bırak (Playwright'ın dokunmatik bağlamında denendi, gerçek telefonda denenmedi)
- Telefonda dikey ekranda canvas 16:10 kaldığı için ekranın ortasında bir şerit; üstü ve altı boş
- Kazanma koşulu yok, yalnızca skor
- Görsel çeşitlilik minimal (düz renkler)

## Doğrulama durumu
`node --check` tüm JS dosyaları: geçti. `node test.js`: T1–T7 PASS (7/7). `node test-dom.js`: T5a–T5f PASS (6/6). Ağ/telif taramaları: 0 eşleşme. Headless Chromium ile `file://` üzerinden açıldı, ilk ekranın çizildiği ekran görüntüsünde görüldü.
Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.
`test.js`, `bot.js` dosyasını kullanır.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; klasik sarkaç fiziğinden
esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `genPlatform()` ve `LEVEL_TIME`/`START_ANGLE` sabitlerini insan oynanışına göre dengele veya `step()`'e hareketli platform ekle.
