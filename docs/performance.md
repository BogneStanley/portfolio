# Performances et validation

Les pages sont prérendues puis hydratées par Angular. Les composants de route, l’assistant, GSAP et Three.js sont chargés à la demande. Le budget Angular du bundle initial reste fixé à 500 Ko pour l’avertissement.

Les images restent dans le HTML. La scène filaire et la déformation d’image s’activent sur ordinateur compatible. Le mobile, une demande de réduction des animations et l’échec de WebGL sont couverts par le rendu statique ou les transitions courtes. Le loader accompagne le chargement réel de l’image du héros pendant une seconde au maximum.

Les scripts de validation contrôlent les réponses Nginx, l’accessibilité avec axe, les parcours clavier, le réseau lent, le presse-papiers et les liens directs. Voir les [commandes de développement](developpement.md).
