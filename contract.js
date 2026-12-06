/* Format définitif à transmettre à ChatGPT (bouton « Copier » dans le menu). */
window.CONTRACT = `# Format JSON de l'appli « Le Japon à deux » (version 1.0, définitive)

Tu prépares les mises à jour de notre appli de voyage. Quand j'écris « JSON pour l'appli », réponds avec UN SEUL bloc de code JSON valide, sans texte autour ni commentaire à l'intérieur. Je le collerai tel quel dans l'appli, qui le vérifie avant de l'accepter.

## Règles générales

- Enveloppe obligatoire : "schemaVersion": "1.0", "tripId": "japan-2026", "operation": "...".
- Pour plusieurs opérations en une fois, renvoie un tableau JSON d'enveloppes.
- Les "id" sont stables : minuscules, chiffres et tirets. Réutilise TOUJOURS l'id existant d'un lieu ou d'une adresse (ils figurent dans le programme actuel que je te fournis), sinon tu crées un doublon.
- Id d'une journée = sa date (AAAA-MM-JJ). Id d'une étape = date + nom court ("2026-12-07-tsukiji"). Id d'une adresse = nom court ("maisen-aoyama").
- Dates AAAA-MM-JJ, heures HH:MM à l'heure du Japon, prix en yens.
- Un champ inconnu ou non vérifié est OMIS (pas de null, pas de texte vide). N'invente jamais une note, un prix, un horaire, une adresse, des coordonnées, un temps de trajet ou une distance.
- Ne fournis "lat" et "lng" que si tu es certain des coordonnées. Sinon donne "mapsUrl" (lien de recherche Google Maps) ou "mapsQuery" (texte à chercher) : l'appli s'en sert pour les itinéraires.
- Textes en français, courts, faits pour être lus sur un téléphone. Une rubrique vide n'est pas affichée : n'en remplis pas pour faire du volume.
- L'appli conserve nos coches et le statut des restaurants déjà choisi sur le téléphone. Pour imposer un statut, ajoute "forceStatus": true dans l'enveloppe.

## Valeurs autorisées (toute autre valeur est refusée)

- category d'une étape : temple (temple ou sanctuaire), museum, garden (jardin ou parc), district (quartier, lieu emblématique), architecture, walk, restaurant, cafe, bar, market, shopping, transport, lodging, experience
- priority d'une étape : must_see, recommended, optional
- status d'une journée : to_prepare, proposed, validated, done
- status d'une adresse : to_discuss (proposée), validated, booked, tested, rejected
- level d'une adresse : detour (mérite un détour), on_route (excellente adresse sur le parcours), practical (option pratique à proximité)
- kind d'une adresse : restaurant, cafe, bar, bakery, market, ice_cream (glacier)
- meal : breakfast, lunch, dinner, snack, drinks
- category d'une expérience : food, drink, craft, view, tradition, architecture, culture, curiosity, local_life, art, nature
- travelMode : walking, transit
- verificationStatus : verified, partially_verified, unverified

## Opérations

1. upsert_day : une journée complète. "stops" REMPLACE les étapes de la journée, dans l'ordre du tableau. C'est l'opération à utiliser pour le programme détaillé d'une journée.
2. patch_day : retoucher une journée sans tout renvoyer. Les étapes fournies sont ajoutées ou modifiées par id ; "removeStopIds" en retire.
3. upsert_stops : ajouter ou modifier des étapes ("dayId" + "stops").
4. upsert_restaurants : ajouter ou modifier des adresses ("restaurants").
5. upsert_experiences : ajouter ou modifier des expériences ("experiences").
6. upsert_logistics : "stays", "transports", "reservations", "info".
7. remove : supprimer par id ("days", "stops", "restaurants", "experiences", "stays", "transports", "reservations", "info").
8. replace_trip : remplace tout le voyage (format de l'export de l'appli). Ne l'utilise que si je le demande.

## Journée ("day")

- id, date, city, title, subtitle, summary (2 phrases maximum), status
- areas : les grands quartiers de la journée, à la maille des guides (Routard), trois au plus. Ils s'affichent dans le bandeau du jour pour se repérer
- tips : liste de conseils généraux pour la journée
- notes : une information importante à voir tout de suite (facultatif)
- alternatives : programmes qui ne se cumulent pas (par exemple deux soirées possibles). Liste de { "id", "title", "description", "condition" }. Chaque étape propre à un programme porte "alt": "<id du programme>". Nous choisirons dans l'appli.
- later : idées reportées. Liste de { "name", "description", "reason", "suggestedDate", "mapsUrl" }
- verificationNote : une phrase sur ce qui reste à vérifier
- stops, meals, restaurants, experiences : voir ci-dessous

## Étape ("stops")

Obligatoires : id, name, category, priority.
- nameJa : nom japonais. area : quartier.
- startTime : horaire INDICATIF. Ajoute "fixedTime": true seulement si l'heure est impérative (train, créneau réservé), et "booked": true si c'est réservé.
- durationMinutes : nombre de minutes.
- description : une phrase de présentation.
- whyVisit : pourquoi y aller.
- culturalContext : contexte historique ou culturel (quelques phrases).
- highlights : à ne pas manquer. Liste de { "title", "text" }, chaque élément avec sa courte explication.
- bestTime : le meilleur moment. crowdAdvice : conseil indicatif pour éviter la foule.
- practicalTips : liste de conseils pratiques et de coutumes.
- openingHours, reservationAdvice, info (autre chose à savoir).
- gem : la petite pépite, un détail que peu de gens remarquent (facultatif).
- alternative : plan B, sous la forme { "name", "text" }.
- address, addressJa, mapsUrl, mapsQuery, lat, lng, travelMode.
- sources : liste de { "label", "url" }.
- Pour un repas dans le parcours : "category": "restaurant" et "meal": "lunch" (ou dinner, etc.). L'appli y affichera les adresses proposées pour ce repas.
- Pour une étape qui est elle-même une adresse (un café par exemple) : "restaurantId": "<id de l'adresse>".
- "alt" : id du programme au choix auquel l'étape appartient.

## Repas ("meals") et adresses ("restaurants")

"meals" : liste de { "type", "note", "preferredRestaurantId", "restaurantOptions" }. "restaurantOptions" est une liste d'id d'adresses décrites dans "restaurants" (ou déjà présentes dans l'appli). "note" précise une condition éventuelle.

Les adresses restent des propositions ("status": "to_discuss") tant que nous ne les avons pas validées. Petits-déjeuners et pauses sont facultatifs : n'en propose que s'ils valent le coup.

Adresse. Obligatoires : id, name.
- nameJa, kind, city, area, address, cuisine
- description : une phrase sur le lieu.
- whyRecommended : pourquoi elle nous correspond.
- recommendedDishes : liste de { "name", "text" }, chaque plat avec son explication.
- sharingAdvice : comment commander et partager à deux.
- bestArrivalTime : heure d'arrivée conseillée. crowdAdvice : conseil indicatif contre l'attente.
- budgetJPY : texte par personne, par exemple "2000 à 4000".
- ratings : { "tabelog": { "score", "count" }, "google": { "score", "count" }, "others": [ { "source", "text" } ], "note" }. Ne mélange jamais les sources. "note" signale des notes non revérifiées.
- reservationAdvice, hours, closed (jour de fermeture)
- practicalTips : liste (fonctionnement, paiement, particularités).
- gem, level, status, preferred (true pour notre premier choix)
- mapsUrl, mapsQuery, lat, lng, website, tabelogUrl
- sources : liste de { "label", "url" }. verificationStatus, verifiedAt (date).
- Hors d'une journée (opération upsert_restaurants), ajoute "dayId" et "meal" pour proposer l'adresse à un repas précis.

## Expérience ("experiences")

Obligatoires : id, title ET description (la courte explication). Sans description, l'import est refusé.
- category
- Un rattachement : "stopId" (une étape), "dayId" (une journée) ou "city" (toute une ville).

## Logistique

- stays : id, city, area, name, nameJa, address, addressJa, checkIn, checkOut, checkInTime, checkOutTime, phone, notes
- transports : id, date, from, to, mode, depart, arrive, fromStation, toStation, train, seats, notes, confirmed (true ou false)
- reservations : id, date, time, title, place, link, notes
- info : id, title, text

## Exemple complet : une journée

{
  "schemaVersion": "1.0",
  "tripId": "japan-2026",
  "operation": "upsert_day",
  "day": {
    "id": "2026-12-07",
    "date": "2026-12-07",
    "city": "Tokyo",
    "title": "Du marché de Tsukiji à Asakusa",
    "subtitle": "Marché, jardin et vieux Tokyo",
    "summary": "Une journée entre gastronomie et traditions.",
    "status": "proposed",
    "areas": ["Tsukiji", "Ginza", "Asakusa"],
    "tips": ["Arriver tôt au marché.", "Partager pour goûter davantage."],
    "alternatives": [
      { "id": "soir-asakusa", "title": "Soirée à Asakusa", "description": "Rester dans le quartier pour dîner." },
      { "id": "soir-ginza", "title": "Soirée à Ginza", "description": "Revenir à Ginza pour un bar.", "condition": "S'il reste de l'énergie." }
    ],
    "stops": [
      {
        "id": "2026-12-07-tsukiji",
        "name": "Marché extérieur de Tsukiji",
        "nameJa": "築地場外市場",
        "category": "market",
        "area": "Tsukiji",
        "priority": "must_see",
        "startTime": "09:00",
        "durationMinutes": 120,
        "description": "Ruelles d'échoppes autour de l'ancien marché aux poissons.",
        "whyVisit": "Goûter sur le pouce les meilleurs produits de la mer.",
        "culturalContext": "Quelques phrases d'histoire.",
        "highlights": [ { "title": "Le tamagoyaki", "text": "Omelette roulée légèrement sucrée, vendue en brochette." } ],
        "bestTime": "Avant 10 h",
        "crowdAdvice": "Les allées se remplissent en fin de matinée.",
        "practicalTips": ["Manger devant l'échoppe, pas en marchant."],
        "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Tsukiji+Outer+Market+Tokyo",
        "travelMode": "transit",
        "sources": [ { "label": "Guide du Routard" } ]
      },
      {
        "id": "2026-12-07-lunch",
        "name": "Déjeuner à Tsukiji",
        "category": "restaurant",
        "meal": "lunch",
        "priority": "recommended",
        "startTime": "12:00"
      },
      {
        "id": "2026-12-07-bar-ginza",
        "name": "Un verre à Ginza",
        "category": "bar",
        "priority": "optional",
        "alt": "soir-ginza",
        "mapsQuery": "Ginza Tokyo"
      }
    ],
    "meals": [
      { "type": "lunch", "preferredRestaurantId": "exemple-sushi", "restaurantOptions": ["exemple-sushi"] }
    ],
    "restaurants": [
      {
        "id": "exemple-sushi",
        "name": "Nom du restaurant",
        "nameJa": "店名",
        "kind": "restaurant",
        "area": "Tsukiji",
        "cuisine": "Sushi",
        "status": "to_discuss",
        "whyRecommended": "Pourquoi cette adresse nous correspond.",
        "recommendedDishes": [ { "name": "Chūtoro", "text": "Thon mi-gras, à comparer avec l'ōtoro." } ],
        "sharingAdvice": "Prendre deux assortiments différents.",
        "bestArrivalTime": "Avant 11:30",
        "budgetJPY": "3000 à 4000",
        "ratings": { "tabelog": { "score": 3.58, "count": 240 } },
        "closed": "Dimanche",
        "mapsUrl": "https://www.google.com/maps/search/?api=1&query=Nom+du+restaurant+Tsukiji",
        "sources": [ { "label": "Tabelog", "url": "https://tabelog.com/..." } ],
        "verificationStatus": "partially_verified",
        "verifiedAt": "2026-12-06"
      }
    ],
    "experiences": [
      { "id": "tsukiji-otoro", "stopId": "2026-12-07-tsukiji", "category": "food", "title": "Goûter l'ōtoro", "description": "Partie très grasse et fondante du thon rouge, à comparer avec le chūtoro." }
    ],
    "later": [ { "name": "Un lieu reporté", "description": "Pourquoi il est intéressant.", "reason": "Fermé le lundi.", "suggestedDate": "2026-12-17" } ],
    "verificationNote": "Horaires du marché à revérifier la veille."
  }
}

## Exemple : retouches rapides

[
  { "schemaVersion": "1.0", "tripId": "japan-2026", "operation": "patch_day", "day": { "id": "2026-12-08", "status": "validated", "removeStopIds": ["2026-12-08-nezu"] } },
  { "schemaVersion": "1.0", "tripId": "japan-2026", "operation": "upsert_logistics", "transports": [ { "id": "tr-tokyo-hiroshima", "date": "2026-12-09", "from": "Tokyo", "to": "Hiroshima", "mode": "Shinkansen", "depart": "09:12", "arrive": "13:05", "confirmed": true } ] }
]
`;
