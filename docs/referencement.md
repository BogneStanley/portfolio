# Référencement, visibilité dans les moteurs génératifs et livraison HTTP

- Angular génère à la compilation l’accueil, les sections et chaque fiche projet. Les titres, descriptions, liens et contributions sont lisibles dans le HTML avant l’exécution de JavaScript. Angular hydrate ensuite les fenêtres et charge leur contenu interactif par un chunk séparé.
- Chaque page déclare son adresse canonique ainsi qu’un titre, une description et une image propres au partage. La compilation génère les visuels en 1200 × 630. Les fiches reprennent la capture principale du projet, ou son illustration si aucune capture n’est disponible. Les sections ont chacune un visuel à leur nom.
- Les données structurées identifient le profil et son ancrage à Yaoundé, la collection de projets et le fil d’Ariane des fiches. Les fiches conservent les sources publiques, les technologies confirmées et les contributions disponibles.
- Le sitemap reprend les routes prérendues indexables. L’assistant et les paramètres restent accessibles avec une directive `noindex`. Les adresses introuvables renvoient une page HTTP 404 avec des liens vers l’accueil et les projets.
- Nginx compresse les ressources textuelles. Les bundles avec empreinte sont mis en cache un an et les visuels une heure. Le HTML est revalidé à chaque visite.

Ces choix suivent les recommandations de Google pour la visibilité dans ses fonctionnalités génératives, qui reposent sur les mêmes bases d’indexation et de contenu. [Guide Google Search Central](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

Les mesures et limites sont documentées dans [docs/performance.md](performance.md). Les sources des projets sont dans [docs/project-sources.md](project-sources.md).
