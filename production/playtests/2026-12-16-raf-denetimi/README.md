# Raf denetimi — 16 Aralık 2026

Sekme Gücü (Bopgate) dışındaki 20 oyun, Claude Code Game Studios çatısının ölçütleriyle denetlendi:
`playtest-report`, `design-review` ve `prototype`'taki devam/döndür/kes kararı.

## Yöntem

Her oyunun `oyun-tek-dosya.html` derlemesi iki boyutta açıldı:
- telefon: 393x852, dokunmatik öykünmeli;
- masaüstü: 1280x800.

Her oyunda şu adımlar izlendi:
1. README okunmadan önce ilk ekrandan bir izlenim yazıldı.
2. Oyun gerçek tuş, fare ve dokunuşlarla 30–180 sn oynandı. Kazanmak da kaybetmek de denendi.
3. `test.js` ve `test-dom.js` çalıştırıldı.

Sınırlar:
- Oyunu insanlar değil betikler oynadı. Zorluk yorumları yön gösterir, ölçüm değildir.
- Gerçek telefonda denenmedi.
- Ses dinlenmedi.

**Hiçbir oyunda test hatası ya da konsol hatası yok. Sorunların hepsi tasarımda ve ekranda anlatımda.**

## Özet tablo

Puan sütunları: Anla = anlaşılırlık, Eğl = eğlence, Tut = tema-mekanik tutarlılığı, Mob = mobil uyum, Cila = cila.

| Oyun (dal) | Rafta mı | Karar | Anla | Eğl | Tut | Mob | Cila | En büyük sorun |
|---|---|---|---|---|---|---|---|---|
| yigindenge | — | **RAFA KOY** | 8 | 6 | 8 | 8 | 6 | Denge payı çubuğunun anlamı yazmıyor; kazanma hedefi yok |
| kancatirmanis | — | **RAFA KOY** | 7 | 6 | 8 | 7 | 6 | Yükselen sis ve telefonda sol/sağ bölgesi ekranda anlatılmıyor |
| ruzgar-kati | — | **RAFA KOY** | 7 | 7 | 9 | 5 | 6 | Telefonda etiketler ~6 px; zor |
| halkadisi | — | DÜZELT | 8 | 6 | 8 | 3 | 7 | Telefonda hamle (dash) yok |
| kivilcimzincir | — | DÜZELT | 8 | 6 | 6 | 8 | 6 | Tek hak; kaybedince en baştan başlıyor |
| komsubahce | — | DÜZELT (küçük) | 6 | 6 | 7 | 7 | 6 | Kuyu ve Kovan simgeleri hiçbir yerde gösterilmiyor |
| setadasi | — | DÜZELT | 6 | 5 | 8 | 7 | 6 | Asıl kural ekranda yok; kaybetmek neredeyse imkânsız |
| tekatis | — | DÜZELT | 7 | 6 | 8 | 3 | 5 | Telefonda her dokunuş anında ateş ediyor; alan çok küçük |
| yorunge-avi | — | DÜZELT | 4 | 4 | 8 | 6 | 7 | İtki çok güçlü; yakıt kendiliğinden azalıyor |
| yangin-kusagi | — | DÜZELT | 3 | 6 | 3 | 7 | 6 | Ateş odunla söndürülüyor ve oyun 0 odunla başlıyor; asıl hamle anlatılmıyor |
| nobetocagi | — | DÜZELT | 6 | 4 | 7 | 4 | 5 | Oyunun çoğu bekleyerek geçiyor |
| kanal-payi | — | DÜZELT | 5 | 3 | 7 | 7 | 5 | Kanal çekmeden, 3 tarlayla bekleyerek kazanılıyor |
| carkvardiya | — | DÜZELT | 7 | 3 | 5 | 7 | 4 | Para anlamsız; köstebek vurmaya dönmüş |
| banthatti | — | DÜZELT | 3 | 4 | 7 | 5 | 5 | Oyunun anahtarı olan ayırıcı hiç anlatılmıyor (5. dokunuşta çıkıyor) |
| sarkac | — | DÜZELT | 3 | 5 | 7 | 3 | 4 | İlk kez gelen oyuncu bekleyince de talimata uyunca da kaybediyor |
| gravtunel | **RAFTA** | DÜZELT ya da KES | 4 | 2 | 3 | 4 | 4 | Açılışta "Kaybettin"; tavana ya da tabana değmek ölüm |
| ambarhesabi | — | **KES** | 6 | 2 | 7 | 6 | 5 | 4 dokunuşla kazanılıyor, kalan süre bekleme |
| kayartas | **RAFTA** | **KES** | 6 | 3 | 4 | 4 | 3 | Tek zamanlama kararı; telefonda okunmuyor |
| sonkuyu | **RAFTA** | **KES** | 3 | 1 | 2 | 6 | 3 | Verilecek karar yok; ilk 30 sn'den sonra yapacak bir şey kalmıyor |
| tohumpayi | **RAFTA** | **KES** | 6 | 2 | 4 | 6 | 4 | Her zaman ekmek doğru; vaat edilen ikilem yok |

**Toplam:** 3 RAFA KOY · 13 DÜZELT · 4 KES (gravtunel düzeltilemezse 5).
Bugün rafta duran 5 oyundan Sekme Gücü dışındaki dördü (gravtunel, kayartas, sonkuyu, tohumpayi) en zayıf grupta.

## Ortak sorunlar (hemen her oyunda)

1. **Başlangıç ekranı yok.** Oyun sayfa açılır açılmaz başlıyor; gravtunel ve sarkac'ta bu yüzden oyuncu hiçbir şey yapmadan kaybediyor.
2. **Ekrandaki yardım yalnızca klavyeyi anlatıyor.** Dokunuş çoğu oyunda çalışıyor ama telefondaki oyuncu bunu ekrandan öğrenemiyor.
3. **Asıl kural README'de kalıyor.** Bant Hattı'nın ayırıcısı, Set Adası'nın set kuralı, Yangın Kuşağı'nın ateş kuşağı ekranda anlatılmıyor.
4. **Telefonda canvas küçülüyor.** Yazılar 6–9 px'e iniyor, ekranın alt yarısı boş kalıyor.
5. **Zorluk yalnızca botla ayarlanmış.** Sonuç iki uçta: pasif zafer (kanal-payi, setadasi, tohumpayi) ya da ilk seviyede düşme (sarkac, kivilcimzincir, kayartas).
6. **Testler dengeyi ölçmüyor.** Hepsi geçiyor, ama "oyuncu oyunu anlıyor mu" ve "kazanmak için karar gerekiyor mu" sorularını sormuyorlar.

## Ayrıntılı raporlar

İlk ekran görüntüleri `ilk-ekran/<oyun>.png` dosyalarında. Her grubun tam raporu aşağıda.

---

## Grup A — ayrıntı

## Raf denetimi — Grup A (ambarhesabi, banthatti, carkvardiya, gravtunel, halkadisi)

Yöntem: her dal `git archive` ile çıkarıldı; `oyun-tek-dosya.html` Playwright/Chromium ile `file://` üzerinden
telefon (393x852, dokunmatik) ve masaüstü (1280x800) boyutunda açıldı. İlk ekran README okunmadan yorumlandı,
sonra README ile karşılaştırıldı. Oyunlar gerçek girdilerle (dokunuş / tık / tuş) oynandı; karar vermek için
oyun durumu yalnızca okundu (`GameLogic.step` sarmalanıp gözlendi, oyuna müdahale edilmedi).
Mercekler: playtest-report (ilk izlenim, kafa karışıklığı, zorluk/tempo), design-review (iç tutarlılık), prototype
(PROCEED/PIVOT/KILL → burada RAFA KOY / DÜZELT / KES).

Ortak gözlemler (5 oyunun hepsi):
- Başlangıç ekranı yok. Oyun sayfa açıldığı anda başlıyor (Bant Hattı hariç, onda 12 sn hazırlık var).
- Hiçbir oyunda ayrı mobil buton yok. Dokunma yalnızca canvas'a dokunarak çalışıyor.
- Alt satırdaki yardım metni her oyunda klavye tuşlarını anlatıyor (Boşluk, R, M). Telefondaki oyuncu bu tuşlara basamaz.
- Konsol hatası ve sayfa hatası: 5 oyunun hiçbirinde yok (iki ekran boyutunda da).
- Yatay kaydırma (scroll) yok. Telefonda oyun ekranın üst yarısında kalıyor, alt yarı boş.

