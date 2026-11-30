# رفّ المانغا

## Lancer le projet

Installez Node.js 20.9 ou plus récent. Décompressez le ZIP, ouvrez un terminal dans `manga-app`, puis lancez ces commandes.

```bash
npm ci
npm run dev
```

Ouvrez [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Ajouter un manga

Créez un dossier par manga directement dans `public`. Dans chaque dossier, ajoutez `cover.png`, les images des pages et un fichier `info.json` encodé en UTF-8. Si le dossier contient un seul fichier JSON, celui-ci peut porter un autre nom.

```json
{
  "title": "عنوان المانغا",
  "rating": 8.7,
  "chapters": 12,
  "type": "عسكري, حربي, سينين",
  "story": "نبذة قصيرة عن القصة."
}
```

`chapters` est le nombre de chapitres affiché sur la carte. `type` contient les genres du manga, séparés par des virgules (`,` ou `،`) ; ils s’affichent sur la carte, dans le lecteur et servent de filtres sur la page d’accueil. Un tableau JSON (`["عسكري", "حربي"]`) est aussi accepté. Le lecteur parcourt toutes les images du dossier par ordre alphabétique, en excluant `cover.png`. Utilisez des noms comme `001.png`, `002.png` et `010.png` pour conserver l’ordre voulu. Formats acceptés : PNG, JPG, JPEG, WebP, AVIF, GIF et BMP.

Sur mobile, le bouton d’information affiche le synopsis. Le lecteur utilise le curseur, les boutons, les flèches du clavier ou un balayage horizontal.

## Mode production

Placez le contenu dans `public` avant de lancer `npm run build`, puis démarrez avec `npm start`. Redémarrez le serveur de production après l’ajout de fichiers dans `public`.
