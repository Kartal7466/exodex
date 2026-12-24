'use strict';
// Persistent catalog IDs. References are stored on each species card.
const riverNotes={
 "ref_corydoras_pastazensis":["Ekvador · Pastaza havzası, Bobonaza","b","a","karma"],
 "ref_corydoras_simulatus":["Kolombiya · Yukarı Meta","b","a","karma"],
 "ref_scleromystax_barbatus":["Brezilya kıyı akarsuları · Rio de Janeiro–Santa Catarina","Erişkin erkeğin alnında açık renkli çizgi ve yanaklarında fırçamsı çıkıntılar görülebilir.","a","karma"],
 "ref_otocinclus_cocama":["Peru · berrak derelerin bitkili kenarları","Dişi daha tıknaz olabilir. Küçük boy ayrımı zorlaştırır.","l","karma"],
 "ref_platystomatichthys_sturio":["Amazon havzası · Brezilya, Ekvador, Peru ve Venezuela","?","?","ayrı"],
 "ref_sorubim_lima":["Güney Amerika · birden çok nehir havzası","?","?","ayrı"],
 "ref_synodontis_petricola":["Tanganika Gölü · kuzeyde kayalık kıyılar","b","e","özel"],
 "ref_synodontis_nigriventris":["Kongo havzası · kıyı kesimleri","Dişi daha dolgun ve soluk renkli olabilir.","c","karma"],
 "ref_bagrichthys_macracanthus":["Güneydoğu Asya · bulanık, çamur tabanlı nehirler","p","?","küçük"],
 "ref_hyalobagrus_flavus":["Endonezya · Batang Hari havzası","Yumurta taşıyan dişinin karın bölgesi yeşilimsi görünebilir.","?","karma"],
 "ref_horabagrus_brachysoma":["Hindistan · Kerala, durgun gölcükler ve bataklıklar","?","?","küçük"],
 "ref_mystus_leucophasis":["Myanmar · Sittaung ve çevresindeki havzalar","p","?","ayrı"],
 "ref_pseudomystus_siamensis":["Kamboçya, Laos, Tayland ve Vietnam · dere ve nehirler","p","?","küçük"],
 "ref_bunocephalus_coracoideus":["Amazon havzası · küçük dere ve göller","b","e","karma"],
 "ref_asterophysus_batrachus":["Orinoco ve Negro havzaları · koyu renkli orman suları","Erkekte anal yüzgeç farklılaşır. Gençlerde ayırmak güçtür.","y","özel"],
 "ref_liosomadoras_oncinus":["Brezilya","Erkekte anal yüzgeç özelleşmiştir. Canlı doğuranlarla karıştırma.","y","özel"],
 "ref_poecilocharax_weitzmani":["Amazon ve yukarı Orinoco · yavaş orman dereleri","Erkekte sırt ve anal yüzgeç uzayabilir, gövde rengi belirginleşebilir.","c","özel"],
 "ref_aphyocharax_anisitsi":["Paraná havzası · küçük yan kollar","Erkek daha ince yapılıdır. Anal yüzgeçte küçük kancalar gelişebilir.","y","uzun"],
 "ref_knodus_borki":["Brezilya ve Kolombiya","b","?","uzun"],
 "ref_hyphessobrycon_wadai":["Brezilya · Yukarı Tapajós, berrak ve akıntılı dereler","b","e","karma"],
 "ref_astyanax_mexicanus":["Meksika ve Orta Amerika’nın kuzeyi · mağara formu","b","y","özel"],
 "ref_hyphessobrycon_columbianus":["Kolombiya · Acandí Nehri","Dişinin gövdesi dolgun, erkeğin yüzgeçleri daha gelişkin olabilir.","v","uzun"],
 "ref_hyphessobrycon_flammeus":["Brezilya · Rio de Janeiro kıyı nehirleri","Erkekte anal yüzgeç daha kırmızı, dişide gövde daha dolgun olabilir.","v","karma"],
 "ref_prionobrama_filigera":["Bolivya, Brezilya, Kolombiya, Ekvador ve Peru","Erkekte sırt yüzgeci uzayabilir, anal yüzgeçte siyah kenar oluşabilir.","e","karma"],
 "ref_hemigrammus_hyanuary":["Brezilya ve Peru · Janauari Gölü çevresi","b","v","karma"],
 "ref_thayeria_boehlkei":["Yukarı Amazon · mevsimsel taşkın alanları","b","v","uzun"],
 "ref_iguanodectes_geisleri":["Madeira, Negro ve Orinoco havzaları · bitkili dereler","r","?","karma"],
 "ref_inpaichthys_kerri":["Brezilya · Aripuanã Nehri","Yağ yüzgeci erkekte mavi, dişide turuncu veya kızıl görünebilir.","e","karma"],
 "ref_axelrodia_riesei":["Kolombiya · Yukarı Meta’nın bitkili kesimleri","r","e","karma"],
 "ref_copella_arnoldi":["Brezilya ve Guyanalar · yavaş akan orman kolları","f","j","karma"],
 "ref_copella_meinkeni":["Brezilya ve Venezuela · bitkili yağmur ormanı dereleri","f","l","karma"],
 "ref_pyrrhulina_spilota":["Peru · küçük dereler ve su basan ormanlar","f","g","karma"],
 "ref_hasemania_nana":["Brezilya · Minas Gerais, São Francisco havzası","r","v","uzun"],
 "ref_hyphessobrycon_roseus":["Fransız Guyanası · Maroni ve Oyapock","Aynı yaştaki dişiler biraz daha iri olabilir.","y","karma"],
 "ref_arnoldichthys_spilopterus":["Nijerya · Aşağı Nijer ve Ogun","Erkekte anal yüzgeç sarı veya turuncu zemin üzerine koyu bantlı, dişide daha saydamdır.","e","özel"],
 "ref_alestopetersius_caudalis":["Kongo Demokratik Cumhuriyeti","f","e","karma"],
 "ref_carnegiella_strigata":["Güney Amerika · dalların sarktığı koyu renkli orman suları","b","y","karma"],
 "ref_carnegiella_marthae":["Brezilya ve Venezuela · gölgeli orman suları","b","?","karma"],
 "ref_carnegiella_myersi":["Kolombiya, Ekvador, Peru ve Bolivya · gölgeli orman suları","b","?","karma"],
 "ref_nannostomus_beckfordi":["Güney Amerika · bataklıklar ve yavaş akan nehirler","Erkeklerde ince gövde ve yoğun kırmızı renk görülebilir.","v","karma"],
 "ref_nannostomus_eques":["Brezilya ve Peru · bitkili, sakin yan kollar","Erkekte anal yüzgeç iri, dişide karın hattı dolgun olabilir.","v","karma"],
 "ref_nannostomus_marginatus":["Güney Amerika · yoğun bitkili yan kollar","r","v","karma"],
 "ref_nannostomus_mortenthaleri":["Peru · bitki örtüsü yoğun durgun kesimler","r","v","karma"],
 "ref_nannostomus_trifasciatus":["Bolivya, Brezilya, Guyana ve Peru · sakin sular","r","v","karma"],
 "ref_nannostomus_unifasciatus":["Batı Amazon · yoğun bitkili kıyı suları","r","v","karma"],
 "ref_aulonocara_hansbaenschi":["Malavi Gölü · kayalık kıyı ve kum arasındaki geçiş","m","m","malavi"],
 "ref_aulonocara_jacobfreibergi":["Malavi Gölü · kaya ve kum geçişleri","m","m","malavi"],
 "ref_aulonocara_stuartgranti":["Malavi Gölü · yer yer kayalık kıyı kesimleri","m","m","malavi"],
 "ref_dimidiochromis_compressiceps":["Malavi Gölü","Erkeklerde gövde mavileşebilir, yüzgeçlerde turuncu ve kırmızı tonlar görülebilir.","m","malavi"],
 "ref_iodotropheus_sprengerae":["Malavi Gölü · Boadzulu ve Chinyankwazi çevresindeki kayalıklar","Erkekte anal yüzgeç uzayabilir. Yumurta beneklerini tek başına ölçüt alma.","m","malavi"],
 "ref_labeotropheus_trewavasae":["Malavi Gölü · kayalık kıyılar","Erkekte yumurta benekleri daha fazla olabilir. Renkler popülasyona göre değişir.","m","malavi"],
 "ref_maylandia_aurora":["Malavi Gölü · doğu kıyıları","m","m","malavi"],
 "ref_maylandia_callainos":["Malavi Gölü · Nkhata Körfezi’nin derin kayalıkları","R","m","malavi"],
 "ref_melanochromis_auratus":["Malavi Gölü · tortulu kayalıklar","d","m","malavi"],
 "ref_melanochromis_chipokae":["Malavi Gölü · güneybatıdaki kayalıklar","d","m","malavi"],
 "ref_nimbochromis_fuscotaeniatus":["Malavi Gölü","Erkek mavi gövde ve kırmızı yüzgeç, dişi gümüşi kahverengi tonlar gösterebilir.","m","malavi"],
 "ref_nimbochromis_livingstonii":["Malavi Gölü ve Yukarı Shire","Kur döneminde erkekte mavi parıltı güçlenebilir.","m","malavi"],
 "ref_nimbochromis_polystigma":["Malavi Gölü","Kur döneminde erkekte mavi parıltı güçlenebilir.","m","malavi"],
 "ref_nimbochromis_venustus":["Malavi Gölü · derin kumluklar","Erkekte özellikle baş bölgesinde mavi tonlar belirginleşir.","m","malavi"],
 "ref_placidochromis_electra":["Malavi Gölü · sığ kesimler","R","m","malavi"],
 "ref_pseudotropheus_crabro":["Malavi Gölü · derin kayalıklar","Erkek çoğu zaman iri ve koyudur. Anal yüzgeç benekleri tek başına belirleyici olmaz.","m","malavi"],
 "ref_pseudotropheus_demasoni":["Malavi Gölü · Pombo kayalıkları","Dişi ve erkekte desen benzerdir. Çizgilerden güvenilir ayrım yapılamaz.","m","malavi"],
 "ref_pseudotropheus_johannii":["Malavi Gölü · Masinje kayalıkları","Erkekler mavi ve siyah, dişiler sarı ve turuncu tonlar gösterebilir.","m","malavi"],
 "ref_pseudotropheus_saulosi":["Malavi Gölü · derin kayalıklar","Erişkin erkek mavi ve siyah bantlı olabilir. Sarı renk dişilerde, gençlerde ve baskılanmış erkeklerde görülebilir.","m","malavi"],
 "ref_sciaenochromis_fryeri":["Malavi Gölü · kayalık kıyı geçişleri","m","m","malavi"],
 "ref_altolamprologus_compressiceps":["Tanganika Gölü · dik kayalık yamaçlar","Erkek daha yüksek gövdeli ve uzun yüzgeçli olabilir.","c","tanganika"],
 "ref_cyathopharynx_furcifer":["Tanganika Gölü","V","m","tanganika"],
 "ref_cyprichromis_leptosoma":["Tanganika Gölü · dik kayalıkların açık su tarafı","Erkekte renkler daha belirgin olabilir.","m","tanganika"],
 "ref_julidochromis_marlieri":["Tanganika Gölü · tortulu kayalıklar","Dişi daha iri olabilir. Ayrım güçtür.","c","tanganika"],
 "ref_julidochromis_transcriptus":["Tanganika Gölü · kuzeybatıdaki kayalıklar","Dişi daha iri olabilir. Ayrım güçtür.","c","tanganika"],
 "ref_lamprologus_ocellatus":["Tanganika Gölü","Dişinin sırt ve anal yüzgeçlerinde beyaz kenar görülebilir. Erkek genellikle daha iridir.","s","tanganika"],
 "ref_lamprologus_signatus":["Tanganika Gölü · çamurlu tabanlar","Erkekte gövde yanlarında, kuyrukta ve sırtta dikine bantlar belirginleşir.","s","tanganika"],
 "ref_neolamprologus_brichardi":["Tanganika Gölü · kayalıklar","F","c","tanganika"],
 "ref_neolamprologus_leleupi":["Tanganika Gölü · kayalık kıyılar","Dişi daha küçük ve dolgun olabilir. Dış görünüşten kesin ayrım güçtür.","c","tanganika"],
 "ref_ophthalmotilapia_ventralis":["Tanganika Gölü · kayalıklar","V","m","tanganika"],
 "ref_xenotilapia_flavipinnis":["Tanganika Gölü · kum zemin üzeri","?","M","tanganika"],
 "ref_anomalochromis_thomasi":["Gine, Liberya ve Sierra Leone · sığ orman dereleri","B","t","karma"],
 "ref_pelvicachromis_subocellatus":["Batı ve Orta Afrika · bitki örtüsü yoğun dereler","Erkekte sırt ve anal yüzgeçler uzar. Kur döneminde dişi daha renkli olabilir.","c","özel"],
 "ref_pelvicachromis_taeniatus":["Benin ve Nijerya · orman akarsuları","f","c","özel"],
 "ref_steatocranus_casuarius":["Aşağı Kongo havzası","h","c","özel"],
 "ref_nanochromis_parilus":["Aşağı Kongo · akıntı kenarındaki sakin kesimler","Kur döneminde dişide mor tonlar görülebilir. Erkek genellikle daha iri ve uzun yüzgeçlidir.","c","özel"],
 "ref_vieja_maculicauda":["Orta Amerika · Belize’den güneye","h","t","ayrı"],
 "ref_mayaheros_urophthalmus":["Orta Amerika · bataklıklar ve yavaş akan nehirler","f","g","ayrı"],
 "ref_amphilophus_citrinellus":["Kosta Rika ve Nikaragua · San Juan havzası","h","c","ayrı"],
 "ref_hypsophrys_nicaraguensis":["Kosta Rika ve Nikaragua · San Juan ve Matina havzaları","Erkekte alın çıkıntısı gelişebilir, dişide yandaki siyah şerit korunabilir.","t","ayrı"],
 "ref_neetroplus_nematopus":["Nikaragua ve Kosta Rika · göller ve akarsular","F","c","ayrı"],
 "ref_mesoheros_festae":["Ekvador ve Peru · orta büyüklükte nehirler","Dişide kırmızı renk ve koyu bantlar kalıcı olabilir. Erkek daha iri büyüyebilir.","c","ayrı"],
 "ref_acarichthys_heckelii":["Güney Amerika · Essequibo havzası dahil","b","t","özel"],
 "ref_pterophyllum_altum":["Kolombiya ve Venezuela · kıyı bitkilerinin arası","A","l","özel"],
 "ref_pterophyllum_leopoldi":["Brezilya ve Guyana · Amazon havzası ve Rupununi","A","l","özel"],
 "ref_hypselecara_temporalis":["Brezilya, Kolombiya ve Peru","h","t","ayrı"],
 "ref_geophagus_altifrons":["Brezilya · Orta Amazon’un kumlu ve çamurlu tabanları","?","o","küçük"],
 "ref_satanoperca_jurupari":["Güney Amerika · Amazon havzası","B","m","küçük"],
 "ref_satanoperca_daemon":["Yukarı Orinoco · koyu renkli sular","?","T","küçük"],
 "ref_mesonauta_festivus":["Bolivya, Brezilya, Paraguay ve Peru","Erkekte göğüs ve anal yüzgeçler uzayabilir. Ayrım zordur.","l","küçük"],
 "ref_biotodoma_cupido":["Amazon ve Orinoco · sakin gölcükler ve durgun kollar","Erkekte gövde yüksek, sırt ve kuyruk yüzgeçleri uzamış olabilir.","T","özel"],
 "ref_geophagus_brasiliensis":["Brezilya ve Uruguay · kıyı nehirleri","h","T","ayrı"],
 "ref_heros_efasciatus":["Amazon havzası","Erkekte yanak deseni ile sırt ve anal yüzgeçlerin gelişimi dikkat çekebilir.","t","küçük"],
 "ref_apistogramma_borellii":["Güney Amerika · sığ dere ve yan kollar","f","c","özel"],
 "ref_apistogramma_nijsseni":["Carahuayte çevresi · orman gölgesindeki koyu renkli sular","Erkekte yanlar mavi, kuyruk kenarı daha parlak kırmızı olabilir.","c","özel"],
 "ref_apistogramma_trifasciata":["Paraná havzası · Arjantin, Brezilya ve Paraguay","f","c","özel"],
 "ref_apistogramma_bitaeniata":["Amazon havzası · sığ, koyu renkli dereler","f","c","özel"],
 "ref_cleithracara_maronii":["Guyanalar ve Venezuela · kıyı dereleri","F","T","karma"],
 "ref_dicrossus_filamentosus":["Orinoco havzası · Inírida çevresi","Erkek daha iri ve renkli olabilir. Kuyruk uçları lir biçiminde uzayabilir.","g","karma"],
 "ref_ivanacara_adoketa":["Brezilya · Orta Rio Negro’nun sığ, koyu renkli suları","f","?","özel"],
 "ref_laetacara_curviceps":["Aşağı Amazon · yoğun kıyı bitki örtüsü","f","T","karma"],
 "ref_nannacara_anomala":["Guyana ve çevresi · su basan savanlar","Erkekte baş ve yanlarda metalik mavi görülebilir.","g","özel"],
 "ref_etroplus_canarensis":["Hindistan · Kumaradhara ve Netravathi","?","t","özel"],
 "ref_pseudetroplus_maculatus":["Hindistan ve Sri Lanka · bitkili akarsular","Erkek daha iri ve sıcak renkli olabilir.","T","özel"],
 "ref_enteromius_fasciolatus":["Afrika · Angola, Botsvana ve Kongo havzası dahil","r","y","uzun"],
 "ref_pethia_nigrofasciata":["Sri Lanka · orman dereleri","r","v","uzun"],
 "ref_oreichthys_crenuchoides":["Hindistan · Batı Bengal, Jorai Nehri","Erkekte sarı, yelken biçimli sırt yüzgeci gelişir. Dişi daha yuvarlak gövdeli olabilir.","e","karma"],
 "ref_pethia_padamya":["Myanmar","Erkekte yan çizgi boyunca parlak kırmızı bir bant görülebilir.","e","uzun"],
 "ref_haludaria_fasciata":["Hindistan · hızlı akarsular","r","v","uzun"],
 "ref_dawkinsia_tambraparniei":["Hindistan · Tambraparni havzası","Erkekte sırtta uzun yüzgeç ışınları ve başta üreme çıkıntıları gelişebilir.","e","uzun"],
 "ref_sawbwa_resplendens":["Myanmar · Inle Gölü ve Salween havzası","Erkekte burun ve kuyruk uçlarında kırmızıya çalan turuncu belirgindir.","l","uzun"],
 "ref_eirmotus_octozona":["Batı Borneo, Malezya ve Tayland · koyu renkli orman akarsuları","b","?","özel"],
 "ref_oliotius_oligolepis":["Endonezya · Orta Sumatra","Erkekte sırt ve anal yüzgeç siyah kenarlı, dişi daha dolgun olabilir.","e","karma"],
 "ref_barbonymus_schwanenfeldii":["Güneydoğu Asya · Brunei, Kamboçya ve Endonezya dahil","b","e","ayrı"],
 "ref_luciosoma_setigerum":["Güneydoğu Asya · hızlı akan orman nehirleri","b","?","küçük"],
 "ref_cyclocheilichthys_janthochir":["Batı Kalimantan · Kapuas’ın turbalık dereleri","b","?","özel"],
 "ref_trigonopoma_pauciperforatum":["Endonezya, Malezya ve Singapur · turbalık orman suları","r","y","karma"],
 "ref_brevibora_dorsiocellata":["Malay Yarımadası ve Endonezya","b","e","karma"],
 "ref_rasbora_kalochroma":["Malay Yarımadası, Borneo ve Sumatra","b","e","küçük"],
 "ref_rasbora_trilineata":["Kamboçya, Endonezya, Laos, Malezya ve Tayland","b","v","küçük"],
 "ref_rasbora_vulcanus":["Endonezya","Erkekte turuncu gövde, dişide daha dolgun bir karın hattı görülebilir.","e","karma"],
 "ref_rasbora_borapetensis":["Güneydoğu Asya · Brunei, Kamboçya, Endonezya ve Laos dahil","r","e","karma"],
 "ref_boraras_urophthalmoides":["Kamboçya, Tayland ve Vietnam","r","e","karma"],
 "ref_devario_pathirana":["Sri Lanka · Nilwala havzası, Opatha","b","y","uzun"],
 "ref_danio_erythromicron":["Myanmar · Inle Gölü","Erkekte yüzgeçler turuncu veya kırmızı, dişide karın daha dolgun olabilir.","v","karma"],
 "ref_devario_sondhii":["Myanmar · güney Shan ve Salween havzası","b","?","uzun"],
 "ref_danio_choprae":["Kuzey Myanmar · Irrawaddy havzası","Erkek ince gövdeli olabilir. Kur döneminde renkleri belirginleşebilir.","y","uzun"],
 "ref_danio_tinwini":["Myanmar","b","e","karma"],
 "ref_devario_malabaricus":["Hindistan ve Sri Lanka","r","e","küçük"],
 "ref_danio_nigrofasciatus":["Kuzey Myanmar · akıntılı nehir kesimleri","b","v","uzun"],
 "ref_danio_kerri":["Tayland · Ko Yao Yai","Dişi daha mavi ve yüksek gövdeli, erkek daha sarı ve ince olabilir.","y","uzun"],
 "ref_opsarius_pulchellus":["Chao Phraya ve Mekong havzaları","Kur döneminde erkekte baş ve gövde üzerinde küçük çıkıntılar görülebilir.","y","özel"],
 "ref_syncrossus_hymenophysa":["Endonezya, Malezya ve Myanmar · göller ve akarsular","b","?","ayrı"],
 "ref_vaillantella_maassi":["Güneydoğu Asya · Borneo ve Sumatra","?","?","özel"],
 "ref_pangio_oblonga":["Güneydoğu Asya · Borneo, Cava ve Sumatra dahil","b","?","karma"],
 "ref_botia_kubotai":["Myanmar · Ataran Nehri","b","?","uzun"],
 "ref_yasuhikotakia_morleti":["Kamboçya, Laos ve Tayland","b","?","ayrı"],
 "ref_syncrossus_helodes":["Kamboçya, Laos, Tayland ve Vietnam · akarsu ve göller","b","?","ayrı"],
 "ref_sinibotia_pulchra":["Çin ve Vietnam · berrak, serin akarsular","b","?","özel"],
 "ref_yaoshania_pachychilus":["Çin · Guangxi, Xi Jiang sistemi","b","z","özel"],
 "ref_physoschistura_mango":["Myanmar","b","e","karma"],
 "ref_schistura_balteata":["Myanmar · eğimli ve hızlı akan üst kollar","?","?","özel"],
 "ref_mesonoemacheilus_triangularis":["Hindistan · tepelerden inen akarsular","Erkekte göz altında deri kıvrımı görülebilir. Dişi daha dolgun olabilir.","z","özel"],
 "ref_misgurnus_anguillicaudatus":["Doğu ve Güneydoğu Asya","Erkekte göğüs yüzgecinin ilk ışını kalınlaşır. Dişide karın dolgunlaşabilir.","y","özel"],
 "ref_xiphophorus_variatus":["Meksika","D","L","karma"],
 "ref_xenotoca_eiseni":["Meksika · dere, gölet ve kaynak suları","Erkeğin kuyruk sapında turuncudan kırmızıya değişen bir bölge görülebilir.","L","özel"],
 "ref_girardinus_metallicus":["Küba · göller, göletler ve akarsular","D","L","karma"],
 "ref_aphyosemion_australe":["Angola, Kamerun, Kongo Cumhuriyeti ve Gabon","f","a","özel"],
 "ref_aphyosemion_striatum":["Ekvator Ginesi ve Gabon · küçük akarsular","f","a","özel"],
 "ref_aphyosemion_bivittatum":["Güneybatı Kamerun ve güneydoğu Nijerya","f","y","özel"],
 "ref_fundulopanchax_gardneri":["Kamerun ve Nijerya","f","y","özel"],
 "ref_epiplatys_annulatus":["Gine, Liberya ve Sierra Leone","f","e","karma"],
 "ref_epiplatys_dageti":["Fildişi Sahili, Gana ve Liberya","f","e","küçük"],
 "ref_nothobranchius_rachovii":["Mozambik · alçak taşkın düzlükleri","R","k","ayrı"],
 "ref_aplocheilus_panchax":["Güney ve Güneydoğu Asya · Andaman Adaları dahil","f","v","küçük"],
 "ref_aplocheilus_lineatus":["Hindistan ve Sri Lanka · sakin akarsu kesimleri","f","v","küçük"],
 "ref_jordanella_floridae":["Kuzey Amerika · Florida","R","y","uzun"],
 "ref_oryzias_latipes":["Doğu Asya · Japonya ve Kore dahil","Erkekte gövde daha ince, sırt ve anal yüzgecin ışınları daha uzun olabilir.","O","karma"],
 "ref_oryzias_woworae":["Endonezya · Muna Adası","Her iki cinsiyet de renklidir. Erkekte renk yoğunluğu artabilir.","O","karma"],
 "ref_belontia_signata":["Sri Lanka · orta ve güney kesimlerin akarsuları","Gençlerde ayırmak güçtür. Erişkin erkekte kuyruk ışınları ve diğer tek yüzgeçler uzar.","B","belontia"],
 "ref_ctenops_nobilis":["Hindistan, Nepal ve Bangladeş","Alt çene profili erkekte daha kavisli olabilir. Ayrım çok ince farklara dayanır.","P","özel"],
 "ref_trichogaster_labiosa":["Güney Myanmar","Erkekte sivri uçlu sırt yüzgeci ve belirgin renkler görülebilir.","n","karma"],
 "ref_trichopodus_microlepis":["Kamboçya · Laos ve Tayland’a da taşınmış","Erkekte sırt yüzgeci sivri, karın yüzgeçleri turuncu veya kırmızı olabilir.","n","karma"],
 "ref_trichopodus_pectoralis":["Güneydoğu Asya · sakin akarsular","Erkekte sırt yüzgeci sivri, karın yüzgeçleri kızıl turuncu olabilir.","n","uzun"],
 "ref_betta_imbellis":["Endonezya ve Malay Yarımadası · alçak bataklıklar","f","n","özel"],
 "ref_parosphromenus_deissneri":["Endonezya · Bangka Adası","Hızlı renk değişimi ayrımı zorlaştırır. Ortama alışmış erkek daha renkli olabilir.","n","özel"],
 "ref_sphaerichthys_osphromenoides":["Borneo, Malay Yarımadası, Singapur ve Sumatra","Boğaz çizgisindeki farklar silik olabilir. Tek başına güvenilir ayrım sağlamaz.","o","özel"],
 "ref_trichopodus_trichopterus":["Kaynak akvaryumda üretilen opalin renk formunu tanıtır","Erkekte sırt yüzgeci daha uzun ve sivri uçlu olabilir.","n","uzun"],
 "ref_trichopsis_vittata":["Borneo, Cava, Sumatra, Tayland ve Vietnam","Erkekte anal yüzgeç biraz daha uzun olabilir.","n","karma"],
 "ref_chilatherina_bleheri":["Endonezya · Batı Yeni Gine","R","v","karma"],
 "ref_glossolepis_incisus":["Yeni Gine · Sentani Gölü","Erkek daha yüksek gövdeli ve renkli olabilir. Dişi çoğunlukla gümüşi tonlardadır.","v","karma"],
 "ref_melanotaenia_praecox":["Yeni Gine · Mamberamo Nehri’nin orta kesimleri","Erkekte kırmızı, dişide sarı veya turuncu yüzgeçler görülebilir.","v","karma"],
 "ref_glossolepis_wanamensis":["Papua Yeni Gine · Wanam Gölü","f","v","karma"],
 "ref_melanotaenia_australis":["Avustralya · kuzey ve batı","f","v","karma"],
 "ref_melanotaenia_duboulayi":["Avustralya · güney Queensland ve çevresinin kıyı havzaları","f","v","karma"],
 "ref_melanotaenia_lacustris":["Papua Yeni Gine · Kutubu Gölü ve çıkış kolu","Kur döneminde erkekte alın boyunca turuncu bir şerit oluşabilir.","v","karma"],
 "ref_melanotaenia_parkinsoni":["Yeni Gine · güney kıyıları","Erkeklerde renkler daha canlı olabilir.","v","karma"],
 "ref_melanotaenia_trifasciata":["Avustralya · Kuzey Toprakları ve Queensland","r","v","karma"],
 "ref_marosatherina_ladigesi":["Endonezya · Güney Sulawesi, Bantimurung","f","e","karma"],
 "ref_pseudomugil_luminatus":["Yeni Gine · bataklıklar","Erkekte yüzgeçler daha gösterişli olabilir.","e","karma"],
 "ref_pseudomugil_furcatus":["Papua Yeni Gine · doğu yağmur ormanlarındaki dereler","f","e","karma"],
 "ref_pseudomugil_signifer":["Avustralya · orman dereleri ve kıyı bölgeleri","f","e","karma"],
 "ref_bedotia_madagascariensis":["Madagaskar","Erkekte tek yüzgeçler daha renkli, dişide gövde daha dolgun olabilir.","v","küçük"],
};
const sexClues={
 b:'Erişkin dişinin karın hattı özellikle yumurtlama öncesinde dolgunlaşabilir.',
 p:'Erkekte anal yüzgeç önündeki genital çıkıntı uzamış olabilir. Balığı elle tutarak kontrol etme.',
 r:'Kur sırasında erkek daha canlı renkli, dişi daha dolgun gövdeli olabilir.',
 f:'Erkekte yüzgeç uzantıları ve renkler erişkinlikte belirginleşebilir.',
 m:'Erkek renklenebilir. Dişi ve gençler gümüşi gri kalabilir.',
 R:'Erkek aynı yaştaki dişiden daha iri ve renkli olabilir.',
 d:'Baskın erkek koyu mavi veya siyaha dönebilir. Altın tonları gençlerde ve baskılanmış erkeklerde de görülür.',
 V:'Erkekte karın yüzgeçleri uzayabilir ve renkler belirginleşebilir.',
 F:'Erkek daha iri olabilir. Sırt ve anal yüzgeçler uzayabilir.',
 h:'İri erkeklerde alın çıkıntısı gelişebilir. Çıkıntının olmaması dişiyi doğrulamaz.',
 B:'Erkek daha iri, yumurtlama öncesindeki dişi daha yuvarlak karınlı olabilir.',
 A:'Üreme dönemi dışında güvenilir ayrım güçtür. Erkekte üreme tüpü daha küçük ve sivri olabilir.',
 D:'Erkekte anal yüzgeç ince bir çiftleşme organına dönüşür. Bu yapıya gonopodyum denir.',
 '?':'Bu kartın kaynağında güvenilir bir dış ayrım ölçütü bulunmuyor.'
};
const broodNotes={
 a:['Yapışkan yumurta','Yumurtanın tutunduğu yüzeyi kaydet. Yerinden ayırmadan gözlemle.'],
 l:['Yaprak veya yüzey','Yumurtlama için geniş yapraklar ve benzeri yüzeyler kullanılabilir. Yaprakların altına da bak.'],
 c:['Kovukta yumurtlama','Kovuk girişine tekrarlanan ziyaretleri izle. Yuvayı açmadan, dışarıdan gözlemle.'],
 s:['Kabukta yumurtlama','Boş salyangoz kabuğu üreme alanı olabilir. Kullanılan kabuk ve çevresindeki savunmayı kaydet.'],
 g:['Yuva savunması','Ebeveynlerin yumurta veya yavru çevresinde savunduğu alan büyüyebilir. Komşulara kaçış yolu kaldığını kontrol et.'],
 j:['Su üstüne yumurta','Çift suyun dışındaki bir yüzeye sıçrayarak yumurta bırakabilir. Erkek su sıçratarak yumurtaları nemli tutar.'],
 t:['Zemine yumurta','Seçilen taban veya yüzeyde temizlik ve kur hareketleri görülebilir. Alanı bozmadan izle.'],
 T:['Ortak yavru bakımı','Yumurta bırakılan yüzeyin çevresinde iki ebeveynin bakım ve savunma rollerini ayrı kaydet.'],
 m:['Dişi ağızda taşır','Dişi yumurtaları ağzında kuluçkaya alır. Ağız hareketleriyle birlikte yem alımını ve süresini gözle.'],
 P:['Erkek ağızda taşır','Erkek yumurtaları ağzında taşır. Kuluçka sırasında rahatsız etmeden uzaktan izle.'],
 M:['Paylaşılan ağız kuluçkası','Kuluçkaya iki ebeveyn de katılabilir. Hangi bireyin taşıdığını tarihle kaydet.'],
 o:['Ağızda kuluçka','Yumurtalar ağızda korunur. Balığı yakalayarak ağzını kontrol etme.'],
 e:['Yumurta saçma','Yumurtalar farklı noktalara dağılır. Yetişkinlerle aynı ortamda ne kadarının kaldığını gözle.'],
 v:['Bitkiler arasında','İnce yapraklar arasında yumurta görülebilir. İlk gözlemin tarihini ve bitkiyi kaydet.'],
 y:['Yumurta bırakır','Yumurtanın konumunu ve erişkinlerin davranışını kaydet. Bu kartta ayrıntılı üreme koşulu yok.'],
 L:['Canlı doğum','Yavrular canlı doğar. İlk görüldükleri günü ve tahmini sayıyı kaydet.'],
 k:['Mevsimsel yumurta','Su çekildiğinde yumurtalar tabanda gelişimlerine ara verebilir. Dönemleri birbirinden ayrı kaydet.'],
 O:['Dışarıda yumurta kümesi','Yumurtalar dişinin karın altında bir süre asılı kalabilir. Bırakıldığı yüzeyi gözle.'],
 n:['Köpük yuva','Köpük kümeleri ve yuva çevresindeki davranış değişikliğini kaydet. Köpük tek başına döllenmeyi göstermez.'],
 B:['Ebeveyn bakımı','Ebeveynler yuva ve çevresinin korunmasında rol alabilir. Yaklaşan diğer balıkların geri çekilebildiğini kontrol et.'],
 z:['Sınırlı gözlem','Akvaryumda üreme bildirimleri sınırlı. Gözlem gününü, yavruların konumunu ve varsa fotoğrafını sakla.'],
 '?':['Bilgi sınırlı','Bu kaynakla akvaryumdaki üreme davranışı güvenilir biçimde açıklanamıyor.']
};
const neighborNotes={
 karma:'Kaynak karma akvaryumlarda bakıldığını bildiriyor. Komşuların hareketliliğini, erişkin boyunu ve yem erişimini ayrıca karşılaştır.',
 özel:'Özel koşulları paylaşan komşular seç. Aynı su değerlerini isteyen iki balığın davranışları farklı olabilir.',
 uzun:'Uzun yüzgeçli komşularla yüzgeç hasarı riski var. Özellikle yemleme sonrasında didikleme olup olmadığını izle.',
 küçük:'Küçük balıklarla birlikte bakım riskli. Erişkin ağız açıklığı ve komşuların boyu önemli.',
 ayrı:'Kaynak standart karma kurulum önermiyor. Bu tür için ayrı bir alanı değerlendir.',
 malavi:'Malavi cikletleriyle planlanır. Beslenme biçimi, kayalar arasındaki sınırlar ve erkeklerin rekabetini ayrıca değerlendir.',
 tanganika:'Tanganika cikletleriyle planlanır. Açık suyu, kabukları ve kayalık alanı hangi türlerin kullandığını karşılaştır.',
 belontia:'Çok küçük balıklar av olabilir. Benzer gövde yapısındaki labirentli balıklara karşı bölge savunabilir.'
};
function installStreams(species){
 for(const x of species){
  if(!Object.hasOwn(riverNotes,x.id))continue;
  const [area,hint,cycle,mode]=riverNotes[x.id],p=x.profile;
  x.river={area,sex:sexClues[hint]||hint,cycle,mode};
  p.behavior=neighborNotes[mode]+' '+p.behavior;
  p.cycle=broodNotes[cycle][1];
  if(x.id==='ref_belontia_signata'){
   p.dims=[120,30];p.facts.push(['Önerilen taban','120 × 30 cm']);
   p.home='Kökler ve dallarla görüşü böl. Sakin yüzeyde yüzücü bitkiler arasından hava alabileceği alanlar bırak.';
  }
 }
}
if(typeof module!=='undefined')globalThis.installStreams=installStreams;

