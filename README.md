# Otlak Dönüşü

**Kanat:** sandbox/inşa
**Tek cümle:** Sürünü altı çayır arasında gezdirip otu tüketmeden koyun satarak sekiz sezon boyunca artan satış kotalarını tutturuyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/otlak/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/otlak` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- `1`–`6` → sürüyü o numaralı çayıra götür (yol 1 sn sürer, yolda sürü yemez)
- Oklar (`←` `→` `↑` `↓`) / `A` `D` `W` → sürüyü komşu çayıra götür
- `S` veya `Boşluk` → bir koyun sat (+1 skor; sürüde en az 1 koyun kalır)
- Fare/dokunma → çayıra tıkla: oraya git · `SAT` düğmesine tıkla: koyun sat
- `R` → yeniden başla (bitiş ekranında `Boşluk`, `Enter` veya tıklama da olur)
- `M` → sesi aç/kapat

## Ana mekanik, amaç ve kurallar
- Her çayırın otu **lojistik** büyür: `dg/dt = 0,22 × g × (1 − g/100)`. Yarı dolu (≈50) çayır en hızlı büyür; çok kısa ya da dolu çayır yavaş büyür.
- Sürü bulunduğu çayırda koyun başına 0,6 ot/sn yer. Ot 30'un altına inerse sürü tam doyamaz, tokluk düşer.
- Bir çayırın otu 2'nin altına inerse **kalıcı çöl** olur, bir daha büyümez.
- Tokluk 70'in üstündeyken sürü kendiliğinden büyür (koyun başına 0,05/sn). Tokluk 0'da her saniye bir koyun ölür.
- Her sezon 30 sn; sezon sonunda o sezonda satılan koyun kotaya (4, 6, 8 … 18) ulaşmazsa oyun biter.
- Kaybetme sebepleri ekrana yazılır: "Sezon kotası tutmadı", "Sürü açlıktan kırıldı", "Bütün çayırlar çöle döndü".
- 8 sezon tamamlanırsa kazanılır; skor = satılan koyun (+ kazanınca kalan sürü). En iyi skor `localStorage`'da tutulur.
- Gerilim: kota için sürü büyümeli, büyük sürü otu hızla bitirir; çayırlar yarı doluyken dönüştürmek gerekir.

## NE ÇALIŞIYOR
- Oyun 10 saniyede ilerliyor, ot ve sürü değişiyor (kanıt: T1)
- Pasif oyuncu sezon kotası yüzünden kaybediyor, sebep yazılıyor (kanıt: T2, T6)
- Tek çayırda aşırı otlatma çayırı çöle çeviriyor (kanıt: T2b)
- Basit bir kural setiyle oynayan bot 4 farklı seed'de 8 sezonu kazanıyor, skor 207 (kanıt: T3)
- Aynı seed aynı başlangıç durumunu veriyor (kanıt: T4)
- Yükleme, çizim, tuş girdisi ve `R` ile yeniden başlatma bağlı (kanıt: T5a–T5e, grep W1–W4)
- `index.html` ve `oyun-tek-dosya.html` headless Chromium'da konsol hatasız açılıyor, `3` + `S` tuşları sürüyü taşıyıp koyun satıyor, sıfır dış istek (kanıt: tarayıcı)

## NE EKSİK / İSKELE
- Mevsim/hava olayı yok; ot büyüme hızı oyun boyunca sabit.
- Kurt, hastalık gibi rastgele olay yok; seed yalnızca başlangıç ot miktarını değiştiriyor.
- Denge yalnızca bot ile denendi; bot 4 seed'de aynı skoru (207) aldı, yani seed farkı oyunu az etkiliyor.
- Ot saplarının çizimi düzenli çapraz çizgiler halinde görünüyor; görsel olarak kaba.
- Başlangıçta ilk tuş `Boşluk` ise bir koyun satılarak oyun başlar.

## Doğrulama durumu
- `node --check` altı JS dosyasında çıkış kodu 0.
- `node test.js`: T1, T2, T2b, T3, T4, T6 PASS, çıkış kodu 0.
- `node test-dom.js`: T5a–T5e PASS, çıkış kodu 0.
- Headless Chromium (Playwright) ile `file://` altında açıldı; konsol hatası yok, dış istek yok; tuş girdisi, kayıp ekranı ve `R` ile yeniden başlatma ekran görüntüleriyle kontrol edildi.
- Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; yenilenen kaynağın
aşırı tüketimi (dönüşümlü otlatma) fikrinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `step()` fonksiyonunda ot büyümesine sezon çarpanı ekle (ör. `CONFIG.regrow`'u
sezon numarasına göre yaz/kış diye değiştir) ki seed ve sezonlar oyunu gerçekten farklılaştırsın.
