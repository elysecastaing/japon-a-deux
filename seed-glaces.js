/* Les glaciers à tester pendant le voyage (repérage métier La Combine).
   Adresses relevées en ligne le 6 décembre 2026 : horaires et ouvertures à revérifier avant d'y aller. */
(function () {
  const src = (label, url) => ({ label, url });
  const G = (id, name, area, extra) => Object.assign({
    id: 'glace-' + id, name, kind: 'ice_cream', city: 'Tokyo', area, cuisine: 'Glaces', status: 'to_discuss',
    approx: true, verificationStatus: 'partially_verified', verifiedAt: '2026-12-06'
  }, extra);
  const day = (d) => ({ dayId: d, meal: 'snack' });

  window.SEED_OPS = (window.SEED_OPS || []).concat([{ operation: 'upsert_restaurants', restaurants: [
    G('roastery-nozy', 'The Roastery by Nozy Coffee', 'Cat Street, Harajuku', Object.assign(day('2026-12-06'), {
      lat: 35.6665, lng: 139.7060, address: '5-17-13 Jingūmae, Shibuya',
      description: 'Torréfacteur installé sur Cat Street, connu aussi pour sa glace à l\'italienne.',
      whyRecommended: 'Pile sur le parcours de Cat Street : la glace au café ou au lait, à prendre en marchant.',
      hours: '10:00 à 20:00 d\'après Time Out, à vérifier',
      mapsQuery: 'The Roastery by Nozy Coffee, Jingumae, Tokyo',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/the-roastery')] })),
    G('omiya', 'Ōmiya Yōgashiten', 'Kanda-Awajichō', Object.assign(day('2026-12-08'), {
      nameJa: '近江屋洋菓子店', lat: 35.6956, lng: 139.7675, address: '2-4 Kanda-Awajichō, Chiyoda',
      description: 'Pâtisserie fondée en 1884, restée dans son décor des années 1960. On y trouve aussi des glaces.',
      whyRecommended: 'Une institution à l\'ancienne, à côté d\'Akihabara : à glisser en fin de journée du 8.',
      hours: '9:00 à 19:00, dimanche et jours fériés 10:00 à 17:30, d\'après Time Out, à vérifier',
      practicalTips: ['Ferme tôt : y passer avant la soirée à Akihabara.', 'Ne pas confondre avec Ginza Ōmiya Yōgashiten, une autre maison située à Ginza.'],
      mapsQuery: '近江屋洋菓子店 神田淡路町',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/shopping/omiya-yogashiten-kanda'), src('Visit Chiyoda', 'https://visit-chiyoda.tokyo/app/en/spot/detail/364')] })),
    G('johns', 'John\'s Ice Cream', 'Nakameguro', Object.assign(day('2026-12-16'), {
      description: 'Glacier qui partage son local avec un salon de coiffure. Parfums inventifs, garnitures généreuses et biscuits décorés signés Cookie Boy.',
      whyRecommended: 'Sur le parcours Nakameguro du 16. Un concept et une mise en scène à observer de près.',
      practicalTips: ['Une seconde adresse a ouvert en mars 2026 au sous-sol 2 de Shibuya 109, avec d\'autres parfums : possible aussi le 18.'],
      mapsQuery: 'John\'s Ice Cream Nakameguro Tokyo',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/johns-ice-cream-tokyo'), src('Rurubu', 'https://rurubu.jp/andmore/article/25120')] })),
    G('ouca', 'Japanese Ice Ouca', 'Ebisu', Object.assign(day('2026-12-16'), {
      nameJa: 'ジャパニーズアイス櫻花', lat: 35.6475, lng: 139.7105, address: '1-6-6 ou 1-6-7 Ebisu, Shibuya, selon les sources',
      description: 'Glacier japonais d\'Ebisu, à deux pas de la gare.',
      whyRecommended: 'Sur le parcours Ebisu du 16, et ouvert tard d\'après les guides.',
      hours: '11:00 à 23:00 d\'après Time Out, à vérifier',
      practicalTips: ['Une source ancienne signalait une fermeture pour travaux : vérifier sur Google Maps que la boutique est bien ouverte.'],
      mapsQuery: 'Japanese Ice Ouca Ebisu Tokyo',
      sources: [src('Time Out Tokyo', 'https://timeout.com/tokyo/restaurants/japanese-ice-ouca'), src('Tabelog', 'https://tabelog.com/en/tokyo/A1303/A130302/13040777/')] })),
    G('harlow', 'Harlow Ice Cream', 'Hiroo', Object.assign(day('2026-12-16'), {
      lat: 35.6525, lng: 139.7165, address: '3-2-11 Hiroo, Shibuya',
      description: 'Glaces artisanales faites maison, avec des parfums végétaliens. Maison née à Kobe en 2017, installée à Hiroo en 2022.',
      whyRecommended: 'Le quartier voisin d\'Ebisu : à ajouter au 16 si l\'envie d\'un second cornet se présente.',
      hours: '12:00 à 18:00 d\'après Time Out, à vérifier', closed: 'mardi et vendredi d\'après Time Out',
      practicalTips: ['Ferme à 18:00 : à faire avant Ebisu plutôt qu\'après.'],
      mapsQuery: 'Harlow Ice Cream Hiroo Tokyo',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/harlow-ice-cream'), src('Rurubu', 'https://rurubu.jp/andmore/article/17425')] })),
    G('dolce-tacubo', 'Dolce Tacubo Ginza', 'Ginza', Object.assign(day('2026-12-17'), {
      lat: 35.6685, lng: 139.7625, address: 'Ginza Kamui Building, rez-de-chaussée, 7-11-14 Ginza, Chūō',
      description: 'La troisième adresse de Dolce Tacubo, ouverte le 18 juin 2026 : pâtisseries, glace à l\'italienne de saison et huit parfums de gelato réservés à Ginza.',
      whyRecommended: 'Sur le parcours Ginza du 17, et une ouverture toute récente à aller voir.',
      hours: '11:00 à 19:00. Un article paru à l\'ouverture annonçait des horaires réduits, 11:00 à 17:00 : à vérifier',
      closed: 'mercredi, à titre provisoire d\'après le même article',
      mapsQuery: 'DOLCE TACUBO GINZA 銀座7-11-14',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/dolce-tacubo-ginza'), src('Have a Good Holiday', 'https://haveagood-holiday.com/en/articles/dolce-tacubo-ginza-opening-2026')] })),
    G('shiroichi', 'Shiroichi', 'Jinnan, Shibuya', Object.assign(day('2026-12-18'), {
      nameJa: '白一', lat: 35.6625, lng: 139.7005, address: 'Andos Building 2, rez-de-chaussée, 1-7-7 Jinnan, Shibuya',
      description: 'Glace à l\'italienne au lait, servie en une spirale très haute et très fine.',
      whyRecommended: 'À côté du parc Miyashita : sur le parcours Shibuya du 18.',
      hours: '11:00 à 20:00 d\'après un article de 2019, à vérifier',
      mapsQuery: '白一 渋谷店 神南1-7-7',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/shiroichi'), src('Tabelog', 'https://ssl.tabelog.com/en/tokyo/A1303/A130301/13049692/')] })),

    G('daily-chiko', 'Daily Chiko', 'Nakano Broadway', {
      nameJa: 'デイリーチコ', lat: 35.7092, lng: 139.6657, address: 'Nakano Broadway, sous-sol, 5-52-15 Nakano',
      description: 'Le comptoir du sous-sol de Nakano Broadway, célèbre pour son cornet géant à huit parfums superposés.',
      whyRecommended: 'Hors parcours. Sur la ligne Chūō depuis Shinjuku : à combiner avec Sincerità à Asagaya et Woodberry\'s à Kichijōji, sur la même ligne.',
      hours: '10:00 à 20:00 ou 20:30 selon les sources, à vérifier',
      mapsQuery: 'デイリーチコ 中野ブロードウェイ',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/daily-chiko'), src('Matcha', 'https://matcha-jp.com/en/place-master/8011')] }),
    G('sincerita', 'Gelateria Sincerità', 'Asagaya', {
      nameJa: 'ジェラテリア シンチェリータ', lat: 35.7085, lng: 139.6375, address: '1-43-7 Asagaya-Kita, Suginami',
      description: 'Gelateria de quartier très réputée, dans la rue commerçante Matsuyama-dōri, côté sortie nord de la gare d\'Asagaya.',
      whyRecommended: 'Hors parcours. Sur la ligne Chūō, entre Nakano et Kichijōji : la tournée glaces de l\'ouest de Tokyo.',
      hours: '11:00 à 20:00 tous les jours d\'après Time Out, à vérifier',
      mapsQuery: 'Gelateria SINCERITA 阿佐谷北1-43-7',
      sources: [src('Time Out Tokyo', 'https://timeout.com/tokyo/shopping/gelateria-sincerita'), src('Tabelog', 'https://tabelog.com/tokyo/A1319/A131905/13108556/')] }),
    G('woodberrys', 'Woodberry\'s', 'Kichijōji', {
      lat: 35.7025, lng: 139.5805, address: 'Inokashira Building, rez-de-chaussée, 1-4-1 Kichijōji-Minamichō, Musashino',
      description: 'Yaourt glacé aux fruits frais. Deux adresses à Kichijōji : un petit comptoir à emporter et un café avec des places assises.',
      whyRecommended: 'Hors parcours. Au bout de la tournée de la ligne Chūō, près du parc d\'Inokashira.',
      practicalTips: ['Les deux adresses sont proches : vérifier sur Google Maps laquelle est ouverte.'],
      mapsQuery: 'Woodberry\'s Kichijoji Tokyo',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/wood-berrys-marche'), src('Japan Travel', 'https://en.japantravel.com/tokyo/woodberry-s-tokyo-kichijoji/8896')] }),
    G('kasiki', 'Kasiki', 'Nishihara, entre Hatagaya et Yoyogi-Uehara', {
      lat: 35.6745, lng: 139.6790, address: '1-13-2 Nishihara, Shibuya',
      description: 'Petit glacier de quartier, dans une rue résidentielle.',
      whyRecommended: 'Hors parcours, à l\'ouest de Shinjuku : possible le 18 en allant ou en revenant de Shinjuku.',
      practicalTips: ['Une fiche en ligne l\'indiquait « temporairement fermé » : vérifier l\'ouverture avant de se déplacer.'],
      mapsQuery: 'kasiki 渋谷区西原1-13-2',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/kasiki'), src('Tabelog', 'https://ssl.tabelog.com/en/tokyo/A1318/A131807/13278143/dtlphotolst')] }),
    G('maison-farmer', 'Maison Farmer Nagisa Aoki', 'Gakugei-daigaku', {
      lat: 35.6275, lng: 139.6860, address: '3-15-18 Takaban, Meguro',
      description: 'Les glaces de la cheffe pâtissière Nagisa Aoki, passée par le restaurant L\'Effervescence. Le lait change selon le parfum, lait de Jersey de Tochigi ou lait de Hyōgo, et la carte suit les saisons.',
      whyRecommended: 'Hors parcours, sur la ligne Tōkyū Tōyoko, deux arrêts après Nakameguro. Un travail de cheffe à goûter.',
      hours: '12:00 à 20:00 d\'après Time Out, à vérifier', closed: 'mercredi, donc fermé le 16',
      practicalTips: ['Fermé le mercredi 16, jour de Nakameguro : viser plutôt le 17 ou le 18.', 'Les parfums et les jours d\'ouverture sont annoncés sur le compte Instagram de la boutique.'],
      mapsQuery: 'Maison Farmer Nagisa Aoki 目黒区鷹番3-15-18',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/maison-farmer-nagisa-aoki'), src('Tōkyū', 'https://www.tokyu.co.jp/area/gakugei-daigaku/article/arti-01M3929YBBVK0VAVNRG5735ABQ/')] }),
    G('hio', 'HiO Ice Cream Atelier', 'Jiyūgaoka', {
      lat: 35.6045, lng: 139.6690, address: '7-4-12 Okusawa, Setagaya',
      description: 'L\'atelier-boutique de HiO Ice Cream, près de la gare de Jiyūgaoka.',
      whyRecommended: 'Hors parcours, sur la ligne Tōkyū Tōyoko. À combiner avec Maison Farmer, sur la même ligne.',
      hours: 'Les sources se contredisent : 13:00 à 18:00 le week-end seulement d\'après Time Out, du mercredi au dimanche d\'après un article plus ancien',
      practicalTips: ['Peut-être ouvert uniquement le week-end : vérifier avant de se déplacer.'],
      mapsQuery: 'HiO ICE CREAM Atelier 自由が丘',
      sources: [src('Time Out Tokyo', 'https://timeout.com/tokyo/restaurants/hio-ice-cream-atelier'), src('Tabelog', 'https://ssl.tabelog.com/en/tokyo/A1317/A131703/13233854/dtlmap/')] }),
    G('big-baby', 'Big Baby Ice Cream', 'Shin-Maruko, Kawasaki', {
      lat: 35.5805, lng: 139.6620, address: '1-829 Shinmaruko-Higashi, Nakahara, Kawasaki',
      description: 'Glacier artisanal installé à Kawasaki, juste après la rivière Tama en venant de Tokyo.',
      whyRecommended: 'Hors parcours, sur la ligne Tōkyū Tōyoko, après Jiyūgaoka. La plus éloignée de la liste.',
      mapsQuery: 'BIG BABY ICE CREAM 新丸子',
      sources: [src('Time Out Tokyo', 'https://www.timeout.com/tokyo/restaurants/big-baby-ice-cream'), src('Tabelog', 'https://ssl.tabelog.com/en/kanagawa/A1405/A140504/14070356/')] })
  ] }]);
  window.SEED_UPDATES = (window.SEED_UPDATES || []).concat([{ id: 'glaces-1', label: 'Les 14 glaciers à tester, rattachés aux journées quand ils sont sur le parcours', ops: window.SEED_OPS.slice(-1) }]);
})();
