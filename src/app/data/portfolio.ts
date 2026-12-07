// Profil et contenus du portfolio.
export type WindowId =
  'projects' | 'about' | 'skills' | 'experiences' | 'contact' | 'settings' | 'chat';
export type WindowStatus = 'closed' | 'open' | 'minimized';
export type ProjectCategory = 'web' | 'backend' | 'mobile' | 'package' | 'media' | 'learning';
export type ProjectFilter = 'all' | ProjectCategory;
export const WINDOW_PATHS: Record<WindowId, string> = {
  projects: 'projets',
  about: 'a-propos',
  skills: 'competences',
  experiences: 'experiences',
  contact: 'contact',
  chat: 'assistant',
  settings: 'parametres',
};
export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Application web',
  backend: 'API & backend',
  mobile: 'Application mobile',
  package: 'Package Flutter',
  media: 'Podcast',
  learning: 'Formation',
};
export const SOCIAL_PROFILES: Partial<Record<'linkedin' | 'github', string>> = {
  linkedin: 'https://www.linkedin.com/in/stanley-bogne-moafo-160bb61a8/',
  github: 'https://github.com/BogneStanley',
};
export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  category: ProjectCategory;
  additionalCategories?: readonly ProjectCategory[];
  image: string;
  number: string;
  topics: string[];
  links?: { label: string; url: string }[];
  screenshot?: { src: string; kind: 'mobile' | 'web'; alt: string; cropTop?: number };
  gallery?: { src: string; alt: string; label: string }[];
  details?: { description?: string; contribution?: string; architecture?: string };
}
export const PROFILE = {
  name: 'Bogne Stanley',
  fullName: 'Bogne Stanley',
  role: 'Ingénieur logiciel',
  email: 'stanley.moafo@gmail.com',
  phone: '+237 6 55 11 95 02',
  phoneHref: '+237655119502',
  location: 'Yaoundé, Cameroun',
  mobility: 'Mobile internationalement',
  cv: '/cv-bogne-stanley.pdf',
  introduction: 'Des applications web et mobiles, de la conception à la mise en production.',
  biography:
    'Ingénieur logiciel spécialisé en Java, Spring Boot, Angular et Flutter, je conçois des applications web et mobiles et leurs services backend. Mon expérience couvre les paiements, l’épargne collaborative, la mobilité et les plateformes de services. J’interviens aussi sur l’architecture, la sécurité, le déploiement et la formation des équipes.',
  languages: ['Français · natif', 'Anglais · B1'],
  qualities: ['Autonome', 'Autodidacte', 'Proactif', 'Travail en équipe', 'Flexible'],
  interests: ['Entrepreneuriat', 'Échecs', 'Lecture'],
  community:
    'Encadrement en développement Java et Flutter au sein du club informatique de SUP’PTIC.',
};
export const APPLICATIONS: { id: WindowId; label: string; short: string; file: string }[] = [
  { id: 'projects', label: 'Projets', short: 'Explorer', file: 'projets.dossier' },
  { id: 'about', label: 'À propos', short: 'Découvrir', file: 'à-propos.txt' },
  { id: 'skills', label: 'Compétences', short: 'Construire', file: 'compétences.app' },
  { id: 'experiences', label: 'Expériences', short: 'Parcourir', file: 'expériences.dossier' },
  { id: 'contact', label: 'Contact', short: 'Échanger', file: 'contact.mail' },
  { id: 'chat', label: 'Assistant', short: 'Discuter', file: 'assistant.local' },
  { id: 'settings', label: 'Paramètres', short: 'Personnaliser', file: 'paramètres.app' },
];
export const PROJECTS: Project[] = [
  {
    id: 'portfolio',
    title: 'Portfolio',
    description:
      'Portfolio interactif inspiré d’un système d’exploitation : fenêtres déplaçables et redimensionnables, ancrage des applications, thèmes personnalisables et assistant local. Sur mobile, le bureau devient un écran d’accueil avec des applications en plein écran.',
    details: {
      architecture:
        'Application Angular à composants autonomes. Un service central gère l’état et la disposition des fenêtres avec des signaux. Les routes et les liens directs sont gérés par Angular Router. Nginx sert les fichiers statiques de l’application dans un conteneur Docker.',
    },
    technologies: ['Angular', 'TypeScript', 'GSAP', 'SCSS', 'Docker'],
    topics: ['Interface interactive', 'Animations', 'Design responsive'],
    category: 'web',
    image: '/projects/portfolio.svg',
    gallery: [
      {
        src: '/projects/screens/portfolio-mobile.webp',
        alt: 'Écran d’accueil du portfolio sur mobile avec le profil et les raccourcis des sections.',
        label: 'Portfolio sur mobile',
      },
    ],
    screenshot: {
      src: '/projects/screens/portfolio.png',
      kind: 'web',
      alt: 'Bureau du portfolio de Bogne Stanley avec sa présentation et ses technologies',
    },
    links: [{ label: 'Explorer le portfolio', url: 'https://stanley-bogne.me/' }],
    number: '01',
  },
  {
    id: 'makeba-new-style',
    title: 'Makeba New Style',
    description:
      'Boutique en ligne de mode féminine proposant des hauts, jeans, pantalons et robes pour le quotidien et les sorties.',
    technologies: [],
    topics: ['E-commerce', 'Mode féminine', 'Catalogue de vêtements'],
    category: 'web',
    image: '/projects/makeba-new-style.svg',
    gallery: [
      {
        src: '/projects/screens/makeba-accueil.webp',
        alt: 'Page d’accueil de Makeba New Style avec la sélection de vêtements et la navigation.',
        label: 'Accueil de la boutique',
      },
      {
        src: '/projects/screens/makeba-catalogue.webp',
        alt: 'Page Collections avec les filtres et la grille du catalogue Makeba New Style.',
        label: 'Catalogue et filtres',
      },
      {
        src: '/projects/screens/makeba-mobile.webp',
        alt: 'Fiche produit de Makeba New Style sur mobile avec le fil d’Ariane et la galerie.',
        label: 'Fiche produit sur mobile',
      },
    ],
    links: [{ label: 'Voir la boutique', url: 'https://makeba-ns.cm/' }],
    number: '02',
  },
  {
    id: 'bluedata',
    title: 'Blue Data',
    description:
      'Service web de recharge de forfaits internet et de crédit Blue Camtel. L’utilisateur choisit une offre, renseigne le numéro bénéficiaire, paie par Mobile Money et suit la recharge pour lui-même ou un proche.',
    technologies: [],
    topics: ['Télécoms', 'Recharge Blue Camtel', 'Mobile Money'],
    category: 'web',
    links: [
      {
        label: 'Voir le site',
        url: 'https://bluedata.stanley-bogne.me/',
      },
    ],
    screenshot: {
      src: '/projects/screens/bluedata.webp',
      kind: 'web',
      alt: 'Accueil de Blue Data sur ordinateur avec les options d’achat de crédit et de forfait.',
    },
    image: '/projects/bluedata.svg',
    gallery: [
      {
        src: '/projects/screens/bluedata-forfait.webp',
        alt: 'Fenêtre de sélection du forfait Blue Camtel sur ordinateur.',
        label: 'Choix d’un forfait',
      },
      {
        src: '/projects/screens/bluedata-credit.webp',
        alt: 'Formulaire de recharge Blue Data sur ordinateur avec les champs de montant et de numéros.',
        label: 'Formulaire de recharge',
      },
      {
        src: '/projects/screens/bluedata-mobile.webp',
        alt: 'Accueil mobile de Blue Data avec les options d’achat de crédit et de forfait.',
        label: 'Accueil sur mobile',
      },
    ],
    number: '03',
  },
  {
    id: 'lehiboo',
    title: 'Le Hiboo Experiences',
    description:
      'Plateforme de sorties et de billetterie locale pour découvrir et réserver concerts, spectacles ou ateliers. Côté organisateurs, elle rassemble publication des événements, réservations, billets et statistiques.',
    technologies: [],
    topics: ['Événementiel', 'Billetterie', 'Réservation en ligne'],
    category: 'web',
    links: [
      {
        label: 'Voir le site',
        url: 'https://lehiboo.com/fr',
      },
    ],
    screenshot: {
      src: '/projects/screens/lehiboo.webp',
      kind: 'web',
      alt: 'Capture du site Le Hiboo Experiences',
    },
    image: '/projects/lehiboo.svg',
    gallery: [
      {
        src: '/projects/screens/lehiboo-mobile.webp',
        alt: 'Accueil mobile du Hiboo avec la présentation des activités et la barre de navigation.',
        label: 'Accueil sur mobile',
      },
    ],
    number: '04',
  },
  {
    id: 'smalldeals',
    title: 'SmallDeals',
    description:
      'Marketplace web dédiée au commerce au Cameroun. Elle réunit des produits et des boutiques dans un même catalogue, avec des offres promotionnelles, la commande en ligne et la livraison.',
    technologies: [],
    topics: ['E-commerce', 'Marketplace', 'Commerce local'],
    category: 'web',
    additionalCategories: ['mobile'],
    links: [
      { label: 'Voir le site', url: 'https://small-deals.com/' },
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=cm.viaziza.smalldeals',
      },
    ],
    screenshot: {
      src: '/projects/screens/smalldeals-webapp.webp',
      kind: 'web',
      alt: 'Accueil de la marketplace web SmallDeals, avec la recherche, les catégories et le catalogue.',
    },
    image: '/projects/smalldeals.svg',
    gallery: [
      {
        src: '/projects/screens/smalldeals.webp',
        alt: 'Catalogue de l’application mobile SmallDeals, présenté sur Google Play.',
        label: 'Catalogue sur mobile',
      },
      {
        src: '/projects/screens/smalldeals-2.webp',
        alt: 'Deuxième capture officielle de SmallDeals sur Google Play.',
        label: 'Capture Google Play 2',
      },
      {
        src: '/projects/screens/smalldeals-3.webp',
        alt: 'Troisième capture officielle de SmallDeals sur Google Play.',
        label: 'Capture Google Play 3',
      },
    ],
    number: '05',
  },
  {
    id: 'afrolancer',
    title: 'Afrolancer',
    description:
      'Marketplace panafricaine qui permet aux clients de rechercher des freelances vérifiés et de publier des projets. Conception et développement des interfaces Angular du parcours de mise en relation.',
    details: {
      description:
        'Afrolancer met en relation des clients et des freelances africains. Les clients peuvent parcourir les profils par compétence et publier un brief. Les freelances peuvent présenter leur expérience, leur disponibilité, leur tarif et les liens vers leurs travaux.',
      contribution:
        'Conception et développement des interfaces Angular du parcours de mise en relation.',
    },
    technologies: ['Angular'],
    topics: ['Recherche de talents', 'Publication de projets', 'Profils freelances'],
    category: 'web',
    image: '/projects/afrolancer.svg',
    screenshot: {
      src: '/projects/screens/afrolancer-pioneer.webp',
      kind: 'web',
      alt: 'Page publique du programme Pioneer 100 d’Afrolancer.',
    },
    links: [{ label: 'Voir le site', url: 'https://afrolancer.pro/' }],
    number: '06',
  },
  {
    id: 'freemopay',
    title: 'FreemoPay',
    description:
      'Application de tontine et d’épargne collective : centralisation des cotisations, suivi des contributions et bilans de groupe. Conception et développement mobile et backend chez Freemo.',
    details: {
      description:
        'Application de tontine et d’épargne collective qui centralise les cotisations et permet aux groupes de suivre les contributions et de consulter leurs bilans.',
      contribution: 'Conception et développement de l’application mobile et du backend chez Freemo.',
    },
    technologies: ['Flutter', 'Spring Boot'],
    topics: ['Tontines', 'Épargne collective', 'Suivi des cotisations'],
    category: 'mobile',
    additionalCategories: ['web'],
    image: '/projects/freemopay.svg',
    gallery: [
      {
        src: '/projects/screens/freemopay.webp',
        alt: 'Capture de l’application FreemoPay publiée sur Google Play.',
        label: 'Application mobile FreemoPay',
      },
      {
        src: '/projects/screens/freemopay-site.png',
        alt: 'Visuel de l’application FreemoPay sur son site officiel.',
        label: 'Visuel du site officiel',
      },
      {
        src: '/projects/screens/freemopay-2.webp',
        alt: 'Deuxième capture officielle de l’application FreemoPay sur Google Play.',
        label: 'Capture Google Play 2',
      },
    ],
    links: [
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.freemopay.freemoapp',
      },
      { label: 'Voir le site', url: 'https://freemopay.com/' },
    ],
    screenshot: {
      src: '/projects/screens/freemopay-accueil.webp',
      kind: 'web',
      alt: 'Accueil du site FreemoPay avec l’interface de l’application mobile en aperçu.',
    },
    number: '07',
  },
  {
    id: 'toupesu',
    title: 'Toupesu',
    description:
      'Application de tontines permettant de créer des groupes, cotiser et suivre les transactions à distance. Le projet intègre aussi l’échange de devises. Conception, développement Flutter et déploiement.',
    details: {
      description:
        'Application de tontines permettant de créer des groupes, de cotiser et de suivre les transactions à distance. Le projet intègre aussi l’échange de devises.',
      contribution: 'Conception, développement Flutter et déploiement.',
    },
    technologies: ['Flutter'],
    topics: ['Tontines', 'Cotisations à distance', 'Change de devises'],
    category: 'mobile',
    additionalCategories: ['web'],
    image: '/projects/toupesu.svg',
    gallery: [
      {
        src: '/projects/screens/toupesu.webp',
        alt: 'Capture de l’application Toupesu publiée sur Google Play.',
        label: 'Capture Google Play',
      },
      {
        src: '/projects/screens/toupesu-web.png',
        alt: 'Interface Toupesu sur un ordinateur, présentée sur le site officiel.',
        label: 'Interface web',
      },
      {
        src: '/projects/screens/toupesu-mobile.png',
        alt: 'Interface Toupesu sur un téléphone, présentée sur le site officiel.',
        label: 'Interface mobile',
      },
    ],
    links: [
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.toupesu.toupesu',
      },
      { label: 'Voir le site', url: 'https://www.toupesu.com/' },
    ],
    screenshot: {
      src: '/projects/screens/toupesu-accueil.webp',
      kind: 'web',
      alt: 'Accueil de Toupesu avec les aperçus des interfaces web et mobile.',
    },
    number: '08',
  },
  {
    id: 'mokaa',
    title: 'Mokaa',
    description:
      'Application de cartes de paiement virtuelles pour les achats en ligne. Elle permet de créer, recharger via Mobile Money, bloquer et débloquer ses cartes, puis de suivre ses opérations. Développement de l’application Flutter.',
    details: {
      description:
        'Application de cartes de paiement virtuelles pour les achats en ligne. Elle permet de créer, recharger via Mobile Money, bloquer et débloquer ses cartes, puis de suivre ses opérations.',
      contribution: 'Développement de l’application Flutter.',
    },
    technologies: ['Flutter'],
    topics: ['Cartes virtuelles', 'Paiement en ligne', 'Mobile Money'],
    category: 'mobile',
    image: '/projects/mokaa.svg',
    gallery: [
      {
        src: '/projects/screens/mokaa-2.webp',
        alt: 'Deuxième capture officielle de Mokaa sur Google Play.',
        label: 'Capture Google Play 2',
      },
      {
        src: '/projects/screens/mokaa-3.webp',
        alt: 'Troisième capture officielle de Mokaa sur Google Play.',
        label: 'Capture Google Play 3',
      },
    ],
    links: [
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=cm.freemo.mokaa.mokaa',
      },
    ],
    screenshot: {
      src: '/projects/screens/mokaa.webp',
      kind: 'mobile',
      alt: 'Capture de l’application Mokaa publiée sur Google Play',
    },
    number: '09',
  },
  {
    id: 'badgee',
    title: 'Badgee',
    description:
      'Outil de coordination des agences et de leurs équipes terrain : planning des missions, consignes, formulaires et preuves d’intervention. Les agents indépendants peuvent aussi consulter les missions proposées et y candidater.',
    technologies: [],
    topics: ['Gestion d’agence', 'Équipes terrain', 'Suivi des missions'],
    category: 'mobile',
    additionalCategories: ['web'],
    links: [
      { label: 'Voir le site', url: 'https://badgee.co/' },
      {
        label: 'Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.dilios.badgee',
      },
    ],
    screenshot: {
      src: '/projects/screens/badgee.webp',
      kind: 'web',
      alt: 'Page officielle de Badgee avec la présentation de la gestion des équipes terrain.',
    },
    image: '/projects/badgee.svg',
    gallery: [
      {
        src: '/projects/screens/badgee-mobile.webp',
        alt: 'Capture de l’application Badgee publiée sur Google Play.',
        label: 'Capture Google Play',
      },
      {
        src: '/projects/screens/badgee-2.webp',
        alt: 'Deuxième capture officielle de Badgee sur Google Play.',
        label: 'Capture Google Play 2',
      },
      {
        src: '/projects/screens/badgee-3.webp',
        alt: 'Troisième capture officielle de Badgee sur Google Play.',
        label: 'Capture Google Play 3',
      },
    ],
    number: '10',
  },
  {
    id: 'get-typed-router',
    title: 'Get Typed Router',
    description:
      'Générateur de routes pour Flutter et GetX : des annotations sur les pages produisent un routeur et des arguments typés. Son outil en ligne de commande évite de maintenir manuellement les listes de routes.',
    technologies: ['Flutter', 'GetX'],
    topics: ['Navigation typée', 'Génération de code', 'Outils développeur'],
    category: 'package',
    image: '/projects/get-typed-router.svg',
    screenshot: {
      src: '/projects/screens/get-typed-router.webp',
      kind: 'web',
      alt: 'Page officielle du package Get Typed Router sur pub.dev',
    },
    links: [{ label: 'Voir sur pub.dev', url: 'https://pub.dev/packages/get_typed_router' }],
    number: '11',
  },
  {
    id: 'form-validator-x',
    title: 'Form Validator X',
    description:
      'Bibliothèque de validation de formulaires Flutter fondée sur des règles composables : champs requis, e-mails, dates, nombres et motifs. Messages personnalisables et règles extensibles, sans dépendance externe hors Flutter.',
    technologies: ['Flutter'],
    topics: ['Formulaires', 'Validation composable', 'Règles personnalisées'],
    category: 'package',
    image: '/projects/form-validator-x.svg',
    screenshot: {
      src: '/projects/screens/form-validator-x.webp',
      kind: 'web',
      alt: 'Page officielle du package Form Validator X sur pub.dev',
    },
    links: [{ label: 'Voir sur pub.dev', url: 'https://pub.dev/packages/form_validator_x' }],
    number: '12',
  },
  {
    id: 'cours-flutter',
    title: 'Cours Flutter · ITNovation',
    description:
      'Cours vidéo Flutter créés pour ITNovation, regroupés dans une playlist YouTube. Une ressource pédagogique consacrée au développement d’applications mobiles et à la prise en main de Flutter.',
    technologies: ['Flutter'],
    topics: ['Pédagogie', 'Développement mobile', 'ITNovation'],
    category: 'learning',
    links: [
      {
        label: 'Regarder les cours',
        url: 'https://www.youtube.com/playlist?list=PLdd3zDEEGtnX6GrUT9bKg0YfZw2hp00-z',
      },
    ],
    image: '/projects/cours-flutter.svg',
    number: '13',
  },
  {
    id: 'cours-figma',
    title: 'Cours Figma · ITNovation',
    description:
      'Cours vidéo Figma créés pour ITNovation et réunis dans une playlist YouTube. Une ressource pédagogique dédiée au design d’interfaces et à la prise en main de l’outil.',
    technologies: ['Figma'],
    topics: ['Pédagogie', 'Design d’interfaces', 'ITNovation'],
    category: 'learning',
    links: [
      {
        label: 'Regarder les cours',
        url: 'https://www.youtube.com/playlist?list=PLdd3zDEEGtnV0qOlqu__Qa3cqSUpIXZy4',
      },
    ],
    image: '/projects/cours-figma.svg',
    number: '14',
  },
  {
    id: 'dev-talk',
    title: 'The Dev Talk Show CMR',
    description:
      'Podcast de conversations sur les parcours et les métiers de la tech au Cameroun et en Afrique : ingénierie logicielle, entrepreneuriat, freelance et place des femmes dans la tech. Participation à l’animation, au montage et au design.',
    details: {
      description:
        'Podcast de conversations sur les parcours et les métiers de la tech au Cameroun et en Afrique. Les épisodes abordent l’ingénierie logicielle, l’entrepreneuriat, le travail indépendant et la place des femmes dans la tech.',
      contribution: 'Participation à l’animation, au montage et au design.',
    },
    technologies: [],
    topics: ['Tech en Afrique', 'Parcours professionnels', 'Entretiens'],
    category: 'media',
    image: '/projects/dev-talk.svg',
    screenshot: {
      src: '/projects/screens/dev-talk.webp',
      kind: 'web',
      alt: 'Chaîne YouTube The Dev Talk Show Camer et ses épisodes',
    },
    links: [{ label: 'Voir la chaîne YouTube', url: 'https://www.youtube.com/@TheDevTalkShowCMR' }],
    number: '15',
  },
  {
    id: 'metoua',
    title: 'Metoua',
    description:
      'Service de mobilité réunissant taxi à la demande et covoiturage. Lead développement mobile et backend : choix techniques et réalisation des fonctionnalités de l’application.',
    details: {
      description: 'Service de mobilité réunissant taxi à la demande et covoiturage.',
      contribution:
        'Pilotage du développement mobile et backend, des choix techniques à la réalisation des fonctionnalités de l’application.',
    },
    technologies: ['Flutter', 'Spring Boot'],
    topics: ['Mobilité', 'Taxi à la demande', 'Covoiturage'],
    category: 'mobile',
    image: '/projects/metoua.svg',
    number: '16',
  },
  {
    id: 'kusa',
    title: 'Kusa',
    description:
      'Migration d’une API de paiement de NestJS vers Spring Boot. Reprise du backend pour faciliter sa maintenance et accompagner son évolution, en conservant le paiement comme cœur métier.',
    details: {
      description:
        'API de paiement dont le backend a été repris pour faciliter sa maintenance et son évolution.',
      contribution: 'Migration du backend de NestJS vers Spring Boot.',
    },
    technologies: ['NestJS', 'Spring Boot'],
    topics: ['Paiements', 'Migration backend', 'API'],
    category: 'backend',
    image: '/projects/kusa.svg',
    number: '17',
  },
];
export const SKILLS = [
  {
    number: '01',
    title: 'Web & backend',
    description: 'Développer des interfaces web et les services qui les accompagnent.',
    items: ['Java', 'Spring Boot', 'Angular', 'API REST', 'PostgreSQL'],
  },
  {
    number: '02',
    title: 'Mobile & design',
    description: 'Concevoir des applications mobiles et des interfaces cohérentes.',
    items: ['Flutter', 'BLoC', 'Riverpod', 'Figma', 'Design systems'],
  },
  {
    number: '03',
    title: 'DevOps & déploiement',
    description: 'Automatiser les livraisons et suivre les applications en production.',
    items: ['Docker', 'Git', 'GitHub Actions', 'CI/CD', 'Sentry'],
  },
  {
    number: '04',
    title: 'Architecture & méthode',
    description: 'Structurer le code, documenter les choix et travailler en équipe.',
    items: ['Clean Architecture', 'Architecture hexagonale', 'Agile', 'Documentation technique'],
  },
  {
    number: '05',
    title: 'IA & développement assisté',
    description: 'Intégrer l’IA au développement et à la conception d’applications.',
    items: ['Codex', 'Claude Code', 'Cursor', 'LangChain'],
  },
];
export interface Experience {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  description: string;
  highlights: string[];
  technologies: string[];
}
export const EXPERIENCES: Experience[] = [
  {
    id: 'freemo',
    period: 'Septembre 2025 — présent',
    role: 'Associé · Développeur logiciel',
    organization: 'Freemo',
    location: 'Yaoundé · Efoulan, Cameroun',
    description: 'Conception et développement de produits mobiles et de services de paiement.',
    highlights: [
      'Conception et développement de FreemoPay, une application de tontine et d’épargne collaborative.',
      'Développement de Mokaa pour la gestion de cartes de crédit virtuelles.',
      'Migration de l’API de paiement Kusa de NestJS vers Spring Boot.',
    ],
    technologies: ['Flutter', 'Spring Boot', 'NestJS'],
  },
  {
    id: 'sdk-games-afrika',
    period: 'Février 2024 — mai 2025',
    role: 'Développeur logiciel',
    organization: 'SDK Games Afrika',
    location: 'Bangangté, Cameroun',
    description:
      'Développement d’applications de mobilité, de finance et de mise en relation, ainsi que d’extensions métier.',
    highlights: [
      'Lead développeur de Metoua : taxi à la demande, covoiturage, choix techniques et développement mobile et backend.',
      'Conception, développement et déploiement de Toupesu, une application de tontines et d’échange de devises.',
      'Conception et implémentation des interfaces Angular d’Afrolancer.',
      'Création de plugins et extensions pour Jira et Odoo.',
    ],
    technologies: ['Flutter', 'Spring Boot', 'Angular', 'Java', 'Python', 'OWL'],
  },
  {
    id: 'itnovation',
    period: 'Avril 2022 — janvier 2024',
    role: 'Consultant IT · Formateur',
    organization: 'ITNovation',
    location: 'Yaoundé · Nsimeyon, Cameroun',
    description:
      'Développement et maintenance d’applications clientes et internes, optimisation des services et accompagnement des équipes.',
    highlights: [
      'Lead développeur de LeCatho : choix techniques, architecture et fonctionnalités.',
      'Mise en place et optimisation de pipelines CI/CD pour réduire les coûts et accélérer les mises en production.',
      'Définition de politiques de sécurité et de stratégies de montée en charge.',
      'Optimisation des architectures et services backend pour améliorer les performances et la disponibilité.',
      'Pilotage de la migration de MongoDB vers PostgreSQL.',
      'Formation des équipes en développement mobile et design d’interfaces.',
      'Création de cours Flutter et Figma diffusés sur YouTube pour ITNovation.',
    ],
    technologies: ['CI/CD', 'MongoDB', 'PostgreSQL', 'Sécurité', 'Architecture'],
  },
];
export const EDUCATION = [
  {
    period: '2021 — 2023',
    degree: 'Ingénieur de télécommunications',
    specialization: 'Sécurité des réseaux et systèmes',
    school: 'École nationale des postes et télécommunications et des TIC',
    location: 'Yaoundé, Cameroun',
  },
  {
    period: '2018 — 2021',
    degree: 'Ingénieur des travaux de télécoms',
    specialization: 'Informatique et réseaux',
    school: 'École nationale des postes et télécommunications et des TIC',
    location: 'Yaoundé, Cameroun',
  },
];
