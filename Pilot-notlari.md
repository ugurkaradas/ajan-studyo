# Ajan Ofisi • Hibrit kamera denemesi

`kamera.html` ile `Ofis-Hibrit.mp4` aynı klasörde durmalı. Tarayıcıda kamera düğmeleri ilgili video bölümünü tekrar oynatır. Yakınlaştırma, önceden render edilen görüntüyü büyütür.

Blender 5.3.1 ile hazırlanan `Ofis-Hibrit.blend` dosyasında 1. kare ana kamerayı, 49. kare Luna'yı, 85. kare Atlas'ı seçer. Dosya bağımsız açılır. Sahne 12 kare/sn hızında 120 kare içerir. Karakterlerin baş ve el hareketleri ile monitör grafikleri anahtar karelerle hareket eder. Uygulamadaki görevlerden veri almaz.

## Kaynaklar

Yüz geometrisinde kullanılan MakeHuman verileri CC0 olarak yayımlanmış. Her dosyanın başında lisans açıklaması bulunuyor.

- [Temel ağ](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) yerelde human.obj
- [Kadın yüzü için biçim verisi](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/caucasian-female-young.target) yerelde female.target
- [Erkek yüzü için biçim verisi](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/caucasian-male-young.target) yerelde male.target

Mobilyalar, gövde, kıyafet, saç, malzemeler ve aksesuarlar Blender betikleriyle oluşturuldu. İlk sahneyi pilot.py ve heads.py, son düzenlemeleri finish.py üretir. Kamera sayfası ana ofisin index.html dosyasından bağımsızdır.
