# Exodex • Orman Deresi

45 × 27 × 30 cm ölçülerinde bir tatlı su akvaryumu. Örnekteki 12 Hengeli rasbora görselleştirme için seçildi. Balık sayısı bir stok önerisi değildir.

## Sahneyi açma

Exodex-45P.html dosyasını indirip WebGL 2 destekleyen bir tarayıcıda aç. İnternet bağlantısı gerekmez. Kamerayı döndürmek için sürükle. İki parmakla, fare tekerleğiyle ya da + ve − düğmeleriyle yakınlığı değiştir. Fotoğraf düğmesi sadece akvaryum görüntüsünü JPEG olarak kaydeder. Boşluk tuşu hareketi durdurur, 0 kamerayı sıfırlar. İşletim sisteminde azaltılmış hareket tercihi açıksa oynat düğmesiyle başlat.

Şafak, gündüz ve gece aydınlatmasını karşılaştırabilirsin. Ayarlar panelinden balık sayısını, akıntıyı, ışığı ve parlamayı ayarla. Düşük performansta pil tasarrufu çizim çözünürlüğünü ve kare hızını düşürür. Kamera ve ışık tercihleri sayfa kapanınca sıfırlanır.

## Exodex bağlantısı

Uygulamada Araçlar → 3D Kurulum Simülasyonu bölümünde Akvaryum ve Tatlı su seçiliyken Orman Deresi kartını aç. Örnek sadece açıldığında yüklenir. Kurulumda 1–24 Hengeli varsa aynı sayıyla başlar. Diğer durumlarda 12 balıkla açılır. Planın ölçülerini, dekorunu veya diğer türlerini kopyalamaz. Geri dönünce form korunur. Tek başına açarken `?lang=de&n=8` gibi bir sorgu eklenebilir. Dil seçenekleri tr, en ve de.

## Kaynaklar ve derleme

- `scene.js` gerçek zamanlı 3D çizimi ve hareketi, `layout.html` arayüzü ve metinleri içerir.
- `model.py` Blender sahnesini üretir. Cycles ile kum, kaya ve dalların dolaylı ışığını hesaplar. `river.bin` geometri, UV, normal ve dolaylı ışık verisini içerir.
- `River.blend` kaynak paketindeki düzenlenebilir geometri ve ışık sahnesidir. Balık gövdesi ve yüzgeçleri birer örnek olarak bulunur. Sürü, gözler, bitkiler, su, parçacıklar, kamera ve son efektler tarayıcıda oluşturulur. Son görüntüyü HTML dosyasında izle.

Hazır modelle yeniden derlemek için bu dizinde Node.js ve npm ile şu komutları çalıştır.

```sh
npm install
npm run build
```

Çıktı aynı klasördeki `Exodex-45P.html` dosyasıdır. Uygulamayı güncellerken dosyayı uygulamanın ana dizinine, `index.html` yanına kopyala.

Geometriyi koddan yeniden oluşturmak için önce model.py dosyasını düzenle. Blender 4.3.2 ile test edildi. Blender çalıştırılabilir dosyası PATH üzerinde olmalıdır. Bu komutlar River.blend ile river.bin dosyalarını yeniden yazar. Elle yaptığın düzenlemeleri önce ayrı kaydet.

```sh
npm run model
npm run build
```

## Görüntü teknikleri

- PBR malzemeler, üretilen renk dokuları ve teğet uzayında normal haritaları kum, kaya ve oduna uygulanır.
- Bitkiler, çakıllar ve balık parçaları aynı geometrinin örneklerini kullanır. Kuyruklar ve bitkiler köşe gölgelendiricisinde hareket eder.
- Yönlü ışığın 1024 × 1024 gölge haritası sabit dekor ve bitkiler için hesaplanır. Balıklar hareketli gölge üretmez.
- Dolaylı ışık Blender Cycles ile önceden hesaplanıp köşe renklerine kaydedilir. Işık moduna göre şiddeti değişir. Su kırınımları ve ışık huzmeleri görsel olarak modellenir.
- 820 parçacık akıntıyla hareket eder. Bloom, parlak alanların iki yönde bulanıklaştırılıp sahneye eklenmesiyle hesaplanır. Uygun cihazlarda HDR ara tamponu kullanılır.
- Balık hareketi yaklaşık yüzme rotalarına dayanır. Bu görsel örnek su kimyası, akışkanlar mekaniği veya canlı uyumluluğu hesabı yapmaz.

Three.js, fflate ve Manrope lisansları derlenen HTML dosyasının sonunda yer alır.
