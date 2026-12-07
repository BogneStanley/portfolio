import { DOCUMENT } from '@angular/common';
import { inject, Service } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import {
  APPLICATIONS,
  PROFILE,
  Project,
  PROJECTS,
  SOCIAL_PROFILES,
  WINDOW_PATHS,
  WindowId,
} from '../data/portfolio';
import {
  projectShareArtwork,
  SHARE_IMAGE_HEIGHT,
  SHARE_IMAGE_WIDTH,
  shareImagePath,
} from './share-images';

const siteName = `${PROFILE.name} · Ingénieur logiciel`;
const homeDescription =
  'Portfolio de Bogne Stanley, ingénieur logiciel à Yaoundé, Cameroun. Projets web, mobiles et backend avec Angular, Flutter, Java et Spring Boot.';

const sections: Record<WindowId, { title: string; description: string }> = {
  projects: {
    title: 'Projets web et mobiles',
    description:
      'Explorez les réalisations de Bogne Stanley, leurs captures, ses contributions et les technologies utilisées.',
  },
  about: {
    title: 'À propos de Bogne Stanley',
    description:
      'Profil de Bogne Stanley, ingénieur logiciel basé à Yaoundé. Découvrez son parcours, sa formation et son engagement dans le développement web et mobile.',
  },
  skills: {
    title: 'Compétences en développement logiciel',
    description:
      'Développement Java, Spring Boot, Angular et Flutter, architecture logicielle, API REST et déploiement.',
  },
  experiences: {
    title: 'Expériences professionnelles',
    description:
      'Missions, responsabilités et réalisations de Bogne Stanley en développement logiciel, du mobile aux services backend.',
  },
  contact: {
    title: 'Contact et CV',
    description:
      'Contactez Bogne Stanley, ingénieur logiciel à Yaoundé, ou consultez son CV et ses profils professionnels.',
  },
  chat: { title: 'Assistant', description: 'Explorez le portfolio avec son assistant local.' },
  settings: { title: 'Paramètres', description: 'Personnalisez l’affichage du portfolio.' },
};

@Service()
export class PortfolioSeo extends TitleStrategy {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const route = snapshot.root.firstChild;
    const path = route?.routeConfig?.path;
    const isProjectRoute = path === `${WINDOW_PATHS.projects}/:id`;
    const section = APPLICATIONS.find(({ id }) => WINDOW_PATHS[id] === path)?.id ?? null;
    const project = isProjectRoute
      ? (PROJECTS.find(({ id }) => id === route?.paramMap.get('id')) ?? null)
      : null;
    this.update(section, project, isProjectRoute);
  }

  private update(section: WindowId | null, project: Project | null, isProjectRoute: boolean): void {
    const origin =
      this.meta.getTag('name="portfolio-origin"')?.content || 'https://stanley-bogne.me';
    const home = `${origin}/`;
    const person = {
      '@type': 'Person',
      '@id': `${home}#stanley`,
      name: PROFILE.name,
      alternateName: 'Bogne Moafo Diderot Stanley',
      jobTitle: PROFILE.role,
      url: home,
      sameAs: Object.values(SOCIAL_PROFILES),
      homeLocation: { '@type': 'Place', name: PROFILE.location },
      knowsAbout: ['Java', 'Spring Boot', 'Angular', 'Flutter', 'Développement logiciel'],
    };
    const settings = section ? sections[section] : null;
    const title = project?.title ?? (isProjectRoute ? 'Projet introuvable' : settings?.title);
    const description =
      project?.details?.description ??
      project?.description ??
      (isProjectRoute
        ? 'Ce projet est introuvable dans le portfolio de Bogne Stanley.'
        : (settings?.description ?? homeDescription));
    const pageTitle = title ? `${title} | ${PROFILE.name}` : `${siteName} à Yaoundé`;
    const indexable =
      section !== 'chat' && section !== 'settings' && (!isProjectRoute || !!project);
    const projectsUrl = `${home}${WINDOW_PATHS.projects}`;
    const pagePath = project
      ? `${WINDOW_PATHS.projects}/${project.id}`
      : section
        ? WINDOW_PATHS[section]
        : '';
    const url = `${home}${pagePath}`;
    const image = new URL(shareImagePath(pagePath), origin).href;
    const projectImage = project && projectShareArtwork(project);
    const imageAlt =
      projectImage?.alt ?? (settings ? `${settings.title} · ${PROFILE.name}` : siteName);
    const shareDescription = project?.description ?? description;

    this.document.title = pageTitle;
    this.document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({
      name: 'robots',
      content: indexable ? 'index, follow, max-image-preview:large' : 'noindex, follow',
    });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: shareDescription });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({
      property: 'og:image:type',
      content: pagePath ? 'image/jpeg' : 'image/png',
    });
    this.meta.updateTag({ property: 'og:image:width', content: String(SHARE_IMAGE_WIDTH) });
    this.meta.updateTag({ property: 'og:image:height', content: String(SHARE_IMAGE_HEIGHT) });
    this.meta.updateTag({ property: 'og:image:alt', content: imageAlt });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: shareDescription });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.meta.updateTag({ name: 'twitter:image:alt', content: imageAlt });

    const structured = this.document.querySelector('#portfolio-structured-data');
    if (!structured) return;
    if (!indexable) {
      structured.textContent = '';
      return;
    }
    const page = { url, name: pageTitle, description, inLanguage: 'fr' };
    const entity = project
      ? {
          '@type': 'CreativeWork',
          name: project.title,
          description,
          image,
          keywords: project.topics,
          ...((project.links?.length ?? 0) > 0
            ? { sameAs: project.links?.map((link) => link.url) }
            : {}),
        }
      : section === 'projects'
        ? {
            '@type': 'ItemList',
            itemListElement: PROJECTS.map(({ id, title: name }, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name,
              url: `${projectsUrl}/${id}`,
            })),
          }
        : person;
    const pageType =
      section === 'projects'
        ? 'CollectionPage'
        : (!section && !project) || section === 'about'
          ? 'ProfilePage'
          : 'WebPage';
    const graph: object[] = [{ '@type': pageType, ...page, mainEntity: entity }];
    if (project) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: home },
          { '@type': 'ListItem', position: 2, name: 'Projets', item: projectsUrl },
          { '@type': 'ListItem', position: 3, name: project.title, item: url },
        ],
      });
    }
    structured.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replaceAll('<', '\\u003c');
  }
}
