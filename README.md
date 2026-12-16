# Çark Vardiyası

**Kanat:** sandbox/inşa
**Tek cümle:** Aşınan 12 makineyi kasadaki parayla onararak 120 saniye boyunca çalışır tutuyorsun.

## Nasıl oynanır
**Tarayıcıda oyna (kurulumsuz):**
https://htmlpreview.github.io/?https://github.com/MuratKingdom/oyun-rafi/blob/oyun/carkvardiya/index.html
Bu, üçüncü taraf bir görüntüleyicidir; kurulum gerektirmez ama garanti edilmez ve bu link
tarayıcıda elle denenmemiştir.

**Yerelde oynamak istersen:** `oyun-rafi` deposunda `oyun/carkvardiya` dalını seç → Code →
Download ZIP (veya dalı klonla), `index.html` dosyasını herhangi bir modern tarayıcıda aç.
Tek dosya isteyen için `oyun-tek-dosya.html` tek başına çalışır. Kurulum, derleme, sunucu,
internet bağlantısı gerekmez.

## Kontroller
Oyun bir başlangıç ekranıyla açılır; kurallar orada yazar. Oyuncu dokunana / tuşa basana kadar zaman akmaz.
- **Dokunmatik:** başlangıç ekranına dokun → vardiya başlar. Makineye dokun = onar. Bitiş ekranına dokun = yeniden.
- **Klavye/fare:** Boşluk / Enter / tık = başla. Oklar / WASD makine seçer, Boşluk / Enter / E seçili makineyi
  onarır, tık tıklanan makineyi onarır. R: yeniden başlat · M: ses aç/kapat.
- Telefonda (dar, dikey ekran) makineler 3x4 dizilir; ekrandaki ve alttaki yardım metni cihaza göre yazılır.

## Ana mekanik, amaç ve kurallar
12 makine sürekli aşınır (dayanıklılık 100 → 0); aşınma hızı her makinede farklıdır ve zamanla artar.
Çalışan makine dayanıklılığıyla orantılı gelir üretir; gelir hem skora hem kasaya yazılır. Onarım
makineyi 100'e çıkarır ve eksik dayanıklılık başına 0,17 para harcar (yarı aşınmış makine 9); tamamen bozulmuş
makineyi onarmak ek 6 ücretlidir. Her kartta onarım bedeli ve sol üstte aşınma hızı (●○○ yavaş … ●●● hızlı)
yazar. Para 12 makinenin hepsine yetmez: hızlı aşınanları feda edip ucuz olanları ayakta tutmak gerekir.
Aynı anda 6'dan az makine çalışırsa vardiya biter (sebep ekranda yazar). Çalışan çark dayanıklılığıyla orantılı
hızda döner; %25'in altındaki makine yanıp söner. Denge sayıları `logic.js` başındaki `CFG` nesnesindedir. 120 saniye dayanırsan kazanırsın.
Skor toplam kazanılan gelirdir. En yüksek skor `localStorage`'da tutulur.

## NE ÇALIŞIYOR
- Başlangıç ekranı: başlamadan zaman akmaz; ilk dokunuş yalnızca başlatır (kanıt: T5, T6, T5e, T5f)
- Aşınma, gelir, onarım maliyeti ve kasa (kanıt: T1, T3, T5c, T9)
- Kayıp koşulu ve sebep gösterimi: boşta bırakılınca ~30 sn'de biter, eşik 6 çalışan makine (kanıt: T2, T8)
- Para gerçek bir kısıt: her makineyi onarmaya çalışan bot 5 seed'in en az 4'ünde batıp kaybediyor, en yavaş aşınan
  8 makineyi tutan bot 3 seed'de kazanıyor (kanıt: T7, T3). 20 seed'lik simülasyonda 0,75 sn tempolu "hepsini onar"
  1/20, "●●● makineleri feda et" 18/20 kazandı
- Temiz yeniden başlatma (kanıt: T4, T5d)
- Canvas çizim + skor/kasa/süre/rekor göstergesi (kanıt: T5b, W3)

## NE EKSİK / İSKELE
- Denge botlarla ve Chromium'da betikli dokunuşlarla ayarlandı; bir insan oynamadı
- Dokunmatik yalnızca Chromium dokunmatik öykünmesinde denendi, gerçek telefonda değil
- Makine yükseltme/yeni bina yok, görsel çeşitlilik minimal
- Ses yalnızca basit tonlar

## Doğrulama durumu
node --check tüm JS dosyalarında çıkış 0; `node test.js` T1–T9 PASS; `node test-dom.js` T5a–T5f PASS.
`oyun-tek-dosya.html` Playwright/Chromium ile 393x852 (dokunmatik) ve 1280x800'de gerçek dokunuş/tıklamayla
oynandı; konsol hatası yok. Bir insan tarafından elle oynanmadı.

## Varlıklar ve telif
Tüm görseller Canvas ile, sesler WebAudio ile kod içinde üretilmiştir. Dış varlık, dış font,
CDN bağımlılığı yoktur. Bu oyun hiçbir tescilli oyunun klonu değildir; onarım/aşınma dengesi
mekaniğinden esinlenilmiştir.

## Bilinen sınır
`file://` altında en yüksek skor kaydı bazı tarayıcılarda çalışmayabilir; oyun yine oynanır.

## Geliştirmek isteyen için ilk adım
`logic.js` başındaki `CFG` nesnesinde (`COST_PER_DUR`, `MIN_WORKING`, `WEAR_BASE`, `WEAR_GROWTH`) değerleri değiştirip insan oynanışına göre dengele.