| Oyun | Karar | Anlaşılırlık | Eğlence | Tutarlılık | Mobil | Cila | Testler |
|---|---|---|---|---|---|---|---|
| ambarhesabi | KES | 6 | 2 | 7 | 6 | 5 | 14/14 |
| banthatti | DÜZELT | 3 | 4 | 7 | 5 | 5 | 11/11 |
| carkvardiya | DÜZELT | 7 | 3 | 5 | 7 | 4 | 8/8 |
| gravtunel | DÜZELT (tutmazsa KES) | 4 | 2 | 3 | 4 | 4 | 8/8 |
| halkadisi | DÜZELT (sonra RAFA KOY) | 8 | 6 | 8 | 3 | 7 | 11/11 |

---

### 1. Ambar Hesabı (`oyun/ambarhesabi`) — KES

**İlk izlenim (README okumadan):** Tahıl deposu yönetimi. Boş yuvaya ambar kurarak kapasiteyi artırıyorsun,
"kışa yetecek tahılı sakla" yazıyor. Kısmen idle bir kaynak oyunu sandım. **Gerçek:** Tahmin doğruydu. Amaç
6 yıl (288 sn) dayanmak, kışın gelir yok.

**Oynanış:** Telefonda dokunarak oynadım. Toplam **4 dokunuşla** (3. sn, 19. sn, 67. sn, 115. sn) 6 yılı bitirip
**kazandım** (skor 317). Kalan ~170 saniye boyunca yapacak hiçbir şey yoktu. Boşta bırakılan oyun 1. yılın kışında
kaybediliyor (README ve testler bunu söylüyor).

**Sorunlar:**
1. Çekirdek döngü yok denecek kadar ince: 5 dakikalık oyunda 3–4 karar var, gerisi bekleme. "Az ambar mı çok ambar
   mı" ikilemi ilk yıldan sonra çözülmüş oluyor.
2. Üst bilgi alanı sayı yığını (hasat %, gelecek yıl %, tüketim/sn, taşan, bakım/sn). Asıl gereken bilgi, yani
   kışa ne kadar tahıl lazım olduğu, ekranda yok (README de bunu itiraf ediyor).
3. Kurulu bir ambara dokunmak her zaman **son** ambarı yıkıyor, dokunduğun ambarı değil. Telefonda yanlışlıkla
   dokunup ambar kaybetmek kolay.

**Neden KES:** Tema ile mekanik uyumlu, saçma değil. Ama sıkıcı. Küçük düzeltmeler oyuncuya karar vermeyi
getirmez, oyunun yeniden tasarlanması gerekir (olaylar, birden fazla kaynak, kısa süre).

**Testler:** `test.js` 8/8, `test-dom.js` 6/6 PASS. Konsol hatası yok.

**Ekranlar:** ilk-ekran/ambarhesabi.png ·
(depoda yok: ambarhesabi/orta.png) ·
(depoda yok: ambarhesabi/son.png) (kazanma ekranı) ·
(depoda yok: ambarhesabi/ilk-masa.png)

---

### 2. Bant Hattı (`oyun/banthatti`) — DÜZELT

**İlk izlenim:** Yeşil oktan bir şey çıkacak, onu kırmızı ve mavi kutulara bantla götüreceğim. Gri kareleri engel
sandım. "Parça 22" sayısının ne olduğunu, renklerin nasıl ayrılacağını anlamadım. **Gerçek:** Kaynaktan kırmızı
ve mavi parçalar çıkıyor. Hücreye her dokunuş hücreyi bir sonraki duruma geçiriyor: boş → ▶ → ▼ → ◀ → ▲ →
**ayırıcı** → boş. Ayırıcı kırmızıyı sola, maviyi sağa çeviriyor. "Parça 22" kalan bant hakkı demek.

**Oynanış:** Telefonda dokunarak oynadım. İlk oyunda hiçbir şey yapmadım, 17,9 sn'de "3 parça kayboldu" ekranı
geldi. İkinci oyunda 18 hücrelik çözümü 29 dokunuşla 2,5 sn'de döşedim, 0 kayıpla **30/30 kazandım**. Bunun için
52 sn bekledim ve bu sürede yapacak hiçbir şey yoktu.

**Sorunlar:**
1. Bulmacanın anahtarı olan **ayırıcı hiçbir yerde anlatılmıyor.** Bir hücreye art arda 5 kez dokunmadan
   görünmüyor bile. Hazırlık süresinde ekranda parça yok, bu yüzden parçaların iki renk olduğu da hazırlık bitene
   kadar belli olmuyor ("Kırmızı parça kırmızı kutuya" yazısı ancak oyun akmaya başlayınca çıkıyor).
2. Kelimeler yanıltıcı. Yardım metni "parça döndür" diyor ama boş hücrede döndürülecek bir şey yok; dokunuş
   aslında bant koyuyor. "Parça" kelimesi hem taşınan nesne hem kalan bant hakkı için kullanılıyor.
3. Çözüm kurulduktan sonra oyun 50 sn kendi kendine oynuyor. Kırmızı kutu her zaman kaynağın üstünde, mavi kutu
   her zaman altında (kod böyle üretiyor), yani her oyun aynı şekilde çözülüyor. Telefonda "Enter: başlat"a
   denk gelen bir dokunma yok, hazırlığı atlayamıyorsun.

**En küçük düzeltme listesi:**
- Ekrana kısa bir açıklama koy: "Dokun: bant koy, tekrar dokun: yön değiştir · 5. dokunuş: AYIRICI (kırmızı
  sola, mavi sağa)". Hazırlık süresinde sıradaki birkaç parçayı renkleriyle göster.
- HUD'daki "Parça 22" yazısını "Bant 22" yap, yardım metnindeki "döndür" kelimesini "koy/çevir" yap.
- Hedefi 30'dan ~12'ye indir ya da kutuların yerini oyun sırasında değiştir; telefona "Başlat" düğmesi ekle.

**Testler:** `test.js` 7/7, `test-dom.js` 4/4 PASS. Konsol hatası yok.

**Ekranlar:** ilk-ekran/banthatti.png ·
(depoda yok: banthatti/kurulum.png) ·
(depoda yok: banthatti/orta.png) ·
(depoda yok: banthatti/son.png) (kazanma) ·
(depoda yok: banthatti/son-kayip.png) ·
(depoda yok: banthatti/ilk-masa.png)

---

### 3. Çark Vardiyası (`oyun/carkvardiya`) — DÜZELT

**İlk izlenim:** 12 makine var, çubukları azalıyor. Dokunarak onarıyorsun, 3'ten az makine kalırsa oyun bitiyor,
120 sn dayan. **Gerçek:** Aynısı. Ekrandaki tek satır açıklama yeterli, 10 saniyede anlaşılıyor.

**Oynanış:** Telefonda, her 0,7 sn'de bir en düşük makineye dokunarak (yavaş bir insan temposu) 152 onarımla
**kazandım** (skor 1120). Kasa hiçbir an 31'in altına düşmedi, oyun 739 harcanmamış parayla bitti. Hiç
dokunmadığımda vardiya 33. saniyede bitti.

**Sorunlar:**
1. **Para anlamsız.** Onarım en fazla 5+6 tutuyor, gelir saniyede ~12. Kasa ve "Onarım parayla" yazısı süs
   olarak kalıyor. Oyun saf bir köstebek vurma (whack-a-mole): en kısa çubuğa dokun.
2. Görsel geri bildirim zayıf. Çark ikonları dönmüyor, aşınmayı yalnızca ince bir çubuk gösteriyor. Bozulan makine
   yalnızca hafif kızarıyor. Ses basit tonlardan ibaret.
3. Kazanmak için 3 makine yeterli, 12 makineyi ayakta tutmanın skordan başka bir anlamı yok. Zorluk düşük.

**En küçük düzeltme listesi:**
- Ekonomiyi sıkılaştır: onarım maliyetini ~3–4 katına çıkar ya da geliri düşür. "Hangisini feda edeyim" sorusu
  doğsun.
