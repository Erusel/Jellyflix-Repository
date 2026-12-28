# Jellyflix — dépôt de plugins Jellyfin

Catalogue des plugins **Jellyflix** (l'interface façon Netflix pour Jellyfin), à ajouter une fois dans Jellyfin pour installer et mettre à jour les modules depuis le tableau de bord.

## Ajouter le dépôt

*Tableau de bord → Extensions → Dépôts → +*

- Nom : `Jellyflix`
- URL :

  ```
  https://raw.githubusercontent.com/Erusel/Jellyflix-Repository/main/manifest.json
  ```

Ensuite, dans *Catalogue* : installer **Jellyflix Core**, puis les modules voulus (en général **Jellyflix Interface** au minimum), et redémarrer Jellyfin.
Ajoutez aussi le [thème CSS Jellyflix](https://github.com/Erusel/Jellyflix) dans *Général → CSS personnalisé*.

> Vous utilisiez l'ancien bundle collé dans JS Injector ? Supprimez-le, sinon tout tourne deux fois.
>
> Vous aviez des modules Jellyflix séparés ? Intro, Navigation, Accueil, Fiches et Animations sont réunis dans **Jellyflix Interface** ; Lecteur et Notifications sont dans **Jellyflix Core** 1.2.0. Installez Interface, mettez Core à jour, puis désinstallez les anciens.

## Les plugins

| Plugin | Contenu |
|---|---|
| [Jellyflix Core](https://github.com/Erusel/Jellyflix-Core) | **indispensable** : charge les modules, page Réglages, raccourcis, clic droit, lecteur vidéo, notifications |
| [Jellyflix Interface](https://github.com/Erusel/Jellyflix-Interface) | barre de navigation, « Surprends-moi », bandeau d'accueil, Top 10, pages Films / Séries, fiche en fenêtre, aperçu au survol, pastilles qualité, intro, animations |
| [Jellyflix Studio](https://github.com/Erusel/Jellyflix-Studio) | gestionnaire de métadonnées (administrateurs) |
| [Jellyflix Planning](https://github.com/Erusel/Jellyflix-Planning) | planning des séances entre amis |

Chaque plugin existe en deux variantes, choisies automatiquement par Jellyfin : `X.Y.Z.11` pour Jellyfin 10.11, `X.Y.Z.12` pour Jellyfin 12.x.

## Mise à jour du catalogue

`manifest.json` est généré par `update.mjs` à partir des releases GitHub des plugins (version, notes de version, lien du zip, somme MD5). Le workflow *Catalogue* le relance toutes les 3 heures ; pour publier tout de suite une nouvelle release : *Actions → Catalogue → Run workflow*.

En local :

```sh
node update.mjs
```

## Licence

MIT
