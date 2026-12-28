# Exodex • Tank Atölyesi

Exodex-Atolye.html dosyasını WebGL 2 destekleyen bir tarayıcıda aç. Dosya tek başına çevrimdışı çalışır. Örnek 45P akvaryum 45 × 27 × 30 cm ölçülerindedir. Model yalnızca bir ayar değiştiğinde veya görünümü değiştirdiğinde yeniden çizilir.

## İlk yerleşimin

1. Tank sekmesinde hazır bir ölçü seç veya üç boyutu santimetreyle gir. Boş tank düğmesi ölçüleri korur, tüm içeriği kaldırır. Geri al düğmesiyle geri dönebilirsin.
2. Malzeme, taban kalınlığı ve su seviyesini belirle. Su yüzeyinin yüksekliği tankın dibinden ölçülür.
3. Üst görünümde alt sıradan bir kaya, kök veya bitki ekle. Nesneyi sürükle. Kesin konum için Nesneler sekmesinden soldan ve arkadan uzaklığı gir. Boyutu ve açıyı aynı panelden değiştir.
4. Ön ve Yan görünümleriyle yüksekliği kontrol et. 3D görünümde boşluğu sürükleyerek tankın çevresinde dön. Yakınlaştırmak için fare tekerleği, iki parmak veya + ve − düğmelerini kullan. Shift ile sürükleyerek veya farenin sağ tuşuyla görünümü kaydır. Köşeli çerçeve simgesi tankı ekrana sığdırır.
5. Cetvel, ızgara ve temsili balıklar kendi düğmeleriyle açılıp kapanır. Balıklar yalnızca ölçek içindir. Su derinliği 3 cm'nin altındayken görünmezler.

## Saklama

Kaydet düğmesi yerleşimi bir JSON dosyası olarak indirir. Exodex içindeki düğmede İndir yazar. Klasör düğmesi bu dosyayı yeniden açar. Kamera düğmesi görünümü PNG olarak kaydeder. Geri almak için Ctrl+Z veya ⌘Z, yinelemek için Ctrl+Y veya ⇧⌘Z kullan.

Exodex içinde Araçlar bölümünden 3D Kurulum Simülasyonu'nu aç. Plan olarak kaydet seçeneği ölçüleri, tabanı, su seviyesini, yerleşimi ve ayrıca seçtiğin canlı listesini yeni bir plana kaydeder. Atölyenin altında Kayıtlı planı aç listesinden geri yükleyebilirsin. Ortam ve tank biçimi altında klasik görünüme geçebilirsin. Eski hareketli örnek, tatlı su için sayfanın altındadır.

## Hacim ve sınırlar

Brüt litre hesabında en, derinlik ve yükseklik çarpılıp 1000'e bölünür. Su derinliği, doluluk yüzdesine karşılık gelen yükseklikten taban kalınlığı çıkarılarak hesaplanır. Sonuç negatifse sıfır alınır. Tahmini su için taban alanı bu derinlikle çarpılıp 1000'e bölünür. Cam kalınlığı, dekor hacmi ve tabandaki boşluklar dahil edilmez.

Dikdörtgen ve küp tanklarda en 5–300 cm, derinlik 5–200 cm ve yükseklik 5–150 cm olabilir. En çok 8 kaya, 6 kök ve 24 bitki eklenebilir. Nesneler tabana oturur ve tankın içine sığdırılır. Birbirlerinin içine girebilirler. Fizik, akıntı, canlı sağlığı veya malzeme dayanımı hesaplanmaz.

## Kaynak

Node.js ve npm bulunan bir bilgisayarda bu klasörde `npm install` ve ardından `npm run build` çalıştırmak tek dosyalık HTML üretir. WebGL sahnesi Three.js, arayüz Manrope kullanır. Lisanslar HTML dosyasının sonundadır. Türkçe varsayılandır. İngilizce için adrese `?lang=en`, Almanca için `?lang=de` ekle.

Çevrimdışı paket içindeki river.bin dosyası hazır 3B geometrileri içerir. Yeniden derlemek için Blender gerekmez. Geometri kaynağı GitHub'da tools/forest45 dizininde, indirilebilir kaynak paketinde ise model klasöründedir.
