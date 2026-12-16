# Nöbet Ocağı

**Kanat:** sandbox/inşa
**Tek cümle:** Gündüz odun ve yiyecek toplayıp, geceleri tükenen stokla ateşi ve köyü sekiz gece boyunca ayakta tutuyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/nobetocagi/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcada elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/nobetocagi` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- Açılışta oyun bekler: kural ekranda yazar, gün akmaz. İlk girdi başlatır (Boşluk yalnızca başlatır; ← / → / dokunuş başlatır ve o tarafı seçer).
- Sol ok / A / 1 → toplayıcı ormana gider (odun)
- Sağ ok / D / 2 → toplayıcı tarlaya gider (yiyecek)
- Boşluk / Enter → hedefi değiştir (bitiş ekranında 0,3 sn sonra yeniden başlat)
- Ekranın sol yarısına dokun → odun, sağ yarısına → yiyecek (canvas dışındaki boş alan da sayılır; bitiş ekranında yeniden başlat). Ormanın ve tarlanın altında "ODUN ← dokun" / "dokun → YİYECEK" yazar; dokunmatik olmayan cihazda tuş adları yazar.
- R → yeniden başla · M → sesi aç/kapat

## Ana mekanik, amaç ve kurallar
Gündüz 12 sn sürer; tek toplayıcın aynı anda yalnızca bir yerde çalışır, yer değiştirmek 1 sn yürüme
kaybettirir. Stok en fazla 30'dur (odun 2,8/sn, yiyecek 2,0/sn toplanır). Gece 6 sn sürer: ateş sürekli odun yakır (üstteki çizgi gecenin
gereksinimi; gece soğuğuna göre x1.00 / 1.15 / 1.30 gündüzden bellidir), odun biterse ateş söner. Gece tam ihtiyaç kadar odun yakar: çizgiye kadar odunun varsa ateş sabaha kadar yanar.
Sol tarafta orman, ortada köy (iki kulübe ve ateş), sağda ekin tarlası çizilidir.
Sabah yiyecek payı düşülür; yetmezse köy aç kalır. Gece sonunda ihtiyaç her gece artar.
Sekiz geceyi atlatırsan kazanırsın. Skor = tamamlanan gece × 10; rekor tarayıcıda saklanır.

## NE ÇALIŞIYOR
- Toplama, hedef değiştirme/yürüme gecikmesi, stok sınırı (kanıt: T1, T5c)
- Odun/yiyecek bitince iki ayrı kayıp sebebi ekranda: "Ateş söndü: odun bitti", "Yiyecek yetmedi: sabah aç kalındı" (kanıt: T2, T2b)
- Gereksinimi bilen bot 3 seed'de sekiz geceyi bitiriyor, yani kazanç erişilebilir (kanıt: T3)
- Tek tuşla temiz yeniden başlatma (kanıt: T4, T5d)
- Başlamadan hiçbir şey işlemez; ilk girdi başlatır (kanıt: T6, T7, T5e; tarayıcıda 5 sn beklendi, durum "ready")
- Gece kayan nokta yüzünden fazladan odun yakmaz (kanıt: T8; eskiden tam ihtiyaç kadar odunla "Ateş söndü" oluyordu)
- Kısa gündüzde karar önemli: gereksinime bakan bot 50/50 seed kazanır, her gün yarı yarıya bölen 44/50 (kanıt: T9). Bir oyun ~2,3 dk (eskiden ~4,5)
- Telefonda (393x852) canvas yazıları ~12 CSS px ve üstü; dokunuşla 8 gece kazanıldı (Playwright dokunmatik bağlam)
- Canvas çizimi, skor/rekor, stok çubukları, `M` ile ses kapatma (kanıt: T5b, grep W3, Chromium'da `file://` açılışı, konsol hatası 0)

## NE EKSİK / İSKELE
- İnsan oynanışına göre zorluk dengesi yalnızca simülasyonla ayarlandı; gerçek oyuncuyla denenmedi
- Ayrı mobil buton düzeni yok; sol/sağ yarı dokunuşu Playwright'ta denendi, gerçek telefonda denenmedi
- Telefonda dikey ekranda canvas 16:10 kaldığı için altta boş alan var (o alana dokunmak da çalışır)
- Gece hâlâ pasif (6 sn izleme)
- Tek toplayıcı, tek bina; yükseltme veya yeni kaynak yok
- Görsel çeşitlilik minimal

## Doğrulama durumu
`node --check` tüm JS dosyalarında çıkış 0. `node test.js`: 9/9 PASS (T1–T4, T2b, T6–T9). `node test-dom.js`: 5/5 PASS (T5a–T5e).
Ağ/`file://` ve telif taramaları: 0 eşleşme. Headless Chromium ile `file://` açıldı, ok tuşuyla hedef değişti, konsol hatası 0.
Oynanabilirliği tarayıcada elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; gece-gündüz döngüsünde
stok tüketen üs fikrinden genel düzeyde esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içindeki `nightWood()` / `nightFood()` formüllerini ve `C` sabitlerini insan oynanışına göre dengele veya `step()`'e ikinci bir toplayıcı ekle.