// Card-level prompts, separate from the user's own dated observations.
const fieldPrompts={
 beta:['Yüzey ve dinlenme','Yüzen bitkiler arasında hava alabileceği boşluklara ve akıntıdan uzakta dinlendiği yapraklara bak.','Karidesleri kovaladığı saatleri ve yavruların görüldüğü noktaları ayrı yaz. Kovalamaların seyrekleşmesi kalıcı güvence vermez.'],
 hengeli:['Gölgeli yüzme şeridi','Yüzücü bitkilerin gölgesindeki sürüyle açık alandaki sürüyü karşılaştır. Sık bitkilerin yanında yüzme şeridi bırak.','Yemleme öncesi ve sonrası gruptan ayrılan bireylere bak. Geniş yaprakların altında ters dönen bir çift görürsen saati kaydet.'],
 pygmy:['Taban ve orta su','Orta suda grup halinde yüzebilir. İnce tabandaki besin arayışını ve ara sıra yüzeye çıkışını da izle.','Dibe ulaşan yemden her bireyin pay aldığını kontrol et. Bıyıkların görünüşünü aynı açıdan karşılaştır.'],
 dario:['Bitki arası avlanma','Küçük avları izlediği yaprak diplerini ve rakiplerini uzaklaştırdığı bölgeyi işaretle. Bitkilerle görüş hattını kes.','Sürü balıkları yemi aldıktan sonra Dario’nun gerçekten yuttuğu lokmaları gözle. Soluk renkli bir bireyi yalnızca rengine bakarak dişi sayma.'],
 espei:['Yaprak altı','Geniş yaprakların altındaki kur hareketlerini gruptaki kovalamalardan ayır.','Hengeli ile aynı alandaysa iki türün grup sayısını ayrı yaz.'],
 harle:['Bitkili kenarlar','Dikim sıklığı ile sürünün kullanabildiği açık alanı birlikte değerlendir.','Yumurtlama sırasında çiftin seçtiği yaprağı bozmadan gözle.'],
 chili:['Küçük ağız, küçük yem','Yemi gruptan uzak kalan bireylerin de alabileceği birkaç noktada izle.','Gölgeden çıkma süresini ve büyük komşuların yaklaşımını karşılaştır.'],
 guppy:['Kur ve dinlenme','Dişilerin kur davranışından uzaklaşabildiği bitkili bölümleri gözle.','Yavru sayısını ve yetişkinlerdeki kuyruk hasarını ayrı kaydet.'],
 neon:['Sürü düzeni','Işık açıldıktan sonraki renk değişimini gün boyunca süren solukluktan ayır.','Tek kalan bireyin yüzüşünü ve yem alışını takip et.'],
 honey:['Sakin yüzey','Yuva çevresinde kalan bireyle diğerlerinin yüzeye erişimini izle.','Aynı köşeye sürekli sıkıştırılan bir birey olup olmadığını kaydet.'],
 ancistrus:['Kovuk ve otlama','Gece hangi kök ve yüzeylerde beslendiğini gözle.','Kovuk ağzında bekleme ve diğer dip balıklarını uzaklaştırma davranışlarını kaydet.'],
 tiger:['Grup içi takip','Aktif sürünün kullandığı yatay mesafeyi ve dönüş noktalarını gözle.','Kovalamanın sürekli aynı komşuya yönelip yönelmediğini kontrol et.'],
 krib:['Yuva sınırları','Kovuk girişinden ne kadar uzağa kadar savunma yaptığını izle.','Tabanda yem arayan komşuların bu alandan kaçabildiğini kontrol et.']
};
function riverHealth(x){
 if(x.type!=='Kayıt')return '';
 if(x.section==='plants'){
  const pHealth=x.detail23?.health||'Yeni yaprakların rengini ve formunu eski yapraklarla karşılaştır. Sararma, delinme veya alg tutunmasını gözle.';
  return fold('Sağlık','<p>'+esc(pHealth)+'</p>'+desc('Yeni sürgünlerle eski yaprakları karşılaştır; sararma, delinme, erime veya alg birikimini ışık süresi, CO₂ ve gübreleme düzeniyle birlikte kaydet.')+
  note('Ani yaprak erimesinde çürüyen dokuları temizle; sıcaklık, KH, nitrat/fosfat ve ışık süresindeki ani değişimleri kontrol et.'));
 }
 if(x.section==='verte'){
  const vHealth=x.detail23?.health||'İştah, hareketlilik, deri değişimi ve dışkı düzenini düzenli olarak kaydet.';
  return fold('Sağlık','<p>'+esc(vHealth)+'</p>'+desc('Sıcaklık gradyanını, nemi, UVB kaynağını ve su kalitesini belirtilerle birlikte kaydet. Belirti tek başına tanı koydurmaz.')+
  note('Solunum güçlüğü, uyuşukluk, uzun süreli iştahsızlık veya doku hasarında gecikmeden egzotik canlılar konusunda deneyimli bir veterinere başvur.',true));
 }
 if(x.section==='inv'||x.section==='ants'){
  const iHealth=x.detail23?.health||'Davranış, kabuk/doku durumu ve ortam parametrelerini düzenli takip et.';
  return fold(x.watchOnly?'İzleme ve kontrol':'Sağlık','<p>'+esc(iHealth)+'</p>'+desc(x.watchOnly
   ?'Yoğunluk artışını ışık, yemleme ve bakım sıklığıyla birlikte kaydet. Ani kimyasal müdahaleler hedef dışı canlılara zarar verebilir.'
   :'Kabuk değişimi, doku açılımı veya koloni aktivitesini sıcaklık, nem/tuzluluk ve su değerleriyle birlikte kaydet. Omurgasızlar bakır ve pek çok ilaca karşı yüksek duyarlılık gösterir.'));
 }
 if(['algae','micro','fungi'].includes(x.section)){
  const mHealth=x.detail23?.health||'Yayılım hızını ışık süresi, besin yükü, akıntı ve havalandırma ile birlikte değerlendir.';
  return fold(x.watchOnly?'İzleme ve kontrol':'Bakım ve denge','<p>'+esc(mHealth)+'</p>'+desc('Değişimin başlangıcını, ışık süresini, besin/nem düzeyini ve bakım aralığını birlikte kaydet. Kalıcı çözüm çoğu zaman kök ortam dengesini düzeltmekle sağlanır.'));
 }
 if(!['fish0','fish1','fish2'].includes(x.section))return '';
 const isMarine=x.section!=='fish0';
 const risk=['neon','angel'].includes(x.id)?'Bu türde neon tetra hastalığı bildirilmiştir. Anormal yüzüşün birçok nedeni olabilir. Kesin ayrım için uzman incelemesi gerekir.':
 ['discus','aq_discus','fantail'].includes(x.id)?'Bu grupta solungaç parazitleri görülebilir. Sürtünme, hızlı soluma ve solgunluk başka nedenlerle de oluşabilir.':
 x.id==='beta'?'Yüzeyden hava almak olağandır. Dinlenirken zorlanma, yüzgeçte ilerleyen doku kaybı ve iştahtaki değişimi kaydet.':
 x.id==='pygmy'?'Tek tük yüzeye çıkıştan çok, grubun normaline göre artışı ve eşlik eden hızlı solumayı izle.':
 x.id==='dario'?'Yemi yakalayamama ile yeme ilgi göstermemeyi ayır. Karın hattını ve yutmayı aynı açıdan izle.':
 'Bu kartta türe özel hastalık yatkınlığı belirtilmemiş. İştah, solunum, yüzüş ve dış görünüşü balığın olağan haliyle karşılaştır.';
 const monitorNote=isMarine
  ?'Değişimin ne zaman başladığını ve kaç canlıyı etkilediğini kaydet. Sıcaklığı, tuzluluğu (özgül ağırlık), havalandırmayı ve biliniyorsa amonyak ile nitriti kontrol et. Belirti tek başına tanı koydurmaz.'
  :'Değişimin ne zaman başladığını ve kaç canlıyı etkilediğini kaydet. Sıcaklığı, havalandırmayı ve biliniyorsa amonyak ile nitriti kontrol et. Belirti tek başına tanı koydurmaz.';
 return fold('Sağlık','<p>'+esc(x.detail23?.health||risk)+'</p>'+desc(monitorNote)+
 note('Solunum güçlüğü, denge kaybı veya ani toplu kayıpta gecikmeden su canlıları konusunda deneyimli bir veterinere başvur.',true)+

 guideSource({scope:'Merck Veterinary Manual · Balık hastalıkları',source:'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish'}));
}
function streamPanel(x){
 if(!x.river)return riverHealth(x);
 const d=x.river;
 return fold('Köken ve üreme',facts([['Köken',d.area],['Üreme',broodNotes[d.cycle][0]]])+desc(x.profile.cycle)+guideSource(x))+
 riverHealth(x);
}
const microFish=['pygmy','chili','hengeli','espei','neon','cardinal','guppy','dario','aq_ember-tetra','aq_endlers-livebearer','aq_celestial-pearl-danio','ref_boraras_urophthalmoides','ref_paracheirodon_simulans'];
function riverPair(a,b){
 if(!a||!b||a.id===b.id||a.section!=='fish0'||b.section!=='fish0'||a.type!=='Kayıt'||b.type!=='Kayıt')return [];
 const ids=[a.id,b.id],has=id=>ids.includes(id),any=list=>list.some(has),messages=[];
 for(const [x,y] of [[a,b],[b,a]]){
  if((x.river?.mode==='uzun'||['tiger','aq_serpae-tetra'].includes(x.id))&&['guppy','beta','angel','fantail','aq_pearl-gourami'].includes(y.id))messages.push(x.name+' ile '+y.name+' · Uzun yüzgeçlerde didiklenme riski var.');
  if((['küçük','belontia'].includes(x.river?.mode)||['oscar','aq_pictus-catfish'].includes(x.id))&&microFish.includes(y.id))messages.push(x.name+' ile '+y.name+' · Erişkin boy farkını ve avlanma riskini değerlendir.');
  if(x.id==='ref_exodon_paradoxus')messages.push('Exodon diğer balıkların pullarını koparabilir. Ayrı bir yaşam alanını değerlendir.');
  if(x.id==='ref_cyphotilapia_gibberosa'&&microFish.includes(y.id))messages.push('Gibberosa küçük balıkları avlayabilir. Erişkin boy farkını değerlendir.');
  if(x.id==='ref_synodontis_multipunctatus'&&matchesRiver(y,'mouth')&&y.group.includes('iklet'))messages.push('Synodontis multipunctatus ağızda kuluçka yapan cikletlerin üremesini etkileyebilir.');
  if(x.river?.mode==='ayrı')messages.push(x.name+' için standart karma tank önerilmiyor.');
 }
 if(has('dario')&&any(['hengeli','neon','espei','harle','danio','tiger','guppy','aq_ember-tetra']))messages.push('Dario yemde geri kalabilir. '+(a.id==='dario'?b.name:a.name)+' beslenirken Dario’nun da yemi yakalayıp yuttuğunu gözle.');
 if(has('beta')&&any(['guppy','honey','aq_dwarf-gourami','aq_pearl-gourami','ref_belontia_signata']))messages.push('Beta ile '+(a.id==='beta'?b.name:a.name)+' arasında gösteriş, kovalama veya yüzey bölgesi rekabeti görülebilir.');
 if(has('pygmy')&&any(['krib','ram','aq_convict-cichlid','aq_bolivian-ram']))messages.push('Pigme çöpçü yem ararken çiftin savunduğu yuva alanına girebilir. Taban geçişlerini izle.');
 return [...new Set(messages)];
}
function riverStockNotes(x,t){
 if(x.section!=='fish0'||t.water!==0)return [];
 return [...new Set(t.stock.flatMap(z=>riverPair(x,item(z.id))))];
}
function commonWater(a,b){
 const ra=waterRanges(a),rb=waterRanges(b);
 return ['Su sıcaklığı','pH','GH','KH'].map(k=>{
  const u=ra[k],v=rb[k];
  if(!u||!v)return [k,'Veri eksik'];
  const l=Math.max(u[0],v[0]),h=Math.min(u[1],v[1]);
  return [k,l>h?'Kesişim yok':l===h?decimalTR(l)+waterUnit(k)+' · tek sınır':trRange([l,h],waterUnit(k))];
 });
}
function riverCompare([a,b]){
 if(!a||!b)return '';
 const risks=[],cautions=[],benefits=[];
 const txt=x=>[x.detail23?.behavior,x.detail23?.food,x.detail23?.social,x.guide?.behavior,x.profile?.behavior,x.profile?.diet,x.socialRisk,x.warning].filter(Boolean).join(' ').toLowerCase();
 const ta=txt(a),tb=txt(b);
 const isFish=x=>x.section?.startsWith('fish');
 const isPlant=x=>x.section==='plants';
 const isShrimp=x=>x.section==='inv'&&/karides|shrimp|neocaridina|caridina|amano|palaemon|lysmata|stenopus|alpheus/i.test((x.name+' '+x.latin));
 const isSnail=x=>x.section==='inv'&&x.group==='Yumuşakçalar';
 const isCoral=x=>x.section==='inv'&&['Mercanlar ve polipler','Deniz şakayıkları'].includes(x.group);
 const isAnemone=x=>x.section==='inv'&&x.group==='Deniz şakayıkları';
 const isCleanup=x=>['Kabuklular','Yumuşakçalar','Kırkayaklar'].includes(x.group)||/springtail|izopod|isopod|porcellio|armadillidium|cubaris/i.test((x.name+' '+x.latin));
 const isAlgaeEater=x=>isSnail(x)||/otocinclus|ancistrus|amano|nerit|tang|blenny|alg yiy|yosun/i.test((x.name+' '+x.latin+' '+txt(x)));

 // 1. Ortam (su/kara) uyumu
 const wCompat=(a.water===b.water)||(a.water===4)||(b.water===4)||(a.waterOptions?.includes(b.water))||(b.waterOptions?.includes(a.water))||
  ((a.water===1&&b.water===0)||(a.water===0&&b.water===1))&&/tatlı su|acı su/i.test(ta+tb);
 if(!wCompat){
  risks.push(`Farklı ortam gereksinimi: ${a.name} (${waterName(a)}) ile ${b.name} (${waterName(b)}) aynı yaşam alanında birlikte tutulamaz.`);
 }

 // 2. Ortak su / sıcaklık / nem parametre kesişimi
 const ra=waterRanges(a),rb=waterRanges(b);
 const keysToCheck=['Su sıcaklığı','Sıcaklık','pH','GH','KH','Özgül ağırlık','Nem'].filter(k=>ra[k]&&rb[k]);
 const paramRows=[];
 for(const k of keysToCheck){
  const u=ra[k],v=rb[k],l=Math.max(u[0],v[0]),h=Math.min(u[1],v[1]);
  if(l>h){
   paramRows.push([k,'Kesişim yok']);
   if(['Su sıcaklığı','Sıcaklık','pH','Özgül ağırlık'].includes(k)){
    risks.push(`${k} aralıkları kesişmiyor (${a.name}: ${trRange(u,waterUnit(k))} · ${b.name}: ${trRange(v,waterUnit(k))}).`);
   }else{
    cautions.push(`${k} hedefleri farklı (${trRange(u,waterUnit(k))} ve ${trRange(v,waterUnit(k))}).`);
   }
  }else{
   paramRows.push([k,l===h?decimalTR(l)+waterUnit(k)+' · tek sınır':trRange([l,h],waterUnit(k))]);
  }
 }

 // 3. Mevcut tatlı su balık çifti kuralları
 if(a.section==='fish0'&&b.section==='fish0'){
  for(const s of neighborWarnings(a,{water:0,stock:[{id:b.id}]}))cautions.push(s);
 }

 // 4. Çift yönlü tür etkileşim kuralları (avlanma, simbiyoz, fayda, resif/bitki uyumu)
 for(const [x,y,tx,ty] of [[a,b,ta,tb],[b,a,tb,ta]]){
  // Beta + Karides
  if(x.id==='beta'&&isShrimp(y)){
   risks.push(`Beta – Karides etkileşimi risklidir: Beta’nın avcılık içgüdüsü bireye göre değişir; özellikle yavru ve küçük cüce karidesler av olabilir. Birlikte denenecekse yoğun yosun/bitki ve geniş saklanma alanı şarttır.`);
  }
  // Balık / Kerevit / Amfibi + Karides veya Salyangoz
  if(x.id!=='beta'&&(isFish(x)||/kerevit|crayfish|yengeç|crab/i.test(x.name+' '+x.latin))&&(isShrimp(y)||isSnail(y))){
   if(/balon|puffer|tetradon|dichotomyctere|oscar|ciklet|cichlid|avcı|etçil|kabuklu|salyangoz|karides.*av|omurgasız.*av|aslan|trigger|müren|hawkfish|wrasse|dottyback/i.test(x.name+' '+x.latin+' '+tx)){
    risks.push(`${x.name}, ${y.name} için avlanma riski taşır; kabuklu ve yumuşakçalar doğal diyetinde yer alabilir.`);
   }else if(/küçük.*av|yavru.*av|didikle/i.test(tx)){
    cautions.push(`${x.name} özellikle küçük veya yavru ${y.name} bireylerini hedef alabilir; yoğun bitki ve saklanma alanı sağla.`);
   }
  }
  // Deniz balığı + Mercan / Anemon
  if(x.section==='fish2'&&isCoral(y)){
   if(isAnemone(y)&&/palyaço|clown|amphiprion|premnas/i.test(x.name+' '+x.latin)){
    benefits.push(`Simbiyotik fayda: ${x.name} ile ${y.name} doğal ortak yaşam kurabilir; anemon balığa koruma sağlarken balık anemonu havalandırır ve besin artıklarıyla destekler.`);
   }else if(/resif dışı|mercan.*yer|polip.*didik|resif uyumlu değil/i.test(tx)||x.socialRisk==='Yüksek'){
    risks.push(`Resif riski: ${x.name}, ${y.name} dokularını ve poliplerini didikleyebilir.`);
   }else if(/dikkatli|gözle|zaman zaman/i.test(tx)){
    cautions.push(`Koşullu resif uyumu: ${x.name} iyi beslenmediğinde ${y.name} poliplerine ilgi gösterebilir.`);
   }else{
    benefits.push(`${x.name} genel olarak resif uyumlu kabul edilir; ${y.name} ile sakin bir resif düzeni oluşturabilir.`);
   }
  }
  // Gobi + Pistol karides / Temizlik simbiyozu
  if(/gobi|cryptocentrus|stonogobiops|amblyeleotris/i.test(x.name+' '+x.latin)&&/pistol|alpheus/i.test(y.name+' '+y.latin)){
   benefits.push(`Simbiyotik ortaklık: ${x.name} gözcülük yaparken ${y.name} ortak yuvayı kazar ve korur.`);
  }
  if(/temizlik|cleaner|lysmata|labroides/i.test(x.name+' '+x.latin)&&y.section==='fish2'&&!/avcı|aslan|müren|trigger|hawkfish/i.test(ty)){
   benefits.push(`Parazit temizliği faydası: ${x.name}, ${y.name} üzerindeki dış parazit ve ölü dokuları temizleyerek stresin azalmasına yardımcı olabilir.`);
  }
  // Bitki + Balık / Karides / Salyangoz
  if(isPlant(x)&&(isFish(y)||isShrimp(y)||isSnail(y))&&wCompat){
   if(/bitki.*yer|bitki.*sök|otçul|japon|goldfish|silver dollar|skat|oscar|büyük ciklet|elma salyangozu|marisa/i.test(y.name+' '+y.latin+' '+ty)){
    cautions.push(`${y.name}, ${x.name} yapraklarını kemirebilir veya köklerini sökebilir; sert yapraklı epifitler daha dayanıklıdır.`);
   }else if(isShrimp(y)){
    benefits.push(`Faydalı etkileşim: ${x.name} yaprakları üzerinde oluşan biyofilm ${y.name} için doğal besin kaynağı ve kabuk değişiminde güvenli saklanma alanı sunar.`);
   }else if(isAlgaeEater(y)){
    benefits.push(`Faydalı etkileşim: ${y.name}, ${x.name} yapraklarındaki alg ve tortuyu temizleyerek bitkinin ışık alımını destekler.`);
   }else{
    benefits.push(`Faydalı etkileşim: ${x.name} sudaki nitratı tüketip oksijen üretirken ${y.name} için doğal saklanma ve stres azaltıcı ortam sağlar.`);
   }
  }
  // Biyoaktif temizlik ekibi (İzopod/Springtail) + Teraryum sürüngen/amfibi
  if(x.water===3&&isCleanup(x)&&y.section==='verte'&&y.water===3){
   benefits.push(`Biyoaktif temizlik faydası: ${x.name}, ${y.name} teraryumundaki dışkı, dökülen deri ve küf oluşumunu parçalayarak taban hijyenini destekler (zaman zaman ek canlı yem de olabilir).`);
  }
  // Katil salyangoz + Diğer salyangozlar
  if(x.id==='aq_assassin-snail'&&isSnail(y)&&y.id!=='aq_assassin-snail'){
   risks.push(`Avlanma riski: Katil salyangoz (${x.name}), ${y.name} dâhil diğer salyangoz türlerini avlayarak tüketir.`);
  }
  // Malezya trompet salyangozu + Bitki / Kumlu taban
  if(x.id==='new_malaysian_trumpet_snail'&&(isPlant(y)||isFish(y))&&wCompat){
   benefits.push(`Taban havalandırma faydası: ${x.name} kumun içinde hareket ederek tabanı havalandırır, artıkları temizler ve bitki köklerinin sağlıklı kalmasına destek olur.`);
  }
  // Yüzen bitki + Labirent balığı (Beta / Gurami)
  if(isPlant(x)&&x.group==='Yüzenler'&&/beta|betta|gurami|gourami|trichogaster|colisa/i.test(y.name+' '+y.latin)&&wCompat){
   benefits.push(`Köpük yuva ve gölge faydası: ${x.name} üst ışığı yumuşatır, yüzeyde sakin alan oluşturur ve ${y.name} için köpük yuva desteği sağlar.`);
  }
  // Makroalg + Mercan / Resif
  if(x.section==='algae'&&x.group==='Makroalgler'&&isCoral(y)){
   benefits.push(`Besin ihracı faydası: Refugium’daki ${x.name} sudaki fazla nitrat ve fosfatı tüketerek ${y.name} için daha temiz ve dengeli resif suyu sağlar.`);
  }
  // Dragonet / Mandarin + Kopepod
  if(/dragonet|mandarin|synchiropus/i.test(x.name+' '+x.latin)&&/kopepod|copepod|tisbe|tigger/i.test(y.name+' '+y.latin+' '+y.group)){
   benefits.push(`Temel besin kaynağı: Olgun tanktaki ${y.name} popülasyonu, sürekli canlı mikro av arayan ${x.name} için hayati doğal besindir.`);
  }
  // Amfibi + Balık veya Sürüngen
  if(x.group==='Amfibiler'&&isFish(y)){
   risks.push(`Amfibi – Balık riski: ${y.name}, ${x.name} bireyinin hassas derisine veya solungaçlarına zarar verebilir; büyük amfibiler ise küçük balıkları yutabilir. Ayrı tank önerilir.`);
  }
  if(x.group==='Amfibiler'&&y.group==='Sürüngenler'){
   risks.push(`Amfibi – Sürüngen riski: ${x.name} ile ${y.name} arasında deri salgısı toksisitesi, stres, parazit geçişi ve avlanma riski nedeniyle birlikte bakım önerilmez.`);
  }
  // Su kaplumbağası + Balık / Karides / Salyangoz / Bitki
  if(/su kaplumbağası|trachemys|sternotherus/i.test(x.name+' '+x.latin)&&(isFish(y)||isShrimp(y)||isSnail(y)||isPlant(y))){
   risks.push(`Fırsatçı avcı riski: ${x.name}, aynı tanktaki ${y.name} bireylerini avlayabilir veya parçalayabilir.`);
  }
  // Karınca + Diğer canlılar (veya iki farklı karınca)
  if(x.section==='ants'&&y.section==='ants'){
   risks.push(`Koloni savaşı riski: İki farklı karınca türü (${x.name} ve ${y.name}) aynı alanda kesinlikle kavga eder ve birbirini yok eder.`);
  }else if(x.section==='ants'&&!isPlant(y)&&!/springtail/i.test(y.name+' '+y.latin)){
   risks.push(`Koloni savunma riski: ${x.name} işçileri yuvalarını savunmak için ${y.name} üzerine topluca saldırabilir.`);
  }
  // Yırtıcı eklembacaklılar (Tarantula, Akrep, Çıyan, Mantis) + Diğer hayvanlar
  if(['Örümcekler','Akrepler','Çıyanlar'].includes(x.group)||/peygamberdevesi|mantis|hymenopus|phyllocrania/i.test(x.name+' '+x.latin)){
   if(!isPlant(y)&&!isCleanup(y)){
    risks.push(`Yırtıcı eklembacaklı riski: ${x.name} tek başına bakılmalıdır; ${y.name} ile aynı alanda avlanma veya karşılıklı ölümcül yaralanma riski vardır.`);
   }
  }
  // Kerevit / Yengeç + Dip balığı veya Uzun yüzgeçli balık
  if(/kerevit|crayfish|cambarellus|cherax|yengeç|crab/i.test(x.name+' '+x.latin)&&isFish(y)&&wCompat){
   cautions.push(`Kıskaç riski: ${x.name} özellikle gece tabanda dinlenen veya uzun yüzgeçli ${y.name} bireylerini kıskaçlarıyla yakalayıp yaralayabilir.`);
  }
  // Canlı yem (Dubia, Un kurdu, Solucan) + Böcekçil avcı
  if(/dubia|un kurdu|tenebrio|solucan|eisenia/i.test(x.name+' '+x.latin)&&(y.section==='verte'||['Örümcekler','Akrepler','Diğer böcekler'].includes(y.group)||y.section==='ants')){
   cautions.push(`Canlı yem ilişkisi: ${x.name}, ${y.name} için besin kaynağıdır; kalıcı birlikte yaşam için değil kontrollü besleme için kullanılır. Yenmeyen yemleri kabuk/deri değişimi sırasında ortamdan al.`);
  }
  // Sorun algi + Alg yiyici vs Bitki/Mercan
  if(x.section==='algae'&&x.watchOnly){
   if(isAlgaeEater(y)&&wCompat){
    benefits.push(`Biyolojik kontrol faydası: ${y.name}, ${x.name} oluşumunu tüketerek yayılımı baskılamaya yardımcı olur; kalıcı çözüm için ışık ve besin dengesini de düzelt.`);
   }else if(isPlant(y)||isCoral(y)){
    risks.push(`Rekabet ve kaplama riski: ${x.name} yayılımı ${y.name} yüzeyini kaplayarak ışık ve besin alımını engelleyebilir.`);
   }
  }
  // Küf / Mantar + Springtail / İzopod
  if(x.section==='fungi'&&/springtail|izopod|isopod|porcellio|armadillidium|cubaris/i.test(y.name+' '+y.latin)){
   benefits.push(`Biyoaktif küf kontrolü: ${y.name}, nemli teraryumda ${x.name} gelişimini tüketerek ortam hijyenini korur.`);
  }
  // Zararlı omurgasız (Planarya / Hidra) + Karides / Küçük balık
  if(x.section==='inv'&&x.watchOnly&&(isShrimp(y)||isFish(y))){
   risks.push(`Parazit / avlanma riski: ${x.name} özellikle yavru ve kabuk değiştiren ${y.name} bireylerine zarar verebilir; yemlemeyi azaltıp mekanik/tuzak kontrolü uygula.`);
  }
  // Büyük avcı deniz balığı + Küçük resif balığı
  if(x.section==='fish2'&&y.section==='fish2'&&/aslan|lionfish|pterois|müren|moray|angler|frogfish|antennarius|trigger|balist|hawkfish/i.test(x.name+' '+x.latin)&&/gobi|dartfish|chromis|kardinal|dragonet|mandarin|palyaço|clown|blenny|firefish/i.test(y.name+' '+y.latin)){
   risks.push(`Avlanma riski: Büyük avcı ${x.name}, ağzına sığabilecek boydaki ${y.name} bireylerini avlayabilir.`);
  }
  // Deniz kestanesi / Deniz yıldızı + Mercan
  if(x.group==='Derisi dikenliler'&&isCoral(y)){
   cautions.push(`Resif uyumu notu: ${x.name} alg kontrolüne katkı sağlasa da gevşek ${y.name} fraglarını devirebilir veya bazı yıldız türleri mercan dokusunu yiyebilir; fragları sağlam sabitle.`);
  }
  // Agresif / yalnız tür uyarısı (sosyal yapı alanından kontrol et; "yalnız bırakma" ile karışmasın)
  const soc=(x.detail23?.social||x.guide?.social||'').toLowerCase();
  if((/tek birey|yalnız|bölgeci|agresif/i.test(soc)||/karma.*önerilmez|standart karma tank önerilmiyor/i.test(tx))&&y.section===x.section&&!isPlant(y)){
   cautions.push(`${x.name} bölgeci veya yalnız yaşam eğilimlidir; ${y.name} ile aynı alanda kavga ve stres riski oluşabilir.`);
  }
 }

 // 4b. Aynı kategori çiftleri (Bitki+Bitki, Mercan+Mercan, Sürüngen+Sürüngen, Amfibi+Amfibi)
 if(isPlant(a)&&isPlant(b)&&wCompat){
  const aFloat=a.group==='Yüzenler',bFloat=b.group==='Yüzenler';
  const aEpi=['Epifitler','Eğreltiler','Yosunlar'].includes(a.group),bEpi=['Epifitler','Eğreltiler','Yosunlar'].includes(b.group);
  const aCarpet=/halı|zemin|ön plan|glossostigma|hemianthus|micranthemum|eleocharis|monte carlo|cuba/i.test(a.name+' '+a.latin+' '+ta);
  const bCarpet=/halı|zemin|ön plan|glossostigma|hemianthus|micranthemum|eleocharis|monte carlo|cuba/i.test(b.name+' '+b.latin+' '+tb);
  if((aFloat&&bCarpet)||(bFloat&&aCarpet)){
   cautions.push(`Işık gölgeleme riski: Yüzen bitki yüzeyi kapladığında tabandaki halı bitkisinin ışık alımını kesebilir; yüzeyde açık pencere bırak.`);
  }else if((aFloat&&bEpi)||(bFloat&&aEpi)){
   benefits.push(`Işık ve alg dengesi faydası: Yüzen bitki ışığı yumuşatarak yavaş büyüyen epifit yapraklarında alg oluşumunu azaltır ve fazla besini tüketir.`);
  }else{
   benefits.push(`Bitkili düzen uyumu: ${a.name} ve ${b.name} aynı su ortamında birlikte yetiştirilebilir; uzun boylu türlerin kısa türleri gölgelememesine dikkat et.`);
  }
 }
 if(isCoral(a)&&isCoral(b)){
  if(isAnemone(a)!==isAnemone(b)){
   cautions.push(`Anemon hareket riski: Deniz şakayığı uygun akıntı ararken yer değiştirebilir ve temas ettiği mercanı yakabilir; geniş mesafe bırak.`);
  }else if(/euphyllia|galaxea|bubble|torch|hammer|frogspawn|chalice/i.test(a.name+' '+a.latin+' '+b.name+' '+b.latin)){
   cautions.push(`Yakıcı tentakül mesafesi: Uzun yakıcı tentaküllü (sweeper) mercanlar komşu mercan dokusunu yakabilir; aralarında yeterli boşluk bırak.`);
  }else{
   benefits.push(`Resif uyumu: Uygun ışık (PAR), akıntı ve güvenli yerleşim mesafesiyle ${a.name} ve ${b.name} aynı resif tankında birlikte büyütülebilir.`);
  }
 }
 if(a.section==='verte'&&b.section==='verte'&&a.id!==b.id){
  risks.push(`Farklı tür birlikte bakım riski: ${a.name} ve ${b.name} farklı sürüngen/amfibi türleridir; stres, baskınlık, parazit geçişi ve avlanma riski nedeniyle ayrı yaşam alanlarında tutulmalıdır.`);
 }

 // 5. Katman paylaşımı faydası (iki barışçıl balık)
 if(isFish(a)&&isFish(b)&&wCompat&&!risks.length&&!cautions.length){
  const aDip=/dip|taban|çöpçü|corydoras|vatoz|ancistrus|loach|gobi|blenny/i.test(a.name+' '+a.latin+' '+ta);
  const bDip=/dip|taban|çöpçü|corydoras|vatoz|ancistrus|loach|gobi|blenny/i.test(b.name+' '+b.latin+' '+tb);
  if(aDip!==bDip){
   benefits.push(`Katman paylaşımı faydası: Biri tabanda diğeri orta/üst su katmanında yaşadığı için alan rekabeti düşüktür ve tabana inen yemler değerlendirilir.`);
  }else{
   benefits.push(`İki türün ortam ve davranış profili birbiriyle uyumlu görünüyor; hacim ve grup sayılarına dikkat edilerek birlikte bakılabilir.`);
  }
 }

 // Karar seviyesi
 const uniq=arr=>[...new Set(arr)];
 const uRisks=uniq(risks),uCautions=uniq(cautions),uBenefits=uniq(benefits);
 const level=uRisks.length?'risk':uCautions.length?'caution':'good';
 const badge=level==='risk'?'🔴 Riskli / Önerilmez':level==='caution'?'🟡 Dikkatli / Koşullu uyum':'🟢 Uyumlu / Faydalı etkileşim';
 const summary=level==='risk'
  ?`${a.name} ile ${b.name} arasında ciddi uyumsuzluk veya avlanma/stres riski var.`
  :level==='caution'
  ?`${a.name} ile ${b.name} belirli koşullar (saklanma, hacim, gözlem) sağlanarak değerlendirilebilir.`
  :`${a.name} ile ${b.name} birlikte bakım için uyumlu ve birbirini destekleyen bir ikili görünüyor.`;

 return block(
  title('Türler arası uyum analizi')+
  `<div class="badge ${level==='good'?'':'warm'}" style="position:static;display:inline-block;margin-bottom:8px">${badge}</div>`+
  `<p><b>${esc(summary)}</b></p>`+
  (uRisks.length?title('Riskler')+uRisks.map(s=>note(s,true)).join(''):'')+
  (uCautions.length?title('Dikkat edilecekler')+uCautions.map(s=>note(s,true)).join(''):'')+
  (uBenefits.length?title('Faydalı etkileşimler')+uBenefits.map(s=>note(s,false)).join(''):'')+
  (paramRows.length?title('Ortak ortam değerleri')+facts(paramRows)+desc('Yalnızca iki karttaki aralıkların kesişimidir; kesin birlikte bakım onayı yerine rehber olarak kullan.'):'')+
  [a,b].map(x=>fold(x.name+' · Davranış özeti',desc(x.detail23?.behavior||x.guide?.behavior||x.profile?.behavior||'Kayıt yok.')+guideSource(x))).join('')
 );
}

