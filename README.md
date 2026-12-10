# Kanal Payı

**Kanat:** sandbox/inşa
**Tek cümle:** Tek bir kaynaktan kanal çekip tarlaları suluyorsun; her kanal karesi suyu sızdırdığı ve kaynak kuruduğu için ağı kısa tutup on sezon boyunca vergiyi ödemeye çalışıyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/kanal-payi/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/kanal-payi` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
- Oklar / WASD: imleci bir kare taşı
- 1: kanal aracı · 2: tarla aracı · Tab veya Q: araç değiştir
- Boşluk / Enter / X: imleçteki boş kareye seçili aracı yerleştir
- E / Backspace / Delete: imleçteki kanalı veya tarlayı kaldır (para iade edilmez)
- R: yeniden başla (oyun bitince Boşluk veya tıklama da yeniden başlatır)
- M: sesi aç/kapat
- Fare/dokunma: ızgarada bir kareye tıklamak seçili aracı oraya koyar; alttaki iki düğme aracı seçer

## Ana mekanik, amaç ve kurallar
- 10x7 arazinin sol kenarında bir su kaynağı var; 9 kaya kare rastgele (seed) yerleşir, kayaya bir şey konmaz.
- Kanal 3 akçe, tarla 6 akçe. Başlangıçta 20 akçe.
- Su, kaynaktan dört yönlü bitişik kanallar boyunca yayılır. Kaynağa veya ıslak bir kanala bitişik tarla ıslaktır.
- Kaynak akışı 6 birimdir; 4. sezondan itibaren her sezon 0,4 azalır. Her ıslak kanal karesi 0,25 birim sızdırır.
- Her ıslak tarla 1 birim su ister. Su yetmezse bütün ıslak tarlalar eşit payla sulanır (verim = akış / tarla, en fazla %100).
- Islak tarla saniyede 0,6 × verim akçe üretir. Saat ilk yerleştirmeyle başlar.
- Her sezon 20 saniyedir; sonunda 6 + 5 × sezon akçe vergi düşülür. Ödenemezse oyun biter ("Vergi ödenemedi").
- 10. sezonun vergisi ödenirse kazanılır.
- Skor = toplam hasat (kazanınca kalan akçe eklenir). En yüksek skor tarayıcıda saklanır.

## NE ÇALIŞIYOR
- Kanal ağı üzerinden su yayılımı, sızıntı ve tarla payı hesabı (kanıt: T1, T3b)
- Vergi ödenemeyince kayıp ve sebebin yazılması (kanıt: T2)
- Doğru oynanışta hasat/skor artışı ve sezon geçişi (kanıt: T3)
- Aynı seed ile temiz yeniden başlatma, R tuşu (kanıt: T4, T4b, T5d)
- Sayfa yükleniyor, çiziyor, klavye girdisi bağlı (kanıt: T5a–T5c; headless Chromium'da `file://` ile index.html ve oyun-tek-dosya.html açıldı, konsol hatası ve harici istek 0)

## NE EKSİK / İSKELE
- Zorluk dengesi yalnızca basit bir açgözlü botla denendi (8 seed'in hepsinde kazandı); insan oynanışında dengesi bilinmiyor.
- Kaldırılan kanal/tarla için iade yok; geri alma yok.
- Kaynak tek; ikinci kaynak, kuyu kazma, mevsim olayı yok.
- Dokunmatik giriş tıklama ile çalışır ama imleç tuşlarının dokunmatik karşılığı yok (doğrudan kareye dokunulur).

## Doğrulama durumu
`node --check` tüm JS dosyalarında hatasız. `node test.js`: T1, T2, T3, T3b, T4, T4b PASS (çıkış 0).
`node test-dom.js`: T5a–T5d PASS (çıkış 0). Headless Chromium ile otomatik tuş basışlarıyla açıldı; konsol hatası yok.
Oynanabilirliği tarayıcıda elle doğrulanmadı; headless mantık ve yükleme testleri geçti.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; sulama kanalı ağı ile
sınırlı kaynağı paylaştırma mekaniğinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` içinde `computeWater` fonksiyonuna kaynağa uzaklığa göre sızıntı (uzak kanal daha çok sızdırır) ekleyip `test.js` T3b beklentisini buna göre güncelle; ağ şekli daha önemli hale gelir.