- Çalışan çark dönsün (hız = dayanıklılık), %25'in altındaki makine yanıp sönsün.
- Kaybetme eşiğini 3'ten 6'ya çıkar ya da aşınmayı biraz hızlandır.

**Testler:** `test.js` 4/4, `test-dom.js` 4/4 PASS. Konsol hatası yok.

**Ekranlar:** ilk-ekran/carkvardiya.png ·
(depoda yok: carkvardiya/orta.png) ·
(depoda yok: carkvardiya/son-kazanc.png) ·
(depoda yok: carkvardiya/son.png) (kayıp) ·
(depoda yok: carkvardiya/ilk-masa.png)

---

### 4. Yerçekimi Tüneli (`oyun/gravtunel`) — DÜZELT (iki temel değişiklik tutmazsa KES)

**İlk izlenim:** Sayfayı açtım, ilk ekranda zaten **"Kaybettin — Tünelin tabanına çarptın, Mesafe 6, Rekor 6"**
yazıyordu. Hiçbir şeye basmamıştım. Bir top ve sütunlar gördüm. "Yerçekimini ters çevir" ipucundan bunun
VVVVVV / Gravity Guy gibi tavanda ve tabanda koşulan bir oyun olduğunu sandım. **Gerçek:** Tavana ya da tabana
**değmek ölüm.** Top iki duvar arasında hiç durmadan zikzak çizmek zorunda.

**Oynanış:** Telefonda dokunarak oynadım. Girdi vermezsem top 1,4 sn içinde ölüyor; daha ben bir şey okumadan
rekor "6" olarak kaydediliyor. Oyun durumunu okuyup gecikmeli tepki veren botum 8 denemede 20–82 m yapabildi
(çoğu ilk ya da ikinci sütunda öldü). 0,3 sn'de bir ritmik dokunmak 11–20 m getirdi. Node'da 0,8 sn ileriyi
gören, neredeyse kusursuz bir arama botu bile 6 tohumun 5'inde 21–36 sn içinde öldü.

**Sorunlar:**
1. Başlangıç ekranı yok, oyun yüklenir yüklenmez başlıyor. Oyuncu ilk karede ölmüş olarak karşılanıyor. Sahibin
   "saçma" bulmasının en olası sebebi bu.
2. Duvara değmek ölüm; bu, tür beklentisiyle çelişiyor. Yerçekimi 950 ve tünel çok dar, bu yüzden oyun neredeyse
   kontrol edilemiyor. Zorluk adil değil.
3. Telefonda 960x540'lık canvas 380x214 piksele küçülüyor. Oyun alanı ekranın küçük bir şeridi, yazılar çok küçük.

**En küçük düzeltme listesi:**
- Oyun "Başlamak için dokun" ekranıyla açılsın; ilk dokunuşa kadar zaman aksın ama top hareket etmesin.
- Tavan ve taban öldürmesin: top yere/tavana otursun ve orada kaysın. Yalnızca sütunlar öldürsün
  (`logic.js` içinde iki `status='over'` dalını y sınırlaması + `vy=0` ile değiştirmek yeterli).
- Telefonda canvas'ı dikeyde büyüt (ya da tüneli dikey yap). Yerçekimini ~600'e indir.

**Testler:** `test.js` 4/4, `test-dom.js` 4/4 PASS. Konsol hatası yok.

**Ekranlar:** ilk-ekran/gravtunel.png (açılışta "Kaybettin") ·
(depoda yok: gravtunel/ilk-masa.png) ·
(depoda yok: gravtunel/orta.png) ·
(depoda yok: gravtunel/son.png)

---

### 5. Halka Dışı (`oyun/halkadisi`) — DÜZELT (küçük düzeltmeden sonra RAFA KOY)

**İlk izlenim:** Sumo: mavi disk benim, rakipleri kırmızı halkanın dışına iteceğim, ben düşmeyeceğim. 8 dalga
var. **Gerçek:** Aynısı. Ekrandaki ipucu ("Rakipleri halkanın dışına it, sen düşme") yeterli. Grubun en anlaşılır
oyunu bu.

**Oynanış:** Masaüstünde klavye ve hamle (Boşluk) ile, "yaklaşan rakibe hamle yap" stratejisiyle 70 sn'de
**dalga 5'e, 750 puana** ulaştım. Telefonda **aynı strateji, ama hamle olmadan** (dokunmatikte hamle yok) 70 sn'de
**0 puan, dalga 1**'de kaldım. Daha önceki ayrı bir telefon denemesinde de 100 sn'de ancak dalga 2'ye çıkabildim.
Halkanın kenarına basılı tutunca 1,8 sn'de düşüp kaybettim. Kayıp ekranı net.

**Sorunlar:**
1. **Telefonda hamle yok.** Dokunmatik yalnızca hareket ettiriyor, rakip itmek için gereken hız patlaması
   dokunarak yapılamıyor. Telefondaki oyuncu fiilen takılıyor. Ekrandaki ipucu da yalnızca "Oklar/WASD · Boşluk"
   diyor, dokunmatik kontrolü hiç anlatmıyor.
2. Oyun anında başlıyor, rakipler hemen saldırıyor. İlk saniyeler kontrolleri öğrenmeden geçiyor.
3. Rakipler kenardan kaçtığı için hamlesiz oyunda iki taraf da kimseyi itemiyor, dalga uzayıp gidiyor.

**En küçük düzeltme listesi:**
- Dokunmatiğe hamle ekle: kısa dokunuş (tap) ya da ikinci parmak = hamle, ya da sağ alta bir "HAMLE" düğmesi koy.
- İpucunu cihaza göre yaz: "Parmağınla sürükle · dokun: hamle". 2 sn'lik "Hazır…" sayımı ekle.

**Testler:** `test.js` 7/7, `test-dom.js` 4/4 PASS. Konsol hatası yok.

**Ekranlar:** ilk-ekran/halkadisi.png ·
(depoda yok: halkadisi/orta.png) ·
(depoda yok: halkadisi/son.png) ·
(depoda yok: halkadisi/orta-masa2.png) ·
(depoda yok: halkadisi/son-masa.png)

---

### Doğrulayamadıklarım
- Oyunları gerçek bir telefonda değil, Chromium'un dokunmatik öykünmesinde (CDP touch olayları) denedim.
- Oyunları bir insan oynamadı. Girdiler, oyun durumunu okuyan betiklerden geldi. Zorluk yorumları bu botlara ve
  Node simülasyonuna dayanıyor.
- Sesleri dinlemedim.
- `index.html` çok dosyalı sürümünü değil, yalnızca `oyun-tek-dosya.html`'i test ettim.

---

## Grup B — ayrıntı

## Raf denetimi — B grubu (5 oyun)

Tarih: 2026-12-16. Yöntem: her dal `git archive` ile çıkarıldı, `oyun-tek-dosya.html` headless Chromium'da (Playwright) 393x852 (dokunmatik, isMobile) ve 1280x800'de açıldı. Önce README okunmadan ilk ekran yorumlandı, sonra README ile karşılaştırıldı. Gerçek girdilerle (dokunuş = CDP touch / touchscreen.tap, klavye) oynandı, `node test.js` ve `node test-dom.js` koşuldu. Ölçütler: playtest-report (ilk izlenim, kafa karışıklığı, zorluk), design-review (kurallar tutarlı mı, baskın strateji var mı), prototype (PROCEED/PIVOT/KILL → burada RAFA KOY / DÜZELT / KES).

Sınır: oynayan bir insan değil, script. "Eğlence" puanı mekaniğin derinliğine ve gözlenen akışa dayanan tahmindir. Ses denenmedi. Gerçek telefonda denenmedi (emülasyon).

Konsol hatası: beş oyunun hiçbirinde, iki boyutta da 0. Yatay taşma yok.

| Oyun | Karar | Anlaşılırlık | Eğlence | Tutarlılık | Mobil | Cila | Testler |
|---|---|---|---|---|---|---|---|
| kanal-payi | DÜZELT | 5 | 3 | 7 | 7 | 5 | 6/6 + 4/4 |
| kancatirmanis | RAFA KOY | 7 | 6 | 8 | 7 | 6 | 6/6 + 5/5 |
| kayartas | KES | 6 | 3 | 4 | 4 | 3 | 4/4 + 4/4 |
| kivilcimzincir | DÜZELT | 8 | 6 | 6 | 8 | 6 | 6/6 + 4/4 |
| komsubahce | DÜZELT (küçük) | 6 | 6 | 7 | 7 | 6 | 6/6 + 4/4 |

