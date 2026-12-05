# Le Japon à deux

Appli web installable (PWA) pour un voyage au Japon.
Aucun serveur, aucun compte, aucune clé : des fichiers statiques à héberger en HTTPS.

## Fichiers

- `index.html`, `styles.css`, `app.js` : l'interface (quatre onglets, fiches, import, export).
- `core.js` : stockage sur le téléphone, dates à l'heure du Japon, liens Google Maps, import JSON.
- `seed.js` : le programme de départ. Il n'est lu qu'au premier lancement ou après « Revenir au programme de départ ».
- `contract.js` : le mode d'emploi JSON à donner à ChatGPT (aussi accessible depuis le menu de l'appli).
- `sw.js`, `manifest.webmanifest`, `icons/` : installation sur l'écran d'accueil et fonctionnement hors connexion.
- `vendor/` (Leaflet 1.9.4) et `fonts/` (Anton) : embarqués pour fonctionner sans réseau.

## Tester en local

    python3 -m http.server 8765

Puis ouvrir http://localhost:8765.

## Mettre en ligne

N'importe quel hébergeur statique gratuit en HTTPS convient (GitHub Pages, Netlify, Cloudflare Pages).
Après une modification du code, changer `japon-shell-v1` dans `sw.js` pour forcer le rafraîchissement.

## Installer sur iPhone

Ouvrir l'adresse dans Safari, bouton Partager, « Sur l'écran d'accueil ». Lancer l'appli une fois avec du réseau :
elle est ensuite consultable hors connexion. Les fonds de carte déjà affichés restent disponibles ;
les itinéraires Google Maps demandent du réseau.

## Données

Tout ce qui est importé (adresses, réservations, coches) reste sur le téléphone, dans le stockage du navigateur.
Rien n'est envoyé ailleurs. Pour partager entre les deux téléphones : Menu, Exporter, « Copier avec mes coches »,
puis sur l'autre téléphone Menu, « Mettre à jour le programme », Coller.
