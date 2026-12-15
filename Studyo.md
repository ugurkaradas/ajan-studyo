# Ajan Ofisi • Stüdyo

Windows’ta Ofisi-Ac.cmd ile açılır. Yerel adres http://127.0.0.1:4187/

- İsim etiketine veya kişinin üzerine tıklayarak çalışan kartını aç.
- Kamera simgesi genel plan, kurgu, kayıt ve toplantı arasında geçiş yapar. Toplantı masasının ortasına tıklamak da toplantı çekimini açar.
- Yakınlaşmak için fare tekerleğini kullan. Kadrajı sürükleyerek değiştir. Ev simgesi başlangıç açısına döner.
- Ayarlarda isimleri gizleme ve tam ekran seçenekleri bulunur. Serbest 3B seçeneği önceki, stilize simülasyonu açar. Ayarlarından stüdyoya dönebilirsin.

## Görüntü ve hareket

Ajan-Studyo.blend ana çalışma alanını, Yayin-toplantisi.blend toplantıyı içerir. Ana sahnede 01 Genel, 02 Kurgu ve 03 Kayıt kameraları bulunur. Blender zaman çizelgesi 24 fps, 144 karedir. Kamera döngüleri 12 benzersiz kare/sn olarak örneklendi ve 24 fps H.264'e kodlandı. Etkileşim katmanı bu çekimler üzerinde çalışır. Önceden render edilmiş hareketler görev durumuna göre değişmez.

Ekip üç ayrı Renderpeople taramasından türetilen on rolden oluşur. Kullanıcının sağladığı Animated People FBX paketindeki Nathan, Sophia ve Manuel iskeletlerine oturma, baş, kol, el ve parmak hareketleri eklendi. Kıyafetlerin rengi, saç tonları ve aksesuarlar bazı rollerde farklıdır.

## Dosyalar

- Çalışan sürüm için index.html, simulation.html, studio3.png, studio-1.mp4 ile studio-4.mp4, server.mjs ve Ofisi-Ac.cmd aynı klasörde kalmalı.
- studio-v2.html, studio-view.js, portraits klasörü ve assemble.cjs ile arayüz yeniden oluşturulabilir. Komut `node assemble.cjs`. Eski build dosyaları önceki sürümlere aittir.
- Görevler tarayıcıda ofis1 anahtarında tutulur. Otomatik video üretimi bu aşamaya dahil değildir.
