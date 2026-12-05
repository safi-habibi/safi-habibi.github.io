# Portfolio — Safi HABIBI

Site vitrine statique et interactif présentant le profil, le parcours et les réalisations Data Engineering / Data Analysis de **Safi HABIBI** (étudiant en BUT 2 Science des Données — parcours VCOD à l'IUT de Metz & Licence 2 Mathématiques à Besançon), en recherche d'un **stage académique de 8 à 12 semaines à partir du 19 avril 2027**.

> **Profil GitHub :** [@safihab275-coder](https://github.com/safihab275-coder) — **Dépôt :** [`safihab275-coder.github.io`](https://github.com/safihab275-coder/safi-habibi-coder.github.io)  
> **Portfolio en ligne (GitHub Pages) :** https://safihab275-coder.github.io/

## Stack Technique

- **Frontend statique (100 % compatible GitHub Pages) :** HTML5 sémantique, CSS3 avec thème **Sombre par défaut** + bascule **Clair / Sombre** persistée (`localStorage`), JavaScript modulaire (`ES5/ES6`).
- **Typographie :** Google Fonts `Inter` & `JetBrains Mono` (avec fallbacks système).
- **Visualisations interactives :** `Chart.js 4.4.7` (UMD via CDN jsDelivr, avec fallback propre hors ligne) alimenté par `./data/projects-metrics.json`, et schémas d'architecture SVG cliquables/accessibles au clavier.

## Arborescence

```text
portfolio/
├── index.html                  # Page principale sémantique
├── css/
│   └── styles.css              # Tokens Dark/Light, responsive grid, modales
├── js/
│   ├── main.js                 # Thème, navigation, modales, inspecteurs SVG, hydratation JSON
│   └── charts.js               # Graphiques Chart.js synchronisés au thème
├── data/
│   └── projects-metrics.json   # Métriques agrégées réelles (< 50 Ko)
├── assets/
│   ├── CV_Safi_HABIBI.pdf      # CV 1 page
│   ├── profile.jpg             # Portrait optimisé (EXIF supprimés)
│   └── sae30*.png              # Captures d'exécution anonymisées (HeidiSQL, Hop, Colab, Sheets)
├── .gitignore
└── README.md
```

## Projets présentés

1. **SAÉ 3.02 — Data Warehouse Prix des Carburants (2024–2025)** : ETL Apache Hop (`.hpl`/`.hwf`, chargement par lots de 5 000 lignes, SCD Type 1) vers MariaDB en schéma en étoile (`f_prixCarburant` : 2 662 330 lignes exactes), requêtage OLAP sous HeidiSQL.
2. **SAÉ 3.01 — Observatoire des Décisions Municipales du Grand Est** : scraping éthique (`PoliteSession`, `robots.txt`, cache SHA-256), extraction PDF & OCR Tesseract (`fra`), anonymisation RGPD, géocodage API BAN, audit humain croisé (Kappa 0,586) et 75/75 tests unitaires.
3. **Projet secondaire (En cours) — Prévision de séries temporelles sous R** : décomposition structurelle (`Tendance + Saisonnalité + Résidus`), CVS et lissage exponentiel (Holt-Winters).

## Prévisualisation locale

Depuis le dossier `./portfolio/`, démarrer un serveur HTTP statique (ex. Python) :

```bash
python -m http.server 8080 --bind 127.0.0.1
```

Puis ouvrir `http://127.0.0.1:8080` dans un navigateur.

## Sécurité & Confidentialité

Ce dépôt exclut strictement toute information sensible ou archive brute : aucun fichier de variables locales, mot de passe, identifiant ou nom d'hôte privé de base de données, clé API, archive `.zip`, fichier XML annuel, document `.docx`, PDF scanné ou cache OCR n'est versionné.
