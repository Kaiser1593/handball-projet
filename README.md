# Handball World

Site d'information sur le monde du handball : histoire, règles, compétitions internationales (JO, Championnat du Monde, Championnat d'Europe, Ligue des Champions EHF), clubs, joueurs et actualités.

Site statique en HTML/CSS/JS vanilla, sans dépendance ni framework.

## Structure

```
index.html            Accueil
histoire.html          Histoire du handball
regles.html             Règles du jeu
competitions.html       Vue d'ensemble des compétitions
JO.html, mondial.html, euro.html, LDC.html   Pages dédiées à chaque compétition
joueurs.html            Clubs & joueurs
actualite.html          Liste des actualités
actualites/             Articles individuels
contact.html             Formulaire de contact
style.css                Feuille de style unique, partagée par toutes les pages
script.js                 Menu mobile + année dynamique dans le pied de page
live.js                    Classement en direct (LDC.html), via le proxy `worker/`
images/                    Illustrations et photos
worker/                    Proxy Cloudflare Worker vers l'API Highlightly (classements live), voir worker/README.md
```

## Lancer le site en local

Aucune installation nécessaire : ouvrez `index.html` dans un navigateur, ou servez le dossier avec un petit serveur statique, par exemple :

```
npx serve .
```

## Déploiement

Le site est prévu pour être hébergé gratuitement via GitHub Pages (branche `main`, dossier racine).
