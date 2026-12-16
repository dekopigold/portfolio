# Portfolio — Pierre Kossi DEGBOEVI

Site personnel : automatisation Excel/VBA, applications métier .NET/Blazor et accompagnement IT pour les PME au Togo.

**En ligne : [pierredegboevi.com](https://pierredegboevi.com/)**

## Contenu

- Présentation et services
- Réalisations clients : Miabé Batik, Élixir du Terroir, BrendaSTYLE, Dongshoes, JonasClean
- Applications métier : CimentStock, ASSIMETO
- Contact

## Technique

Site statique en HTML, CSS et JavaScript, sans framework, hébergé sur GitHub Pages.

## Version anglaise

`index.html` est la source (français + textes anglais dans les attributs `data-en`). La page `en/index.html` est générée : après toute modification, lancer

```
python _build/build-en.py
```

`python _build/make-og.py` régénère l'image de partage `og-image.jpg` (1200×630).

## Page de secours en cas de panne

Le dossier `_secours/` contient un Worker Cloudflare qui se place devant GitHub Pages. Quand GitHub ne répond plus, il affiche la dernière copie connue de la page, ou à défaut la page « site en maintenance » (`_secours/maintenance.html`).

Après toute modification de la page de maintenance ou du logo, lancer

```
python _secours/build.py
```

puis recoller le contenu de `_secours/worker.js` dans le Worker `portfolio-secours` sur Cloudflare.