const riverFilters=[['','Tüm tatlı su balıkları'],['basin','Bakım ve habitat · 289 kart'],['details23','Ayrıntılı kartlar · 556 balık'],['pics','0.9.0 görselleri'],['ten','Yeni bakım aralıkları'],['portraits','Yeni balık görselleri'],['river','Genişletilen 188 kart'],['field','Özel gözlem notları · 13 kart'],['mouth','Ağızda kuluçka'],['foam','Köpük yuva'],['cave','Kovuk veya kabuk'],['live','Canlı doğum'],['limited','Sınırlı üreme bilgisi']];
function matchesRiver(x,key){
 if(key==='basin')return !!x.basin;
 if(key==='details23')return !!x.detail23;
 if(key==='pics')return !!x.photoUpdate&&!x.hidden23&&!x.art23;
 if(key==='ten')return !!x.addedMetrics;
 if(key==='portraits')return !!x.addedImage&&!x.hidden23&&!x.art23;
 if(key==='field')return Object.hasOwn(fieldPrompts,x.id);
 if(key==='river')return !!x.river;
 if(key==='mouth')return !!x.river&&['m','M','P','o'].includes(x.river.cycle);
 if(key==='foam')return x.river?.cycle==='n'||['beta','honey','aq_dwarf-gourami','aq_pearl-gourami'].includes(x.id);
 if(key==='cave')return ['c','s'].includes(x.river?.cycle)||['ancistrus','krib','aq_bristlenose-pleco','aq_convict-cichlid'].includes(x.id);
 if(key==='live')return x.river?.cycle==='L'||['guppy','platy','sword','molly','aq_endlers-livebearer'].includes(x.id);
 if(key==='limited')return ['?','z'].includes(x.river?.cycle);
 return true;
}
function tankComparisons(x,t){
 if(x.section!=='fish0'||t.water!==0)return '';
 const neighbors=[...new Set(t.stock.map(z=>z.id))].map(item)
  .filter(y=>y&&y.id!==x.id&&y.section==='fish0'&&y.type==='Kayıt');
 if(!neighbors.length)return '';
 return fold((t.phase==='Dry Start'||t.tab===1||t.phase==='Plan'?'Plandaki':'Alandaki')+' balıklarla karşılaştır',
  desc('İki kartın su aralıklarını ve davranış notlarını birlikte gör.')+
  neighbors.map(y=>row('pair:'+x.id+':'+y.id,y.name,'GitCompare',y.latin)).join(''));
}
