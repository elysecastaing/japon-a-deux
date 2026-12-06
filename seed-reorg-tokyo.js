/* Réorganisation de Tokyo (7, 8, 16, 17 et 18 décembre), d'après la répartition préparée avec ChatGPT.
   Horaires indicatifs, positions approximatives (carte uniquement). Rien n'est encore validé. */
(function () {
  const G = 'https://www.google.com/maps/search/?api=1&query=';
  const env = (day) => ({ schemaVersion: '1.0', tripId: 'japan-2026', operation: 'upsert_day', day });
  const NOTE = 'Répartition proposée, pas encore validée. Horaires indicatifs ; disponibilités et billets des activités payantes non vérifiés.';
  // étape : id court, nom, catégorie, priorité, heure, puis le reste
  const S = (date, slug, name, category, priority, startTime, extra) => {
    const s = Object.assign({ id: date + '-' + slug, name, category, priority }, extra || {});
    if (startTime) s.startTime = startTime;
    if (typeof s.lat === 'number') s.approx = true;
    return s;
  };

  const d7 = '2026-12-07', d8 = '2026-12-08', d16 = '2026-12-16', d17 = '2026-12-17', d18 = '2026-12-18';

  window.SEED_OPS = (window.SEED_OPS || []).concat([
    env({
      id: d7, date: d7, city: 'Tokyo', status: 'proposed',
      title: 'Gastronomie, artisanat et vieux Tokyo',
      subtitle: 'Tsukiji, Hama-rikyū, Kuramae, Asakusa, Kappabashi',
      summary: 'Les quartiers de l\'est de Tokyo regroupés en une journée, avec le marché aux poissons le matin. Davantage de temps pour manger, flâner et découvrir les commerces.',
      areas: ['Tsukiji', 'Kuramae', 'Asakusa', 'Kappabashi'],
      tips: ['Départ de l\'hôtel vers 8 h 15.', 'Kuramae est au sud d\'Asakusa et Kappabashi à l\'ouest : tout se fait à pied l\'après-midi.', 'Ginza, Ueno et Akihabara ne sont plus au programme de cette journée.'],
      verificationNote: NOTE,
      stops: [
        S(d7, 'tsukiji', 'Marché de Tsukiji', 'market', 'must_see', '09:00', { nameJa: '築地場外市場', area: 'Tsukiji', durationMinutes: 120, travelMode: 'transit', lat: 35.6655, lng: 139.7707, mapsUrl: G + 'Tsukiji+Outer+Market+Tokyo',
          whyVisit: 'Dégustation de poissons et fruits de mer.',
          highlights: [
            { title: 'Tsukiji Uogashi', text: 'Le marché couvert des poissonniers, au-delà des échoppes touristiques.' },
            { title: 'Ōtoro et chūtoro', text: 'Deux morceaux de thon rouge à comparer pour leur texture et leur richesse.' }
          ] }),
        S(d7, 'hama-rikyu', 'Jardin Hama-rikyū', 'garden', 'recommended', '11:15', { nameJa: '浜離宮恩賜庭園', durationMinutes: 75, travelMode: 'walking', lat: 35.6597, lng: 139.7636, mapsUrl: G + 'Hama-rikyu+Gardens+Tokyo',
          whyVisit: 'Jardin historique et étang alimenté par les marées.',
          highlights: [{ title: 'La maison de thé', text: 'Déguster un matcha au milieu d\'un jardin traditionnel.' }] }),
        S(d7, 'metro-kuramae', 'Métro vers Kuramae', 'transport', 'recommended', '12:45', { travelMode: 'transit',
          description: 'Le seul déplacement important de la journée.',
          mapsUrl: 'https://www.google.com/maps/dir/?api=1&origin=Hama-rikyu+Gardens+Tokyo&destination=Kuramae+Station+Tokyo&travelmode=transit' }),
        S(d7, 'kuramae', 'Kuramae', 'district', 'recommended', '13:15', { nameJa: '蔵前', travelMode: 'walking', lat: 35.7033, lng: 139.7906, mapsUrl: G + 'Kuramae+Tokyo',
          description: 'Artisanat contemporain et cafés indépendants.',
          whyVisit: 'Un ancien quartier d\'entrepôts devenu un quartier de créateurs et de torréfacteurs, particulièrement dans vos goûts.' }),
        S(d7, 'asakusa', 'Asakusa et Sensō-ji', 'temple', 'must_see', '14:15', { nameJa: '浅草寺', area: 'Asakusa', travelMode: 'walking', lat: 35.7148, lng: 139.7967, mapsUrl: G + 'Sensoji+Temple+Tokyo',
          description: 'Le Tokyo traditionnel.',
          highlights: [{ title: 'Sensō-ji', text: 'Le plus ancien temple bouddhiste de Tokyo.' }] }),
        S(d7, 'kappabashi', 'Kappabashi', 'shopping', 'recommended', '15:30', { nameJa: 'かっぱ橋道具街', travelMode: 'walking', lat: 35.7143, lng: 139.7885, mapsUrl: G + 'Kappabashi+Dougu+Street+Tokyo',
          description: 'Couteaux, céramiques et ustensiles japonais.',
          whyVisit: 'Découvrir le savoir-faire japonais en matière de couteaux et de vaisselle.' }),
        S(d7, 'asakusa-soir', 'Asakusa à la nuit tombée', 'walk', 'recommended', '17:00', { travelMode: 'walking', mapsQuery: 'Asakusa Tokyo',
          description: 'Ambiance nocturne et petites ruelles.' }),
        S(d7, 'dinner', 'Dîner à Asakusa', 'restaurant', 'recommended', null, { meal: 'dinner',
          description: 'Tempura, soba ou petite table traditionnelle. Adresse à choisir.' })
      ]
    }),

    env({
      id: d8, date: d8, city: 'Tokyo', status: 'proposed',
      title: 'Le vieux Tokyo',
      subtitle: 'Yanaka, Nezu, Ueno, Ameyoko, Akihabara',
      summary: 'Des quartiers voisins à enchaîner à pied, des ruelles de Yanaka au Musée national.',
      areas: ['Yanaka', 'Nezu', 'Ueno', 'Akihabara'],
      tips: ['Le Musée national est fermé le lundi : c\'est pour cela que cette journée est placée mardi.', 'Akihabara en fin de journée seulement si l\'envie est là.'],
      verificationNote: NOTE,
      stops: [
        S(d8, 'nippori', 'Arrivée à Nippori', 'transport', 'recommended', '09:30', { travelMode: 'transit', mapsQuery: 'Nippori Station Tokyo',
          description: 'Point de départ de la promenade.' }),
        S(d8, 'yanaka', 'Yanaka et son cimetière', 'walk', 'must_see', '09:45', { nameJa: '谷中', travelMode: 'walking', lat: 35.7265, lng: 139.7700, mapsUrl: G + 'Yanaka+Cemetery+Tokyo',
          description: 'Vieux Tokyo, temples et ruelles.',
          highlights: [
            { title: 'Les ruelles de Yanaka', text: 'Le premier coup de cœur du Routard, avec une atmosphère de village au milieu de Tokyo.' },
            { title: 'Les petites maisons en bois', text: 'Témoins du Tokyo ancien.' }
          ] }),
        S(d8, 'yanaka-ginza', 'Yanaka Ginza', 'shopping', 'recommended', '10:30', { nameJa: '谷中銀座', travelMode: 'walking', lat: 35.7277, lng: 139.7655, mapsUrl: G + 'Yanaka+Ginza+Tokyo',
          description: 'Petits commerces familiaux.',
          whyVisit: 'Une rue commerçante où goûter des spécialités populaires, notamment les croquettes japonaises.' }),
        S(d8, 'sendagi-nezu', 'Sendagi et Nezu', 'district', 'recommended', '11:30', { travelMode: 'walking', mapsQuery: 'Sendagi Tokyo',
          description: 'Quartiers résidentiels authentiques.' }),
        S(d8, 'nezu', 'Sanctuaire Nezu', 'temple', 'must_see', '12:00', { nameJa: '根津神社', travelMode: 'walking', lat: 35.7203, lng: 139.7607, mapsUrl: G + 'Nezu+Shrine+Tokyo',
          description: 'Architecture et petites portes torii rouges.',
          highlights: [{ title: 'Les torii', text: 'Une succession de petites portes rouges dans un cadre beaucoup plus intimiste que les grands sanctuaires touristiques.' }] }),
        S(d8, 'lunch', 'Déjeuner', 'restaurant', 'recommended', '12:30', { meal: 'lunch', description: 'Une excellente petite cantine locale, à choisir.' }),
        S(d8, 'ueno', 'Parc d\'Ueno', 'garden', 'recommended', '13:30', { nameJa: '上野公園', travelMode: 'walking', lat: 35.7148, lng: 139.7745, mapsUrl: G + 'Ueno+Park+Tokyo',
          description: 'Jardins et sanctuaires.',
          highlights: [{ title: 'Ueno Tōshō-gū', text: 'Un sanctuaire richement décoré de l\'époque d\'Edo.' }] }),
        S(d8, 'musee-national', 'Musée national de Tokyo', 'museum', 'must_see', '14:00', { nameJa: '東京国立博物館', durationMinutes: 120, travelMode: 'walking', lat: 35.7189, lng: 139.7765, mapsUrl: G + 'Tokyo+National+Museum',
          description: 'Patrimoine artistique japonais.',
          highlights: [{ title: 'Les collections', text: 'Armures de samouraïs, estampes, sculptures et céramiques.' }],
          info: 'Fermé le lundi.' }),
        S(d8, 'ameyoko', 'Ameyoko', 'market', 'recommended', '16:15', { nameJa: 'アメ横', travelMode: 'walking', lat: 35.7105, lng: 139.7745, mapsUrl: G + 'Ameyoko+Tokyo',
          description: 'Marché populaire et street food.',
          whyVisit: 'Un marché animé qui offre un autre visage de la gastronomie tokyoïte.' }),
        S(d8, 'akihabara', 'Akihabara', 'district', 'optional', '17:30', { nameJa: '秋葉原', travelMode: 'walking', lat: 35.6984, lng: 139.7731, mapsUrl: G + 'Akihabara+Tokyo',
          description: 'Mangas, jeux vidéo et néons, si envie.',
          highlights: [{ title: 'Les salles d\'arcade', text: 'Une immersion dans la culture populaire japonaise.' }] }),
        S(d8, 'dinner', 'Dîner', 'restaurant', 'recommended', null, { meal: 'dinner', description: 'À Ueno ou à Ikebukuro. Adresse à choisir.' })
      ]
    }),

    env({
      id: d16, date: d16, city: 'Hakone', status: 'proposed',
      title: 'Retour de Hakone et Tokyo intimiste',
      subtitle: 'Aobadai, Nakameguro, Daikanyama, Ebisu',
      summary: 'Des quartiers voisins de l\'hôtel, à parcourir à pied selon l\'heure d\'arrivée de Hakone.',
      areas: ['Hakone', 'Nakameguro', 'Daikanyama', 'Ebisu'],
      tips: ['Aucune obligation de tout faire en arrivant tard de Hakone : vous logez à côté pendant trois nuits.'],
      verificationNote: NOTE,
      stops: [
        S(d16, 'hakone', 'Découverte de Hakone', 'walk', 'recommended', null, { mapsQuery: 'Hakone' }),
        S(d16, 'nakameguro', 'Nakameguro', 'district', 'recommended', null, { nameJa: '中目黒', travelMode: 'walking', lat: 35.6443, lng: 139.6989, mapsUrl: G + 'Nakameguro+Tokyo',
          description: 'Canal, cafés, boutiques indépendantes.',
          highlights: [{ title: 'Les berges de la rivière Meguro', text: 'Une promenade au milieu d\'un Tokyo plus résidentiel.' }] }),
        S(d16, 'daikanyama', 'Daikanyama', 'architecture', 'recommended', null, { nameJa: '代官山', travelMode: 'walking', lat: 35.6490, lng: 139.6996, mapsUrl: G + 'Daikanyama+T-Site+Tokyo',
          description: 'Architecture, librairies, design et créateurs.',
          highlights: [{ title: 'Daikanyama T-Site', text: 'Un superbe ensemble architectural autour de librairies, de design et de culture.' }] }),
        S(d16, 'ebisu', 'Ebisu', 'district', 'recommended', null, { nameJa: '恵比寿', travelMode: 'walking', lat: 35.6467, lng: 139.7101, mapsUrl: G + 'Ebisu+Tokyo',
          description: 'Izakayas, petites tables créatives et bars.' }),
        S(d16, 'dinner', 'Dîner à Ebisu ou Nakameguro', 'restaurant', 'recommended', null, { meal: 'dinner',
          description: 'Une petite table créative : probablement l\'un des meilleurs secteurs pour des adresses dans l\'esprit du Fooding. Adresse à choisir.' })
      ],
      experiences: [
        { id: 'tokyo-papeterie', dayId: d16, category: 'craft', title: 'Pousser la porte d\'une papeterie japonaise', description: 'Carnets, stylos et objets particulièrement soignés.' }
      ]
    }),

    env({
      id: d17, date: d17, city: 'Tokyo', status: 'proposed',
      title: 'Tokyo impérial, architecture et art',
      subtitle: 'Palais impérial, Marunouchi, Ginza, Azabudai, Tokyo Tower',
      summary: 'Des jardins des shoguns aux tours d\'Azabudai. Journée modulable.',
      areas: ['Marunouchi', 'Ginza', 'Azabudai'],
      tips: ['Les jardins impériaux sont fermés le lundi et le vendredi : d\'où le choix du jeudi.', 'teamLab Borderless est à Azabudai Hills, accessible depuis Ginza par la ligne Hibiya.'],
      alternatives: [
        { id: 'apm-teamlab', title: 'Après-midi teamLab Borderless', description: 'Art numérique immersif à Azabudai Hills.', condition: 'Billets réservés.' },
        { id: 'apm-kabuki', title: 'Après-midi kabuki', description: 'Un spectacle au théâtre Kabuki-za, à Ginza.', condition: 'Représentation compatible disponible.' }
      ],
      verificationNote: NOTE,
      stops: [
        S(d17, 'palais', 'Jardins de l\'Est du Palais impérial', 'garden', 'must_see', '09:00', { nameJa: '皇居東御苑', travelMode: 'transit', lat: 35.6852, lng: 139.7594, mapsUrl: G + 'Imperial+Palace+East+Gardens+Tokyo',
          description: 'Histoire des shoguns et jardins.',
          highlights: [
            { title: 'Le jardin Ninomaru', text: 'Jardin paysager situé dans l\'enceinte de l\'ancien château d\'Edo.' },
            { title: 'Les remparts des shoguns', text: 'Vestiges de la forteresse qui contrôlait autrefois le Japon.' }
          ],
          info: 'Fermé le lundi et le vendredi.' }),
        S(d17, 'marunouchi', 'Marunouchi et gare de Tokyo', 'architecture', 'recommended', '10:45', { nameJa: '東京駅', travelMode: 'walking', lat: 35.6812, lng: 139.7660, mapsUrl: G + 'Tokyo+Station+Marunouchi',
          description: 'Architecture historique et contemporaine.',
          highlights: [{ title: 'La gare de Tokyo', text: 'Remarquable façade historique en briques rouges.' }] }),
        S(d17, 'ginza', 'Ginza', 'district', 'recommended', '12:00', { nameJa: '銀座', travelMode: 'walking', lat: 35.6717, lng: 139.7650, mapsUrl: G + 'Ginza+Tokyo',
          description: 'Gastronomie, grands magasins et architecture.',
          highlights: [
            { title: 'Les depachika', text: 'De véritables temples de la gastronomie japonaise.' },
            { title: 'Le théâtre Kabuki-za', text: 'Architecture traditionnelle, et le théâtre japonais si une représentation compatible est disponible.' }
          ] }),
        S(d17, 'lunch', 'Déjeuner à Ginza', 'restaurant', 'recommended', '12:30', { meal: 'lunch', description: 'Une belle adresse japonaise, à choisir.' }),
        S(d17, 'kabuki', 'Spectacle au Kabuki-za', 'experience', 'optional', null, { nameJa: '歌舞伎座', alt: 'apm-kabuki', travelMode: 'walking', lat: 35.6695, lng: 139.7680, mapsUrl: G + 'Kabukiza+Theatre+Tokyo',
          description: 'À choisir à la place de teamLab. Programme et billets à vérifier.' }),
        S(d17, 'azabudai', 'Azabudai Hills', 'architecture', 'recommended', '14:00', { travelMode: 'transit', lat: 35.6605, lng: 139.7405, mapsUrl: G + 'Azabudai+Hills+Tokyo',
          description: 'Architecture contemporaine.' }),
        S(d17, 'teamlab', 'teamLab Borderless', 'museum', 'optional', '14:30', { alt: 'apm-teamlab', travelMode: 'walking', mapsUrl: G + 'teamLab+Borderless+Azabudai+Hills',
          description: 'Art numérique immersif, si cela vous attire.',
          reservationAdvice: 'Uniquement si des billets sont réservés.' }),
        S(d17, 'zojoji', 'Temple Zōjō-ji et Tokyo Tower', 'temple', 'recommended', '17:00', { nameJa: '増上寺', travelMode: 'walking', lat: 35.6575, lng: 139.7483, mapsUrl: G + 'Zojoji+Temple+Tokyo',
          description: 'Contraste entre traditions et modernité.',
          whyVisit: 'Un très beau contraste entre le temple bouddhiste et Tokyo Tower.' }),
        S(d17, 'dinner', 'Dîner', 'restaurant', 'recommended', null, { meal: 'dinner', description: 'À Ginza, Azabu, Ebisu ou près de l\'hôtel. Adresse à choisir.' })
      ]
    }),

    env({
      id: d18, date: d18, city: 'Tokyo', status: 'proposed',
      title: 'Shibuya et Shinjuku',
      subtitle: 'Shibuya, Shinjuku Gyoen, mairie de Tokyo, Golden Gai',
      summary: 'Deux grands quartiers de l\'ouest de Tokyo, reliés facilement en train.',
      areas: ['Shibuya', 'Shinjuku'],
      tips: ['La mairie possède deux observatoires gratuits.'],
      later: [{ name: 'Shibuya Sky', description: 'Facultatif : vous aurez déjà le panorama de la mairie.', reason: 'À placer en matinée ou lors d\'une soirée à Shibuya si vous y tenez.' }],
      verificationNote: NOTE,
      stops: [
        S(d18, 'shibuya', 'Shibuya Crossing et Hachikō', 'district', 'must_see', '09:30', { nameJa: '渋谷スクランブル交差点', travelMode: 'transit', lat: 35.6595, lng: 139.7005, mapsUrl: G + 'Shibuya+Crossing+Tokyo',
          description: 'Symboles de Tokyo.',
          highlights: [
            { title: 'Shibuya Crossing', text: 'Traverser le célèbre carrefour puis observer la foule depuis un point surélevé.' },
            { title: 'Hachikō', text: 'L\'histoire du chien devenu un symbole japonais de fidélité.' }
          ] }),
        S(d18, 'food-show', 'Tokyu Food Show', 'market', 'recommended', '10:00', { travelMode: 'walking', lat: 35.6586, lng: 139.7008, mapsUrl: G + 'Shibuya+Tokyu+Food+Show',
          description: 'Découvertes gourmandes.' }),
        S(d18, 'hikarie', 'Hikarie et d47 Museum', 'museum', 'recommended', '10:45', { travelMode: 'walking', lat: 35.6590, lng: 139.7036, mapsUrl: G + 'd47+Museum+Shibuya+Hikarie',
          description: 'Design et artisanat japonais.',
          whyVisit: 'Comprendre la diversité des savoir-faire des 47 préfectures japonaises.' }),
        S(d18, 'miyashita', 'Miyashita Park ou Cat Street', 'walk', 'optional', '11:45', { travelMode: 'walking', lat: 35.6620, lng: 139.7020, mapsUrl: G + 'Miyashita+Park+Tokyo',
          description: 'Architecture et créateurs.' }),
        S(d18, 'lunch', 'Déjeuner à Shibuya', 'restaurant', 'recommended', '12:30', { meal: 'lunch', description: 'Une bonne table à sélectionner.' }),
        S(d18, 'shinjuku-gyoen', 'Shinjuku Gyoen', 'garden', 'must_see', '14:00', { nameJa: '新宿御苑', travelMode: 'transit', lat: 35.6852, lng: 139.7101, mapsUrl: G + 'Shinjuku+Gyoen+National+Garden',
          description: 'Grand jardin paysager.',
          whyVisit: 'Un immense jardin mêlant styles japonais, anglais et français.' }),
        S(d18, 'mairie', 'Observatoire de la mairie de Tokyo', 'architecture', 'must_see', '15:45', { nameJa: '東京都庁', travelMode: 'walking', lat: 35.6896, lng: 139.6917, mapsUrl: G + 'Tokyo+Metropolitan+Government+Building+Observatory',
          description: 'Panorama gratuit au coucher du soleil.',
          whyVisit: 'Un observatoire à 202 mètres de hauteur, avec éventuellement le mont Fuji par temps clair.',
          bestTime: 'Au coucher du soleil' }),
        S(d18, 'kabukicho', 'Shinjuku et Kabukichō', 'district', 'recommended', '17:00', { nameJa: '歌舞伎町', travelMode: 'walking', lat: 35.6950, lng: 139.7030, mapsUrl: G + 'Kabukicho+Shinjuku+Tokyo',
          description: 'Tokyo illuminé.' }),
        S(d18, 'omoide-yokocho', 'Omoide Yokocho', 'walk', 'recommended', '18:00', { nameJa: '思い出横丁', travelMode: 'walking', lat: 35.6929, lng: 139.6996, mapsUrl: G + 'Omoide+Yokocho+Shinjuku',
          description: 'Petites ruelles bordées de comptoirs et de restaurants populaires.' }),
        S(d18, 'dinner', 'Dîner à Shinjuku', 'restaurant', 'recommended', '19:00', { meal: 'dinner', description: 'Yakitoris ou izakaya. Adresse à choisir.' }),
        S(d18, 'golden-gai', 'Golden Gai', 'bar', 'must_see', '21:00', { nameJa: '新宿ゴールデン街', travelMode: 'walking', lat: 35.6940, lng: 139.7046, mapsUrl: G + 'Golden+Gai+Shinjuku',
          description: 'Un verre dans un bar minuscule.' })
      ]
    }),

    { schemaVersion: '1.0', tripId: 'japan-2026', operation: 'upsert_experiences', experiences: [
      { id: 'tokyo-golden-gai-verre', stopId: d18 + '-golden-gai', category: 'drink', title: 'Boire un verre dans un petit bar de Golden Gai', description: 'L\'un des bars minuscules recommandés par le Routard.' },
      { id: 'tokyo-mairie-panorama', stopId: d18 + '-mairie', category: 'view', title: 'Admirer le panorama depuis la mairie de Tokyo', description: 'Depuis l\'observatoire gratuit, à 202 mètres de hauteur.' }
    ] },

    { schemaVersion: '1.0', tripId: 'japan-2026', operation: 'patch_day', day: { id: '2026-12-19', later: [
      { name: 'Shimokitazawa', description: 'Friperies, disquaires, curry japonais, cafés alternatifs.', reason: 'Très intéressant si une demi-journée se libère.' },
      { name: 'Sangenjaya', description: 'Vie locale, restaurants et petits bars.', reason: 'Bonne option pour une soirée près du deuxième hôtel.' },
      { name: 'Kagurazaka', description: 'Ruelles historiques et gastronomie.', reason: 'Intéressant, mais moins prioritaire.' },
      { name: 'Kiyosumi-Shirakawa', description: 'Torréfacteurs, art et cafés indépendants.', reason: 'Facultatif.' }
    ] } }
  ]);
  window.SEED_UPDATES = (window.SEED_UPDATES || []).concat([{ id: 'reorg-tokyo-1', label: 'Réorganisation des journées de Tokyo (7, 8, 16, 17 et 18 décembre)', ops: window.SEED_OPS.slice(-7) }]);
})();
