# Référencement et livraison HTTP

Angular prérend l’accueil, les projets, le profil, le contact et les fiches du catalogue. Chaque page reçoit un titre, une description, une URL canonique et des métadonnées de partage. La page d’accueil contient les données structurées `ProfilePage` et `Person`. Le script de build utilise les routes prérendues pour écrire le sitemap et appliquer `SITE_URL` aux métadonnées.

Nginx sert les documents statiques aux URL directes. La page d’erreur répond avec le statut HTTP 404 et reste exclue du sitemap. Une ressource manquante renvoie aussi HTTP 404. Les bundles et les polices avec empreinte sont mis en cache un an. Le HTML est revalidé à chaque visite.

Consulter le [guide de développement](developpement.md) pour les vérifications HTTP et navigateur.
