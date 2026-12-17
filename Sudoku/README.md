# Sudoku · Bir sayı daha

Bağımsız HTML/CSS/JavaScript web oyunu. Referans Queens dosyasının menü düzeni, ölçüleri ve basılan buton davranışı mavi paletle kullanıldı. Referans dosyası değiştirilmedi. Harici paket, CDN ve ağ bağlantısı gerektirmez.

## Çalıştırma

Bu klasörde `npm start` veya `node tools/serve.cjs`; ardından http://127.0.0.1:4173 adresini aç.
`index.html` dosyası doğrudan da açılabilir. `file://` altında Worker devre dışıdır; doğrulanmış stok kullanılır. Kayıt davranışı tarayıcının yerel dosya izinlerine bağlıdır. Android WebView'da yerel HTTP/asset-loader origin kullanılması önerilir; APK bu aşamada üretilmedi.

## Dosyalar

- `index.html`, `css/style.css`: Queens menüsüyle aynı düzen; responsive tahta, market ve skor defteri.
- `js/engine.js`: çözücü, tek çözüm doğrulama, üretim, çözüm tekniği puanlama.
- `js/worker.js`: üretimi ana ekranı kilitlemeden çalıştırır; 600 ms üretim bütçesi ve 900 ms dış zaman sınırı.
- `js/stock.js`: Kolay / Orta / Zor / Çok zor / Usta işi için 192 / 192 / 192 / 89 / 174 doğrulanmış puzzle. Toplam 839.
- `js/model.js`: hamleler, notlar, tam geri alma, puan ve istatistik filtreleri.
- `js/storage.js`: sürümlü kayıt ve tekrar işlemeye karşı korumalı ortak cüzdan.
- `js/app.js`: ekranlar, iki dil, ses/titreşim, süre, kayıt, animasyon ve geri tuşu.
- `tests/core.test.cjs`: anlamlı çekirdek testleri. `npm test` veya `node --test tests/*.test.cjs`.
- `tools/build-stock.cjs`: doğrulanmış stok derleyicisi; mevcut stok dosyasını yeniden yazar. Canlı sürümde stok değiştirmek için veri sürümü/migrasyon planı gerekir.

## Zorluk ve tekrar koruması

Zorluk silinen hücre sayısına bağlı değildir. Çözümleyici önce tek adayı, sonra gizli teki, sonra bölge/satır/sütun kesişimlerini ve çıplak çiftleri uygular. Mantıkla bitmeyen tahtaları MRV aramasındaki gerekli dallanma derinliğine göre çok zor (tek katman) veya usta işi (birden fazla katman) ayırır. Teknik sayıları ve derinlik kaydedilir. Bu belirli bir çözümleyicinin ölçüsüdür; evrensel insan zorluk standardı değildir. X-Wing, Swordfish ve zincir teknikleri şimdilik ayrıca tanınmaz.

Her stok tahtası tek çözüm ve tam zorluk filtresi testinden geçer. Kalıcı stok imleci ve görülen tahta anahtarları tekrarları engeller; stok başa dönmez. Stok bitince yalnızca yeni doğrulanmış üretim kabul edilir; üretim de zaman aşımına uğrarsa yeniden deneme gösterilir. Dönüştürülmüş tahtalar farklı rakam ve satır/sütun düzenleri kullanır; 8 temel puzzle/zorluk üzerinden türetilmiştir ve bazıları mantıksal olarak eşdeğerdir. Tarayıcı verilerini silmek tekrar korumasını sıfırlar.

## Puan ve hata bilgisi

Anlık puan yalnızca verilenler ve daha önce kanıtlanan çıkarımlardan türeyen kesin tek adaylara verilir. Aynı hücreyi silip yeniden yazmak veya geri almak puan üretmez. Diğer doğru yerleştirmelerin puanı zaferde topluca eklenir. Bir yanlış tahmin komşu hücreyi tek aday yaparsa bu yanlış zincir puan kazanamaz.

Giriş anındaki görsel/sesli geri bildirim gizli çözümü kullanmaz. Otomatik hata kontrolü yalnızca görünen satır, sütun ve bölge çakışmalarını işaretler. Çakışmasız yanlış tahmin özel bir tepki oluşturmaz. Gerçek doğru/yanlış deneme sayıları yalnızca bitmiş veya bırakılmış oyunların istatistiğine katılır; devam eden oyunun sayıları gizlenir. Not ekleme ve silme puan kazandırmaz. İpuçları açıkça çözümden bir sayı gösterir ve para ödülünü düşürür.

## İleride oyunları birleştirme

Tüm oyun verisi `logic-games.sudoku.v1`, ortak para `logic-games.wallet.v1` anahtarındadır. Cüzdan `{version, coins, transactions}` yapısını ve oyun adını içeren benzersiz işlem kimliklerini kullanır. Queens daha sonra aynı cüzdan modülüne bağlanabilir; mevcut Queens kayıtları henüz aktarılmaz. Ortak origin gerekir. Sudoku istatistikleri tüm Sudoku oyunlarını kapsar; liste yalnızca son 10 oyunu gösterir. Diğer oyunların kayıtları henüz entegre değildir.

Android wrapper geri olayını `window.SudokuBridge.back()` üzerinden aktarabilir. Tarayıcı geri tuşu da açık popup'ı kapatır, tahtada ayarları açar. Zafer/geçiş sırasında hamleler kilitlenir. Ses, titreşim, otomatik not temizleme ve hata kontrolü ayrı kapatılabilir. Süre oyun ekranında görünürken ilerler; menü, popup ve arka planda durur. Kayıt tahta, notlar, süre ve geri alma geçmişini içerir. Depolama kullanılamazsa görünür bildirimle oturum içi kayıt devam eder.

## Doğrulama

16 çekirdek testi başarıyla geçti: tüm 839 stok için tek çözüm/zorluk/tekrar, süre sınırı, not ve geri alma, sabit hücreler, puan suistimali, gizli çözüm bilgisinin puan/istatistik üzerinden sızmaması, zafer, kayıt geri yükleme, stok imleci, cüzdan ve filtreler.
Tarayıcıda menü → oyun, not → yeniden yükle → devam → geri al, dil değişimi, tüm sayıların tamamlanması ve zafer paneli kontrol edildi. 360 px mobil ölçümde yatay taşma yok. Gerçek Android cihaz/WebView ve APK testi henüz yapılmadı.
