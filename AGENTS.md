# CV d'Alexandre Berge — consignes de travail

Site statique publié sur GitHub Pages (`alexandre-berge.fr`). Le fonctionnement, les pages et le démarrage local sont dans `README.md` ; les règles de contribution dans `CONTRIBUTING.md`, les licences dans `LICENSING.md`.

- HTML, CSS et JavaScript natifs : pas de framework, pas de dépendance, pas de compilation. Le CV principal est `index.html`.
- Polices, images et scripts restent locaux : aucun service tiers ajouté au chargement du CV.
- Le PDF `assets/cv-alexandre-berge.pdf` doit rester cohérent avec le contenu de `index.html`.
- Avant de livrer : `python3 scripts/check-site.py` et `python3 -m unittest discover -s scripts -p 'test_*.py'` (les mêmes contrôles que la CI).
- Un push sur `main` publie le site (`.github/workflows/site.yml`).
- Aperçu : `python3 -m http.server 8000 --bind 127.0.0.1`.
