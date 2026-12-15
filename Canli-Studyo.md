# Canlı stüdyo

Ofisi-Ac.cmd ile başlat. Ana görünümde WebGL ile on iskelet ayrı ayrı hareket eder. Bu görünüm için live klasörü, living.js ve three.min.js dosyaları da gereklidir. WebGL kurulamazsa kayıtlı çekim gösterilir. Kamera menüsündeki yakın çekimler önceden kaydedilmiştir ve bu çekimler sırasında canlı sahne durur.

Sekiz masa çalışanı kartlarından kahve molasına gönderilebilir. Otomatik molalar Ayarlar üzerinden kapatılabilir. Toplantı masasından Atlas, Titan ve Luna çağrılır. Kahve molası ile toplantı aynı yolu kullandığı için sırayla gerçekleşir.

Blender kaynaklarından live dosyalarını üretmek için Ajan-Studyo.blend açıkken export-live.py kullanılır. Arayüz derlemesi node assemble.cjs ile yapılır. node routes.cjs hızlandırılmış rota testi, node full-test.cjs ise görüntülü durum testi yapar.
