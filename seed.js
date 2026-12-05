/* Données de départ : uniquement ce qui figure dans le cahier des charges.
   Les positions (lat/lng) sont approximatives et servent à la carte ;
   les itinéraires s'ouvrent dans Google Maps à partir du nom du lieu. */
(function () {
  const S = (date, slug, name, category, priority, lat, lng, extra) =>
    Object.assign({ id: date + '-' + slug, name, category, priority, lat, lng, approx: true }, extra || {});

  window.SEED = {
    schemaVersion: '1.0',
    trip: {
      id: 'japan-2026',
      title: 'Le Japon à deux',
      travelers: ['Chloé', 'Elyse'],
      startDate: '2026-12-05',
      endDate: '2026-12-19',
      timezone: 'Asia/Tokyo'
    },
    stays: [
      { id: 'stay-tokyo-1', city: 'Tokyo', area: 'Ikebukuro', name: 'Hébergement à Ikebukuro', mapsQuery: 'Ikebukuro Station Tokyo', checkIn: '2026-12-05', checkOut: '2026-12-09', lat: 35.7295, lng: 139.7109, approx: true },
      { id: 'stay-hiroshima', city: 'Hiroshima', area: '', name: 'Hébergement à Hiroshima', mapsQuery: 'Hiroshima Station', checkIn: '2026-12-09', checkOut: '2026-12-11', lat: 34.4136, lng: 132.4416, approx: true },
      { id: 'stay-kyoto', city: 'Kyoto', area: '', name: 'Hébergement à Kyoto', mapsQuery: 'Kyoto Station', checkIn: '2026-12-11', checkOut: '2026-12-15', lat: 34.9995, lng: 135.7575, approx: true },
      { id: 'stay-hakone', city: 'Hakone', area: '', name: 'Ryokan à Hakone', mapsQuery: 'Hakone-Yumoto Station', checkIn: '2026-12-15', checkOut: '2026-12-16', lat: 35.2324, lng: 139.1069, approx: true },
      { id: 'stay-tokyo-2', city: 'Tokyo', area: 'Aobadai', name: 'Hébergement à Aobadai', mapsQuery: 'Shibuya Station Tokyo', checkIn: '2026-12-16', checkOut: '2026-12-19', lat: 35.6525, lng: 139.6925, approx: true }
    ],
    days: [
      { id: '2026-12-05', date: '2026-12-05', city: 'Tokyo', title: 'Arrivée et installation', areas: ['Ikebukuro'], status: 'to_prepare', stops: [] },
      { id: '2026-12-06', date: '2026-12-06', city: 'Tokyo', title: 'De Meiji-jingū à Shibuya', areas: [], status: 'proposed', stops: [] },
      { id: '2026-12-07', date: '2026-12-07', city: 'Tokyo', title: 'Du marché de Tsukiji à Asakusa', areas: ['Tsukiji', 'Ginza', 'Asakusa'], status: 'proposed', stops: [
        S('2026-12-07', 'tsukiji', 'Marché extérieur de Tsukiji', 'market', 'must_see', 35.6655, 139.7707, { nameJa: '築地場外市場' }),
        S('2026-12-07', 'hama-rikyu', 'Jardin Hama-rikyū', 'garden', 'recommended', 35.6597, 139.7636, { nameJa: '浜離宮恩賜庭園' }),
        S('2026-12-07', 'ginza', 'Ginza', 'district', 'recommended', 35.6717, 139.7650, { nameJa: '銀座' }),
        S('2026-12-07', 'asakusa', 'Asakusa', 'district', 'must_see', 35.7148, 139.7967, { nameJa: '浅草' })
      ] },
      { id: '2026-12-08', date: '2026-12-08', city: 'Tokyo', title: 'Du vieux Yanaka à Golden Gai', areas: ['Yanaka', 'Nezu', 'Shinjuku'], status: 'proposed', stops: [
        S('2026-12-08', 'yanaka', 'Yanaka', 'walk', 'must_see', 35.7277, 139.7655, { nameJa: '谷中' }),
        S('2026-12-08', 'nezu', 'Nezu', 'district', 'recommended', 35.7203, 139.7607, { nameJa: '根津' }),
        S('2026-12-08', 'shinjuku', 'Shinjuku', 'district', 'recommended', 35.6896, 139.7006, { nameJa: '新宿' }),
        S('2026-12-08', 'mairie', 'Mairie de Tokyo (observatoire)', 'architecture', 'must_see', 35.6896, 139.6917, { nameJa: '東京都庁', mapsQuery: 'Tokyo Metropolitan Government Building Observatory' }),
        S('2026-12-08', 'golden-gai', 'Golden Gai', 'bar', 'must_see', 35.6940, 139.7046, { nameJa: '新宿ゴールデン街' })
      ] },
      { id: '2026-12-09', date: '2026-12-09', city: 'Hiroshima', title: 'Shinkansen et mémorial de la paix', areas: [], status: 'proposed', stops: [
        S('2026-12-09', 'memorial', 'Parc du Mémorial de la paix', 'museum', 'must_see', 34.3927, 132.4525, { nameJa: '平和記念公園', mapsQuery: 'Hiroshima Peace Memorial Park' })
      ] },
      { id: '2026-12-10', date: '2026-12-10', city: 'Miyajima', title: 'Itsukushima et découverte de l\'île', areas: ['Miyajima'], status: 'proposed', stops: [
        S('2026-12-10', 'itsukushima', 'Sanctuaire Itsukushima', 'temple', 'must_see', 34.2960, 132.3198, { nameJa: '嚴島神社' }),
        { id: '2026-12-10-ile', name: 'Découverte de l\'île', category: 'walk', priority: 'recommended', mapsQuery: 'Miyajima' }
      ] },
      { id: '2026-12-11', date: '2026-12-11', city: 'Kyoto', title: 'Trajet, installation et Gion', areas: ['Gion'], status: 'proposed', stops: [
        S('2026-12-11', 'gion', 'Gion', 'district', 'must_see', 35.0037, 135.7751, { nameJa: '祇園' })
      ] },
      { id: '2026-12-12', date: '2026-12-12', city: 'Kyoto', title: 'Kiyomizu-dera, Higashiyama, Gion', areas: ['Higashiyama', 'Gion'], status: 'proposed', stops: [
        S('2026-12-12', 'kiyomizu', 'Kiyomizu-dera', 'temple', 'must_see', 34.9949, 135.7850, { nameJa: '清水寺' }),
        S('2026-12-12', 'higashiyama', 'Higashiyama', 'walk', 'must_see', 34.9966, 135.7808, { nameJa: '東山' }),
        S('2026-12-12', 'gion', 'Gion', 'district', 'recommended', 35.0037, 135.7751, { nameJa: '祇園' })
      ] },
      { id: '2026-12-13', date: '2026-12-13', city: 'Kyoto', title: 'Arashiyama, bambous et temples', areas: ['Arashiyama'], status: 'proposed', stops: [
        S('2026-12-13', 'arashiyama', 'Arashiyama', 'district', 'must_see', 35.0094, 135.6668, { nameJa: '嵐山' }),
        S('2026-12-13', 'bambous', 'Forêt de bambous', 'walk', 'must_see', 35.0170, 135.6713, { nameJa: '竹林の小径', mapsQuery: 'Arashiyama Bamboo Grove' }),
        { id: '2026-12-13-temples', name: 'Temples d\'Arashiyama (à choisir)', category: 'temple', priority: 'recommended', mapsQuery: 'Arashiyama temples Kyoto' }
      ] },
      { id: '2026-12-14', date: '2026-12-14', city: 'Kyoto', title: 'Fushimi Inari et excursion à Nara', areas: ['Fushimi', 'Nara'], status: 'proposed', stops: [
        S('2026-12-14', 'fushimi-inari', 'Fushimi Inari', 'temple', 'must_see', 34.9671, 135.7727, { nameJa: '伏見稲荷大社' }),
        S('2026-12-14', 'nara', 'Nara', 'district', 'must_see', 34.6851, 135.8430, { nameJa: '奈良', mapsQuery: 'Nara Park' })
      ] },
      { id: '2026-12-15', date: '2026-12-15', city: 'Hakone', title: 'Trajet, ryokan et onsen', areas: [], status: 'proposed', stops: [
        { id: '2026-12-15-ryokan', name: 'Ryokan et onsen', category: 'lodging', priority: 'must_see', mapsQuery: 'Hakone' }
      ] },
      { id: '2026-12-16', date: '2026-12-16', city: 'Hakone', title: 'Hakone puis retour à Tokyo', areas: ['Hakone', 'Nakameguro'], status: 'proposed', stops: [
        { id: '2026-12-16-hakone', name: 'Découverte de Hakone', category: 'walk', priority: 'recommended', mapsQuery: 'Hakone' },
        S('2026-12-16', 'nakameguro', 'Nakameguro', 'district', 'optional', 35.6443, 139.6989, { nameJa: '中目黒', description: 'Selon l\'heure de retour à Tokyo.' })
      ] },
      { id: '2026-12-17', date: '2026-12-17', city: 'Tokyo', title: 'Ueno, Kuramae, Akihabara', areas: ['Ueno', 'Kuramae', 'Akihabara'], status: 'proposed', stops: [
        S('2026-12-17', 'ueno', 'Ueno', 'garden', 'recommended', 35.7148, 139.7745, { nameJa: '上野', mapsQuery: 'Ueno Park' }),
        S('2026-12-17', 'musee-national', 'Musée national de Tokyo', 'museum', 'must_see', 35.7189, 139.7765, { nameJa: '東京国立博物館' }),
        S('2026-12-17', 'kuramae', 'Kuramae', 'district', 'recommended', 35.7033, 139.7906, { nameJa: '蔵前' }),
        S('2026-12-17', 'akihabara', 'Akihabara', 'district', 'optional', 35.6984, 139.7731, { nameJa: '秋葉原' })
      ] },
      { id: '2026-12-18', date: '2026-12-18', city: 'Tokyo', title: 'Tokyo contemporain', areas: ['Shibuya', 'Shimokitazawa'], status: 'proposed', stops: [
        { id: '2026-12-18-teamlab', name: 'teamLab (site à préciser)', category: 'museum', priority: 'recommended', mapsQuery: 'teamLab Tokyo' },
        S('2026-12-18', 'shibuya-sky', 'Shibuya Sky', 'architecture', 'recommended', 35.6585, 139.7022, { nameJa: '渋谷スカイ' }),
        S('2026-12-18', 'shimokitazawa', 'Shimokitazawa', 'district', 'optional', 35.6613, 139.6680, { nameJa: '下北沢' })
      ] },
      { id: '2026-12-19', date: '2026-12-19', city: 'Tokyo', title: 'Dernières découvertes et départ', areas: [], status: 'to_prepare', stops: [] }
    ],
    transports: [
      { id: 'tr-tokyo-hiroshima', date: '2026-12-09', from: 'Tokyo', to: 'Hiroshima', mode: 'Shinkansen', confirmed: false },
      { id: 'tr-hiroshima-kyoto', date: '2026-12-11', from: 'Hiroshima', to: 'Kyoto', mode: 'Train', confirmed: false },
      { id: 'tr-kyoto-hakone', date: '2026-12-15', from: 'Kyoto', to: 'Hakone', mode: 'Train', confirmed: false },
      { id: 'tr-hakone-tokyo', date: '2026-12-16', from: 'Hakone', to: 'Tokyo', mode: 'Train', confirmed: false }
    ],
    reservations: [],
    info: [],
    restaurants: [],
    experiences: [
      { id: 'tsukiji-thon', stopId: '2026-12-07-tsukiji', category: 'food', title: 'Comparer le chūtoro et l\'ōtoro' },
      { id: 'tsukiji-saint-jacques', stopId: '2026-12-07-tsukiji', category: 'food', title: 'Goûter des Saint-Jacques japonaises' },
      { id: 'tsukiji-tamagoyaki', stopId: '2026-12-07-tsukiji', category: 'food', title: 'Tester le tamagoyaki' },
      { id: 'tsukiji-huitres', stopId: '2026-12-07-tsukiji', category: 'food', title: 'Goûter les huîtres japonaises' },
      { id: 'tsukiji-marche-couvert', stopId: '2026-12-07-tsukiji', category: 'curiosity', title: 'Découvrir le marché couvert de Tsukiji' },
      { id: 'tsukiji-daifuku', stopId: '2026-12-07-tsukiji', category: 'food', title: 'Goûter un daifuku à la fraise' },
      { id: 'tokyo-yanaka-ruelles', stopId: '2026-12-08-yanaka', category: 'curiosity', title: 'Déambuler dans les ruelles du vieux Yanaka' },
      { id: 'tokyo-golden-gai-verre', stopId: '2026-12-08-golden-gai', category: 'drink', title: 'Boire un verre dans un petit bar de Golden Gai' },
      { id: 'tokyo-mairie-panorama', stopId: '2026-12-08-mairie', category: 'view', title: 'Admirer le panorama depuis la mairie de Tokyo' },
      { id: 'tokyo-parcs', city: 'Tokyo', category: 'view', title: 'Découvrir les grands parcs et jardins' },
      { id: 'hiroshima-okonomiyaki', city: 'Hiroshima', category: 'food', title: 'Manger un okonomiyaki à la manière d\'Hiroshima' },
      { id: 'hiroshima-huitres', city: 'Hiroshima', category: 'food', title: 'Goûter les huîtres locales' },
      { id: 'hiroshima-teppan', city: 'Hiroshima', category: 'culture', title: 'Regarder la préparation des okonomiyaki sur la plaque chauffante' },
      { id: 'kyoto-matcha', city: 'Kyoto', category: 'drink', title: 'Goûter du matcha de qualité' },
      { id: 'kyoto-wagashi', city: 'Kyoto', category: 'food', title: 'Découvrir les pâtisseries japonaises traditionnelles' },
      { id: 'kyoto-tofu', city: 'Kyoto', category: 'food', title: 'Tester le tofu artisanal' },
      { id: 'kyoto-kaiseki', city: 'Kyoto', category: 'food', title: 'Découvrir la cuisine kaiseki' },
      { id: 'kyoto-machiya', city: 'Kyoto', category: 'architecture', title: 'Observer les détails des maisons machiya' }
    ]
  };
})();
