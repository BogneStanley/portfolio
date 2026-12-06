# Performances et validation

Les pages sont prérendues puis hydratées par Angular. Les composants de route, l’assistant, GSAP et Three.js sont chargés à la demande. Le budget Angular du bundle initial reste fixé à 500 Ko pour l’avertissement.

Les images restent dans le HTML. Sur l’accueil, un cadre fixe laisse défiler les scènes avec GSAP. Les scènes s’affichent dans l’ordre de lecture lorsque les animations sont réduites ou que la fenêtre est trop basse. La déformation des images des projets s’active avec WebGL sur ordinateur compatible.

Les scripts de validation contrôlent les réponses Nginx, l’accessibilité avec axe, les transitions d’accueil, les parcours clavier, le presse-papiers et les liens directs. Voir les [commandes de développement](developpement.md).