---

### 1. Kanal Payı (`oyun/kanal-payi`) — DÜZELT

**İlk izlenim (README'siz):** Soldaki mavi kare kaynak, gri yuvarlaklar kaya. Kanal (3) ve tarla (6) koyup vergi ödeyecek kadar para kazanmak. Su/verim satırı var ama kanalın ne işe yaradığı belirsiz. Oyunun adı ekranda yazmıyor.

**Gerçek:** Doğru tahmin. Kanallar kaynaktan su taşır ve sızdırır, tarlalar sulanınca para üretir, 10 sezon vergi ödenir.

**Oynanış:** Telefonda dokunarak oynandı. Alt düğmelerle araç seçimi ve kareye dokunarak yerleştirme çalışıyor.
- **Asıl sorun, baskın strateji:** Kaynağın 3 komşusuna (sağ, üst, alt) tarla koyup hiçbir şey yapmamak oyunu kazanıyor. 3 tarla × 0,6 × 20 sn = sezon başına 36 akçe; 10 sezonun toplam vergisi 335, toplam gelir ≈ 362. Denendi: ilk 10 saniyede 3 tarla koyuldu (üstüne 2 kuru kanal ve 2 kuru tarla boşa harcandı), sonra ~200 sn el sürülmedi → "10 sezon dayandın! Skor 359". Oyunun kendisi olan kanal mekaniği hiç gerekmiyor.
- Sonuç: 200 saniyelik pasif bekleme. Karar verilecek bir an yok.
- Bağlanmamış kanal ekranda ince koyu bir şerit olarak görünüyor. Kuru/ıslak farkı ve "neden su gitmiyor" geri bildirimi zayıf.
- İlk ekrandaki ipucu bandı 2. satırın üstüne biniyor ve o satırdaki kayayı örtüyor (masaüstü ekranında (4,2) kayası bandın altında kalıyor). Bant ilk yerleştirmede kayboluyor.
- Telefonda tuval ekranın üst %45'ini kullanıyor, alt yarı boş. Kontrol satırı klavye tuşlarını anlatıyor, dokunuştan söz etmiyor.

**En küçük düzeltme:**
1. Kaynağa bitişik tarla yasaklansın (ya da sulanmasın): su ancak kanaldan gelsin. Böylece kanal zorunlu olur. Alternatif: tarla verimi 0,6'dan ~0,35'e düşsün, vergi eğrisi yeniden ayarlansın.
2. Kuru kanal belirgin çizilsin (kırmızı çerçeve ya da "bağlı değil" yazısı), ipucu bandı ızgaranın dışına taşınsın.
3. Başlığa oyunun adı eklensin, telefonda "kareye dokun" yazsın.

Ekranlar: `ilk-ekran/kanal-payi.png`, `(depoda yok: kanal-payi/orta.png)`, `(depoda yok: kanal-payi/son.png)` (pasif zafer), `(depoda yok: kanal-payi/ilk-masa.png)`

---

### 2. Kanca Tırmanışı (`oyun/kancatirmanis`) — RAFA KOY

**İlk izlenim:** Turuncu top, yukarıda sarı çapalar, menzil yayı, beyaz halkalı hedef. "Boşluk: kancayı at, basılı tut: çek, bırak: fırla", 1000 m hedefi. Anlaşılıyor.

**Gerçek:** Aynı. Ekranda anlatılmayan tek şey aşağıdan yükselen sis. Ölünce "Sis seni yuttu" yazısı görülene kadar sisin varlığı fark edilmiyor; sis soluk lila bir gradyan.

**Oynanış:**
- Telefonda dokunuş (CDP touchStart/End) çalışıyor: basılı tutma = kanca. Sabit ritimle bas-bırak yapınca (350 ms tut / 150 ms bırak) 643 m çıkıldı, 600 ms ritimle 231 m, 900 ms ritimle 287 m. Masaüstünde klavyeyle 530 m.
- Kafa yormadan ritim tutturmak 500–640 m getiriyor. Beceri tavanı düşük olabilir ama oyun anlaşılır ve tutarlı.
- Telefonda sol/sağ yön seçimi "ekranın sol/sağ üçte birine bas" ile yapılıyor, ama bu ekranda hiçbir yerde yazmıyor. Kontrol satırı yalnızca klavye tuşlarını anlatıyor.
- Çapanın kırılmak üzere olduğunu gösteren sarı→turuncu→kırmızı renk değişimi ince, küçük noktalarda zor seçiliyor.
- Bir gözlem doğrulanamadı: R + tek Boşluk sonrasında 30 sn boyunca ölüm olmadı. README "~10 sn'de sis yakalar" diyor, T2 testi bunu mantık seviyesinde doğruluyor. Tarayıcıdaki farkın nedeni bulunamadı (oyuncu çapada asılı kalmış olabilir).

**Küçük cila (zorunlu değil):** Sis daha görünür olsun ve ilk ekranda "Sis yükseliyor, yakalanma" yazsın; telefonda "sol/sağ tarafa bas = yön" ipucu eklensin.

Ekranlar: `ilk-ekran/kancatirmanis.png`, `(depoda yok: kancatirmanis/orta.png)`, `(depoda yok: kancatirmanis/son.png)`, `(depoda yok: kancatirmanis/son-350.png)`

---

### 3. Kayar Taş (`oyun/kayartas`) — KES

**İlk izlenim:** Gri bir şerit, solda sarı nokta, ortada yeşil kutu. "Boşluğu basılı tut, bırak, yeşil bölgede dur." Ne yapılacağı anlaşılıyor ama oyunun adı yok, tema da yok: taş değil, sarı bir nokta.

**Gerçek:** Aynı. Curling/shuffleboard'un tek tuşluk soyut hali.

**Oynanış:**
- Telefonda tuval 393x157 piksele küçülüyor. 16px'lik HUD yazıları (skor, seviye, rekor, güç çubuğu) yaklaşık **7px**'e iniyor, okunmuyor. Ekranın %80'i boş.
- Dokunuş çalışıyor, ama ekrandaki yazı yalnızca "Boşluğu basılı tut" diyor.
- Fizik: mesafe güçün karesiyle orantılı (1600·p²). Güç çubuğu doğrusal dolduğu için çubukla pist arasında görsel bir eşleme yok. 120px'lik hedef için tutma süresinde yaklaşık **±28 ms** pay var, 60px'lik hedefte ±14 ms. Can yok: ilk hata oyunu bitiriyor.
- Tam isabetli (güç değerini okuyan) bot 2. ve 6. seviyede, ±40 ms "insan" gürültüsüyle oynayan bot 2. seviyede (3. hedef) kaybetti. Buz/kum yamalarının ne olduğu ekranda yazmıyor (açık mavi = buz, kahve = kum).
- Derinlik tek bir zamanlama kararından ibaret. Her başarısızlık 0'dan başlatıyor.

**Neden KES:** Tek tuşluk zamanlama oyunu. Hem çok sığ hem de can olmadığı için cezalandırıcı. Telefonda yazılar okunmuyor, tema yok. Tutulmak istenirse en az şunlar gerekir: 3 can, güç çubuğu yerine pist üzerinde "tahmini duruş" göstergesi, telefonda büyük tuval ve büyük yazı, buz/kum açıklaması. Bu neredeyse yeniden yazmak demek.

Ekranlar: `ilk-ekran/kayartas.png`, `(depoda yok: kayartas/orta.png)`, `(depoda yok: kayartas/son.png)`, `(depoda yok: kayartas/ilk-masa.png)`

---

### 4. Kıvılcım Zinciri (`oyun/kivilcimzincir`) — DÜZELT

**İlk izlenim:** Hareket eden mavi noktalar, ortada nişangâh, "Oklar/fare ile nişan al, Boşluk/tık ile kıvılcımı at", altta "Zincir 0/4" ve "Süre 9.0". Tahmin: tek atışla zincirleme patlatıp 4 küre yakalamak. Tahmin doğru çıktı. Beşi içinde en anlaşılır olanı.

**Oynanış:**
- Telefonda dokunuş isabetli: istenen nokta ile patlama noktası birebir aynı (100,100 → 100,100).
- **Sorun, 1. seviye çok cezalandırıcı:** 14 küre, kota 4, patlama yarıçapı 40px, seviye başına tek atış, kaybedince baştan. Anlık en yoğun kümeye atan bot 6 denemenin 5'inde 1. seviyede kaldı (3/4, 1/4). 4–5 kürelik küme oluşana kadar bekleyen sabırlı bot 6 denemede en iyi 3. seviyeye ulaştı; 2 denemede yine 1. seviyede 3/4 ile kaybetti. README'deki bot ileriye simülasyonla kazanıyor ama insan bunu yapamaz.
- "3/4 ile kaybettim, baştan başla" döngüsü yeni oyuncuyu ilk dakikada kaçırır.
- Tema soyut (kıvılcım ve küre) ama mekanikle çelişmiyor. Bilinen "zincirleme patlama" türünün sade bir örneği.

**En küçük düzeltme:**
1. Seviye başına 2–3 deneme hakkı olsun, ya da kaybedince aynı seviye yeniden başlasın (baştan değil).
2. 1–3. seviyelerde kota oranı %25 → %15 olsun veya `BURST_R` 40 → 50 yapılsın.
3. Telefonda kontrol satırı "dokun: kıvılcım" desin.

Ekranlar: `ilk-ekran/kivilcimzincir.png`, `(depoda yok: kivilcimzincir/orta-bekle.png)`, `(depoda yok: kivilcimzincir/son.png)`, `(depoda yok: kivilcimzincir/son-bekle.png)`

---

### 5. Komşu Bahçe (`oyun/komsubahce`) — DÜZELT (küçük)

**İlk izlenim:** Başlık var, 5x5 ızgara, "Sıradaki" kısmında üç simge, puan kuralları satırı ("Tarla+Kuyu +4 · Tarla+Kovan +3 · Kuyu+Kovan -2 · aynı tür -1"), "Kota (5.): 4". Yerleştirme bulmacası olduğu anlaşılıyor. Ama **Kuyu ve Kovan'ın hangi simge olduğu ekranda hiçbir yerde gösterilmiyor**: kurallar satırı yalnızca isim veriyor. Telefondaki ilk ekranda sıradaki üç parçanın üçü de Tarla'ydı, diğer türleri görmek mümkün değildi. Üstteki yeşil çubuğun parça başına 12 saniyelik süre olduğu da yazmıyor.

**Gerçek:** Tarla (yeşil çizgiler), Kuyu (mavi daire), Kovan (sarı altıgen). Komşuluk puanı ile beşer yerleşimde bir kota.

**Oynanış:**
- Telefonda kareye dokunarak oynandı, sorunsuz çalıştı. İmlecin üstünde "+1" önizlemesi gösterilmesi iyi.
- Her parçayı en iyi kareye koyan (açgözlü) oynayış kazandı (skor 112). Ortadan dışa sırayla koyan "naif" oynayış 10. yerleşimde kotada kaldı (10/14). Zorluk makul ve oyunda gerçek bir karar var.
- Tema tutarlı: kuyu tarlayı sular, arı tarlayı tozlar, arı kuyuyu sevmez.
- Hata: "Sıradaki" altındaki isim etiketi her zaman yeşil yazılıyor ("Kovan" yazısı da yeşil, oysa Kovan sarı). Küçük ama kafa karıştırıcı.
- Telefonda kurallar satırı yaklaşık 9px, zor okunuyor.

**En küçük düzeltme:**
1. Kurallar satırında isimlerin yanına simgeler çizilsin (yeşil çizgi = Tarla, mavi daire = Kuyu, sarı altıgen = Kovan).
2. Etiket rengi türün rengini alsın, süre çubuğunun yanına "süre" yazılsın.
3. Telefonda kurallar satırı büyütülsün.

Ekranlar: `ilk-ekran/komsubahce.png`, `(depoda yok: komsubahce/orta.png)`, `(depoda yok: komsubahce/son.png)` (zafer), `(depoda yok: komsubahce/son-naive.png)` (kota kaybı), `(depoda yok: komsubahce/ilk-masa.png)`

---

### Genel gözlem (beş oyunda ortak)
- Testler dengeyi değil yalnızca "çalışıyor mu"yu ölçüyor. Her README'de "zorluk bot ile denendi, insanla denenmedi" yazıyor, bu denetimde de iki uç çıktı: kanal-payi'de pasif zafer, kivilcimzincir ve kayartas'ta 1. seviyeden düşme.
- Beşinin de altındaki kontrol satırı klavye tuşlarını anlatıyor. Dokunuş çalışıyor ama telefonda oynayan biri bunu ekrandan öğrenemiyor.
- Hiçbirinde başlangıç ekranı ya da 1–2 cümlelik öğretici yok. Oyun ilk karede başlıyor. Bu kancatirmanis ve kivilcimzincir'de sorun değil, kanal-payi ve komsubahce'de anlamayı zorlaştırıyor.

---

## Grup C — ayrıntı

## Raf denetimi — grup C (nobetocagi, ruzgar-kati, sarkac, setadasi, sonkuyu)

Yöntem: her dal `git archive` ile `<oyun>/src` içine çıkarıldı. `oyun-tek-dosya.html` dosyası `file://` üzerinden Playwright Chromium ile açıldı; telefon boyutu 393x852 (dokunmatik) ve masaüstü 1280x800. Önce README okunmadan ilk ekrana bakıldı, sonra README okundu. Oyunlar gerçek girdilerle oynandı: telefonda dokunuş/fare basılı tutma, masaüstünde klavye. Durumu okumak için yalnızca `GameLogic.step` gözlem amaçlı sarıldı; girdilerin hepsi gerçek olaylardı. Depoda hiçbir şey değiştirilmedi.
Ölçütler: playtest-report (ilk izlenim, anlaşılırlık), design-review (kurallar ekranda var mı, tutarlılık), prototype (devam / pivot / kes).

Genel: 5 oyunda da konsol veya sayfa hatası 0. Testlerin hepsi geçiyor. Ama testler oynanabilirliği ölçmüyor. Aşağıdaki en ağır iki sorunu (sarkac'ın başlangıç tuzağı, sonkuyu'nun kaybedilemez dengesi) hiçbir test yakalamıyor.

| Oyun | Karar | Anlaşılırlık | Eğlence | Tutarlılık | Mobil | Cila |
|---|---|---|---|---|---|---|
| ruzgar-kati | RAFA KOY | 7 | 7 | 9 | 5 | 6 |
| setadasi | DÜZELT | 6 | 5 | 8 | 7 | 6 |
| nobetocagi | DÜZELT | 6 | 4 | 7 | 4 | 5 |
| sarkac | DÜZELT | 3 | 5 | 7 | 3 | 4 |
| sonkuyu | KES | 3 | 1 | 2 | 6 | 3 |

---

### 1. Rüzgâr Katı (`oyun/ruzgar-kati`) — RAFA KOY

**İlk izlenim (README'den önce):** Sıcak hava balonu. Isıtınca yükseliyor, her katmanın rüzgârı solda ok ve sayı olarak yazıyor, yeşil alana yavaşça inmek gerekiyor. Ekrandaki ipucu satırı bunu doğrudan söylüyor. **README ile örtüşüyor.** 5 oyunun en anlaşılır olanı.

**Oynanış:** Telefonda canvas'a basılı tutmak brülörü çalıştırıyor. Masaüstünde Boşluk basılı tutulunca balon kalkıyor. 4 sn basılı tutup bırakınca "Sert indin — 72 > 45 px/s" ile kaybettim. Durumu tam okuyan bir kontrolcü bile hedef başına 25–36 sn harcadı: 3 koşuda 2, 2 ve 3 hedefe indi, 120 sn içinde hiçbiri bitmedi. Isı gecikmesi gerçek bir beceri ve tema ile mekanik çok tutarlı ("doğru yüksekliği seç, rüzgâr seni taşısın").

**Sorunlar:**
1. Telefonda canvas 369x230 px. Rüzgâr etiketleri (`→ 14`), yakıt/ısı çubukları ve ipucu satırı yaklaşık 6–7 px'e küçülüyor, okunmuyor. Ekranın altta %70'i boş.
2. Zor. Yeni gelen oyuncu ilk 2–3 denemede büyük olasılıkla sert iniş yapar. Sağ üstteki dikey hız göstergesi (`↓ 72`) küçük ve neyin sınır olduğu iniş anına kadar görünmüyor.
3. Hedef dışına inmek serbest ama bu ekranda söylenmiyor.

**Küçük düzeltmeler (isteğe bağlı):** telefonda canvas'ı dikey yerleşime büyütmek ya da HUD yazılarını büyütmek; hız göstergesinin yanına "≤45 güvenli" yazmak.
**Testler:** test.js 6/6, test-dom.js 5/5. Konsol hatası yok.

### 2. Set Adası (`oyun/setadasi`) — DÜZELT

**İlk izlenim:** Sayılı kareler yükseklik, kırmızılar sıradaki gelgitte batacak kareler, kareye dokununca 1 kumla yükseliyor. Amaç "Gelgit 0/12" sayacından tahmin ediliyor: 12 gelgit dayan, evi koru. **README'nin büyük kısmıyla örtüşüyor.** Oyunun asıl fikri ise ekranda yok: alçak bir kare, etrafı denizden yüksek bir setle çevriliyse kuru kalır. Yalnızca README'de yazıyor.

**Oynanış:** Telefonda dokunuşla kare yükseltme çalışıyor. Klavyede ok tuşu ve Boşluk çalışıyor.
- Strateji A, yalnızca köyün etrafındaki 8 kareyi yükseltmek: **kazandı**, skor 289. Bütün ada battı, oyunun sonunda ekranda mavi deniz ve 9 gri kare kalıyor (orta.png, son.png).
- Strateji B, ekrandaki ipucuna uyup her zaman kırmızı kareyi yükseltmek: **o da kazandı**, skor 768.
- Hiçbir şey yapmamak 3. gelgitte kaybettiriyor (test T2).
Sonuç: biraz bir şey yapan herkes kazanıyor, zorluk yok. Tema ile mekanik tutarlı ve saçma değil.

**Sorunlar:**
1. Kuşatma kuralı ekranda yok. Oyuncu "neden bu kare batmadı?" diye şaşırır.
2. Kaybetmek neredeyse imkânsız. Gerilim yok, iki farklı stratejiyle de 12/12.
3. Kum yokken dokunmanın tek geri bildirimi kısa bir ses ve kırmızı parlama; "kum yok" gibi bir yazı çıkmıyor.

**En küçük düzeltme listesi:**
1. İpucu satırına tek cümle eklemek: "Etrafı yüksek setle çevrili alçak kare batmaz".
2. README'nin kendi önerisini uygulamak: yükseltme maliyeti `Math.ceil(h/4)` olsun ve/veya `C.INCOME` düşürülsün, ki küçük halka bedava zafer olmasın.
3. Kum yetmeyince kısa bir yazı göstermek.

**Testler:** test.js 5/5, test-dom.js 4/4. Konsol hatası yok.

### 3. Nöbet Ocağı (`oyun/nobetocagi`) — DÜZELT

**İlk izlenim:** Gündüz/gece hayatta kalma oyunu. Solda orman (odun), sağda sarı direkler (sonradan tarla/yiyecek olduğu anlaşılıyor), ortada ateş. Çubuklarda "Odun 15 / gece 7" yazıyor. **README ile örtüşüyor.** Sarı direklerin tarla olduğu ve "köy"ün nerede olduğu ekrandan anlaşılmıyor: köy hiç çizilmemiş.

**Oynanış:** Telefonda sol/sağ yarıya dokunmak toplayıcıyı yönlendiriyor (çalışıyor). Klavyede sağ ok yiyecek seçiyor, Boşluk değiştiriyor. Basit bir kuralla oynadım ("bu gecenin odununu doldur, sonra yiyecek topla"): **8 geceyi kazandım**, ama son gece odun 3 kaldı, yani dar bir paydı. Hiçbir şey yapmayınca 2. sabah "Yiyecek yetmedi" ile kaybettim (62 sn).
Oyunun tamamı tek bir ikili karar: günde bir iki kez sol/sağ. Kalan zaman bekleyerek geçiyor. Bir oyun yaklaşık 4,5 dakika sürüyor ve çoğu izlemek.

**Sorunlar:**
1. Telefonda canvas 393x245 px, çubuk yazıları yaklaşık 8 px. Ekranın altta %70'i boş. Dokunma bölgelerinin (sol yarı odun, sağ yarı yiyecek) canvas üzerinde hiçbir işareti yok, yalnızca alttaki küçük satırda "dokunuş" geçiyor.
2. Sığ çekirdek döngü: 20 sn'lik gündüzde tek karar. Gece 12 sn tamamen pasif.
3. "Köy" ve "tarla" görsel olarak yok. Sarı direkler belirsiz.

**En küçük düzeltme listesi:**
1. Canvas üzerinde ormanın ve tarlanın altına "ODUN ← dokun" / "dokun → YİYECEK" yazmak, tarlayı ekin gibi çizmek.
2. `C.DAY` değerini 20'den yaklaşık 12'ye, `C.NIGHT` değerini 12'den yaklaşık 6'ya indirmek. Bekleme azalır, karar sıklaşır.
3. Telefonda canvas'ı büyütmek ya da HUD yazısını büyütmek.

**Testler:** test.js 5/5, test-dom.js 4/4. Konsol hatası yok.

### 4. Sarkaç Atlayışı (`oyun/sarkac`) — DÜZELT (iki somut hata)

**İlk izlenim:** Sallanan topu doğru anda bırakıp yeşil platforma indirmek. Bunu sayfanın altındaki satır söylüyor. Üstteki mavi çubuğun ne olduğu anlaşılmıyor (seviye süresi, etiketi yok). **README ile örtüşüyor.**

**İki ciddi hata (doğrulandı):**
1. **Oyuncu başlamadan süre işliyor.** Ekranda "Başlamak için bir tuşa bas" yazarken 8 sn'lik sayaç zaten akıyor. Sayfayı açıp 9 sn hiçbir şeye dokunmadım, sonuç "Süre doldu" (dokunmadan-9sn.png). Kod: `main.js` `started` bayrağını yalnızca yazı için kullanıyor, `Logic.step` her karede çalışıyor.
2. **"Başlamak için bir tuşa bas" yazısı tuzak.** İlk basış topu bırakıyor. Masaüstünde ilk Boşluk'tan 1,5 sn sonra "Boşluğa düştün" (orta-masaustu.png). Telefonda da ilk dokunuş aynı şeyi yapıyor. Yani ilk kez gelen oyuncu ya bekleyip ya da talimata uyup **ilk denemede kesin kaybediyor**. Sahibin "anlamadım" demesinin büyük olasılıkla sebebi bu.

**Oynanış:** 80 ms basılı tutulan dokunuşla 90 sn'de 20 deneme yaptım. Skorlar 0–10 arası, kayıpların çoğu "Platforma yandan çarptın". Tek tuşlu, anlaşılır bir zamanlama oyunu. Derinliği az ama dürüst. Not: Playwright'ın anlık (0 ms) dokunuşu algılanmadı. `prevAction` kenar tespiti, aynı karede basılıp bırakılan girdiyi kaçırıyor. Gerçek parmakla bu nadir olur, yine de risk.

**Diğer sorunlar:** Telefonda canvas dikeyde ortalanmış ve küçük (393x245). Alttaki canvas içi yazı yaklaşık 8 px. Kazanma koşulu yok.

**En küçük düzeltme listesi:**
1. `started` false iken `Logic.step` çağrılmasın (ya da `timeLeft` azalmasın).
2. İlk basış yalnızca `started = true` yapsın, topu bırakmasın (girdi olarak tüketilmesin).
3. Mavi çubuğun yanına "süre" yazmak ve canvas içi yazıları büyütmek.

**Testler:** test.js 5/5, test-dom.js 4/4. Konsol hatası yok.

### 5. Son Kuyu (`oyun/sonkuyu`) — KES

**İlk izlenim:** 5x5 ızgarada kahverengi ve gri kareler var. Hangisi odun, hangisi taş, ekranda yazmıyor: ikon da lejant da yok. "Su: 14" azalıyor. "Üretim" ne demek belli değil. Canvas içindeki ipucu satırı ("Kaynak karesinde: topla…") **alt satır karelerinin altında kalıyor**, telefonda ve masaüstünde yarısı okunmuyor. README okununca: kaynağa dokununca bedava kolektör kuruluyor, boş kareye 3 odun + 3 taş ile kuyu yapılıyor.

**Oynanış:** Telefonda dokunuş çalışıyor. 8 kaynağa dokunup her fırsatta kuyu kurdum. **30. saniyede 16 kuyu ve 205 su vardı. 240. saniyede 2990 su** vardı, ekran tamamen mavi, yapacak hiçbir şey kalmamıştı (son-240sn-optimal.png). Simülasyonda aynı strateji 3 tohumda da **2460 sn (41 dk)** dayanıyor ve ilk 30 saniyeden sonra hiçbir karar yok. Hiçbir şey yapmamak yaklaşık 25 sn'de "Su tükendi" ile bitiyor (son.png).

**Neden saçma:**
1. Hiç karar yok. Kolektörler bedava ve kalıcı, kuyu her yere kurulabiliyor. Tek doğru hamle "her şeye dokun" ve 30 sn'de bitiyor, sonra 40 dakika boşluk.
2. Tema ile mekanik çelişiyor. Adı "Son Kuyu" ama 17 kuyu kuruyorsun. Kıtlık hissi hiç yok.
3. Ekran kuralları anlatmıyor: renklerin anlamı yok, ipucu ızgaranın altında kalıyor, bitiş ekranı telefonda da "R ile yeniden başla" diyor (dokunuş da çalışıyor ama yazmıyor).

Bunu kurtarmak "düzeltme" değil, yeniden tasarım olur (tek kuyu, kuruyan kaynaklar, gerçek bir takas). Prototip ölçütüyle: KES.
**Testler:** test.js 4/4, test-dom.js 4/4. Konsol hatası yok.

---

#### Doğrulanamayanlar
- Ses yalnızca kodda var olduğu görülerek kabul edildi, dinlenmedi.
- Gerçek dokunmatik cihaz kullanılmadı. Playwright'ın dokunmatik/mobil bağlamı kullanıldı; basılı tutma girdileri fare olaylarıyla (pointer) yapıldı.
- "Eğlence" puanı bir otomatik oyuncu ve kısa elle yazılmış kurallarla verildi, gerçek insan oyun testi değil.

#### Ekran görüntüleri
`(yerel denetim klasörü)/<oyun>/` altında: `ilk.png` (telefon), `ilk-masaustu.png`, `orta.png`, `son.png` ve ek kanıtlar (`sarkac/dokunmadan-9sn.png`, `sarkac/orta-masaustu.png`, `sonkuyu/son-240sn-optimal.png`, `setadasi/son-naif.png`, `nobetocagi/son-kayip.png`, `ruzgar-kati/zaman-asimi-2hedef.png`).

---

## Grup D — ayrıntı

## Raf denetimi D — 5 oyun (tekatis, tohumpayi, yangin-kusagi, yigindenge, yorunge-avi)

Yöntem: her dal `git archive` ile `D/<oyun>/src`'ye çıkarıldı; `oyun-tek-dosya.html` file:// ile 393x852 (dokunmatik, mobil) ve 1280x800'de Playwright/Chromium'da açıldı. İlk ekran README okunmadan yorumlandı, sonra README ile karşılaştırıldı. Her oyun gerçek girdiyle (tuş, fare, dokunma) 30–180 sn oynandı; "acemi" ve "kuralı bilen" stratejiler ayrı ayrı denendi. Oyun durumunu okumak için yalnızca `GameLogic.step` sarmalandı, oyun kodu değişmedi. Depoya hiçbir şey yazılmadı.
Ölçütler: playtest-report (anlaşılırlık, ilk izlenim, sürtünme noktaları), design-review (tutarlılık, uygulanabilirlik, baskın strateji), prototype (devam/pivot/kes).

| Oyun | Karar | Anlaşılırlık | Eğlence | Tutarlılık | Mobil | Cila | Testler | Konsol |
|---|---|---|---|---|---|---|---|---|
| tekatis | DÜZELT | 7 | 6 | 8 | 3 | 5 | 10/10 | 0 hata |
| tohumpayi | KES | 6 | 2 | 4 | 6 | 4 | 8/8 | 0 hata |
| yangin-kusagi | DÜZELT | 3 | 6 | 3 | 7 | 6 | 10/10 | 0 hata |
| yigindenge | RAFA KOY | 8 | 6 | 8 | 8 | 6 | 9/9 | 0 hata |
| yorunge-avi | DÜZELT | 4 | 4 | 8 | 6 | 7 | 12/12 | 0 hata |

Not: testlerin hepsi geçiyor ama hiçbiri insanın anlayıp anlamadığını ölçmüyor. Sorunlar testlerde değil, tasarımda.

---

### 1. Tek Atış (oyun/tekatis) — DÜZELT
**İlk izlenim (README'siz):** Klasik top atışı. Açıyı ve gücü ayarla, yeşil şeride tek atışta isabet ettir. Ekrandaki ipucu ("Tek atış hakkın var: açıyı ve gücü ayarla, Boşluk ile ateşle") yeterli. **Gerçek:** Aynısı. Rüzgâr 2. seviyede, duvar 3. seviyede geliyor. 10 hedef var, ilk ıskada oyun bitiyor.
**Oynanış:** Varsayılan atış (45°, 450) ilk hedefi ıskaladı ("Hedefin önüne düştü"). Her atıştan öğrenen insan benzeri strateji 6 denemede seviye 4, 4, 5, 6, 5, 1'e ulaştı; 10'a hiç varamadı. Döngü anlaşılır ve gerilimli. Ancak her seviye rastgele ve tek hak var; deneme yanılmadan öğrenmenin tek yolu baştan başlamak.
**Sorunlar:**
- Telefonda canvas 393x175 px'e küçülüyor. Oyun içi yazılar ~7 px'e düşüyor, okunmuyor. Ekranın altında 650 px boş kalıyor.
- Dokunma desteği var ama hiçbir yerde anlatılmıyor. Ekran yalnızca "Boşluk ile ateşle" diyor. Ayrıca canvas'a yapılan her dokunuş anında ateş ediyor: güç sürüklenen mesafeden değil parmağın konumundan hesaplanıyor. Yanlışlıkla dokunmak tek hakkı yakar. Denemede hedefe dokunmak açıyı 10°, gücü 650 yaptı.
- Yörünge önizlemesi yalnızca 0,2 sn uzunluğunda (4 nokta), menzil hakkında fikir vermiyor. Tek atış kuralıyla birleşince ilk seviyeler bile tahmine dönüyor. Yüksek açı ve güçte top canvas'ın üstünden çıkıp görünmez oluyor.
**En küçük düzeltme:** (1) Canvas'ı telefonda dikey alana sığdır, telefonda "sürükle ve bırak" ipucu göster. (2) Atış yalnızca sürükleme belli bir mesafeyi geçince tetiklensin, tek dokunuş ateş etmesin. (3) 3 can ver ya da ilk 2 seviyede önizlemeyi uzat.
**Ekran görüntüleri:** ilk-ekran/tekatis.png, …/tekatis/ilk-masaustu.png, …/tekatis/orta.png, …/tekatis/son.png, …/tekatis/telefon-nisan.png, …/tekatis/telefon-dokunus.png

### 2. Tohum Payı (oyun/tohumpayi) — KES
**İlk izlenim:** 6 tarla var. Tahıl ek, hasat et, her akşam yemek payını öde, 15 gün dayan. Ekim süresi, çürüme ve verim ekranda yazmıyor. **Gerçek:** Ekim 1 tahıl tutuyor, ürün 5 sn'de olgunlaşıp 2–4 tahıl veriyor, 4 sn içinde toplanmazsa çürüyor. Gün 12 sn sürüyor, akşam payı 2+gün.
**Oynanış:** "Akşam yemeğini ayır, kalanı ek" diyen temkinli oyuncu 3. günde kıtlıktan kaybetti. "Boş tarla görünce hep ek, olunca topla" stratejisi 1,5 sn tepki süresiyle 15 günü kazandı ve elinde 141 tahıl fazlası kaldı (180 sn).
**Sorunlar:**
- README'nin vaat ettiği "yemek mi, tohum mu" ikilemi yok. Ekim aynı gün içinde 2–4 kat geri dönüyor, yani her zaman ekmek doğru hamle. Baskın strateji apaçık ve tek. Bunu bulduktan sonra oyun 3 dakika boyunca karar gerektirmeyen bir köstebek vurmaya dönüyor.
- Daha da kötüsü, sezgisel olan temkinli oynayış cezalandırılıyor ve oyuncu nedenini anlamıyor.
- Ekranda büyüme ve çürüme kuralı anlatılmıyor (turuncu çürüme çubuğunun anlamı yazmıyor). Telefonda yazılar ~6–7 px. Bitki çizimi lolipop gibi duruyor.
**Neden KES:** Denge ayarı tek kaynaklı bu döngüye gerilim katmaz. Gerilim gelmesi için ikinci bir kaynak ya da risk (kuraklık, kötü hasat, kısa gün) gerekir, bu da yeni bir oyun demek. Rafta yer kaplamaya değmez.
**Ekran görüntüleri:** …/tohumpayi/ilk.png, …/tohumpayi/orta.png, …/tohumpayi/son.png (kayıp), …/tohumpayi/son-kazanc.png, …/tohumpayi/telefon-orta.png

### 3. Yangın Kuşağı (oyun/yangin-kusagi) — DÜZELT ("saçma" bulunan oyun büyük ihtimalle bu)
**İlk izlenim:** Ormanda imleç gezdirip ağaç kesiyorsun. Alttaki satıra göre "yanan kareyi söndürmek 2 odun" tutuyor. Bu ilk okumada mantıksız geldi: ateşi odunla mı söndürüyorum? Hazırlık süresinde ne yapacağım belli değil, çünkü hangi ağacın tutuşacağı henüz gösterilmiyor. **Gerçek:** Asıl strateji, uyarı süresinde (3,5 sn) kırmızı ağacın komşularını kesip ateş kuşağı açmak. Odunun tek işi söndürme.
**Oynanış:** Sezgisel acemi, yangın başlayınca yanan karelere tıkladı. 0 odunla söndürme yapılamıyor ve ekranda hiçbir uyarı çıkmıyor. Bütün orman 1. dalgada yandı, 21 sn'de "Orman bitti". Hiçbir şey yapmayan oyuncu 3. dalgada kaybetti (44 sn). Kuralı bilen strateji (uyarıda komşuları kes, odun varsa söndür) fareyle de dokunmayla da 8/8 dalgayı rahat kazandı (19–24 ağaç kaldı).
**Sorunlar:**
- Tema ile mekanik uyuşmuyor: odunla yangın söndürülmüyor. Oyunun 1. dalgası 0 odunla başlıyor, yani ilk içgüdüsel hamle (ateşe tıkla) sessizce boşa çıkıyor.
- Oyunun asıl fikri ("komşuyu keserek ateşi kes") ekranda hiçbir yerde söylenmiyor. 6 sn'lik hazırlık süresi işe yaramıyor.
- Klavyede imleç basılı tutunca kaymıyor, her kare için ayrı basmak gerekiyor. 3,5 sn'lik uyarıda klavyeyle yetişmek neredeyse imkânsız. Fare ve dokunma iyi çalışıyor ama ekrandaki talimat yalnızca klavyeden söz ediyor.
**En küçük düzeltme:** (1) "Odun" yerine "su" ya da "kova" kullan; kesmek kaynak vermesin, oyun 2 kovayla başlasın, her dalga +1 kova versin. (2) İlk uyarıda ekrana "Kırmızı ağacın çevresini kes, ateş boşluğu geçemez" yaz. Kaynak yetmezken tıklanınca "kova yok" uyarısı göster. (3) İpucu satırına "dokun/tıkla" ekle ve tuşa basılı tutunca imleç kaysın.
**Ekran görüntüleri:** …/yangin-kusagi/ilk.png, …/yangin-kusagi/orta.png, …/yangin-kusagi/son.png, …/yangin-kusagi/son-skilled.png, …/yangin-kusagi/telefon-son.png

### 4. Yığın Dengesi (oyun/yigindenge) — RAFA KOY
**İlk izlenim:** Sallanan bloğu doğru anda bırakıp kule yap. "Ağırlık merkezini dayanakta tut" ipucu ekranda. **Gerçek:** Aynısı. Bloklar kesilmiyor, toplam ağırlık merkezi alttaki bloğun dışına taşarsa kule devriliyor.
**Oynanış:** Hassasiyet ±20 px iken 3, 5 ve 29 puanda kule devrildi; ±10 px'te 60 sn'de 111 puana çıktı; ±60 px'te 1 puanda bitti. Bloğu hemen bırakmak "ıskaladı" ile bitti. Dokunmayla 44 puan alındı. Kurallar 10 sn içinde anlaşılıyor, kamera kuleyle birlikte yükseliyor.
**Sorunlar (küçük):** "Denge payı" çubuğunun ne anlattığı yazmıyor, oyuncu ne zaman tehlikede olduğunu sezemiyor. Devrilme bazen birkaç blok sonra, önceki kötü bırakışın birikmesiyle geliyor ve oyuncu nedenini görmüyor. Kazanma hedefi yok, görsel çeşitlilik az. Bunlar cila meselesi, kesmeyi gerektirmiyor.
**Ekran görüntüleri:** …/yigindenge/ilk.png, …/yigindenge/orta.png, …/yigindenge/son.png, …/yigindenge/telefon-son.png

### 5. Yörünge Avı (oyun/yorunge-avi) — DÜZELT
**İlk izlenim:** Yıldız çevresinde dönen gemi; hızlan veya yavaşla, yeşil halkaya değ. Hızlanınca neden yörüngenin karşı tarafının yükseldiği sezgisel değil; mavi noktalı tahmini yol olmasa çözülemez. **Gerçek:** README de aynısını söylüyor. Kontroller doğru belgelenmiş ama fizik çok hassas.
**Oynanış:** Acemi gibi Boşluk'a 0,8 sn basmak hızı 110'dan 166'ya çıkarıp kaçış hızını (~155) aşıyor; 2 sn'de "uzaya savruldun". Freni 0,8 sn tutmak 2 sn'de yıldıza düşürüyor. Tahmini yolu halkaya göre büken yarı otomatik strateji 4 denemede 2, 4, 4, 7 işaret aldı ve hepsi "Yakıt bitti" ile sonlandı (15'e hiç yaklaşamadı). Dokunmayla (sol yarı fren, sağ yarı itki) 0 işaret.
**Sorunlar:**
- İtki çok güçlü: yarım saniyelik basış ölümcül. Ayrıca yakıt her saniye kendiliğinden 4 azalıyor, yani gizli bir sayaç var. Neredeyse kusursuz bilgiyle oynayan bir kontrolcü bile 7'de kaldı. İlk deneyim "2 saniyede öldüm, neden?" oluyor.
- Oyun sırasında R çalışmıyor, yalnızca oyun bitince yeniden başlatıyor. README ve ekrandaki ipucu "R: yeniden" diyor.
- Canvas üstündeki ipucu yalnızca klavyeden söz ediyor. Dokunma bölgeleri (sol ve sağ yarı) görsel olarak işaretli değil.
**En küçük düzeltme:** (1) `THRUST`'ı yaklaşık yarıya indir, sabit yakıt kaybını (`DRAIN`) kaldır ya da 1'e düşür. (2) İlk işaret, mevcut yörüngeye yakın ve tek kısa itkiyle ulaşılabilir bir yerde çıksın (öğretici). (3) R oyun sırasında da yeniden başlatsın, telefonda iki yarıya "◀ yavaşla / hızlan ▶" etiketi koy.
**Ekran görüntüleri:** …/yorunge-avi/ilk.png, …/yorunge-avi/orta.png, …/yorunge-avi/son.png, …/yorunge-avi/son-guide.png, …/yorunge-avi/telefon-son.png

(… = (yerel denetim klasörü)/)

### Doğrulanamayanlar
- Ses hiç dinlenmedi. Dokunma testleri Playwright'ın mobil öykünmesiyle yapıldı (touchscreen.tap ve fare sürüklemesi), gerçek telefonda denenmedi.
- "İnsan benzeri" oynanışlar betikle yapıldı. Tepki süreleri yaklaşık değerler; sonuçlar kesin zorluk ölçümü değil, yön gösterici.
