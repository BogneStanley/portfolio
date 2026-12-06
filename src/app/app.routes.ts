import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { PAGE_METADATA, getProject, projectMetadata } from './data/portfolio';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    data: { metadata: PAGE_METADATA.home },
    loadComponent: () => import('./pages/home').then((page) => page.HomePage),
  },
  {
    path: 'projets',
    data: { metadata: PAGE_METADATA.projects },
    loadComponent: () => import('./pages/projects').then((page) => page.ProjectsPage),
  },
  {
    path: 'projets/:slug',
    canMatch: [(_route, segments) => !!getProject(segments[1]?.path)],
    resolve: {
      metadata: (route: ActivatedRouteSnapshot) =>
        projectMetadata(getProject(route.paramMap.get('slug'))),
    },
    loadComponent: () => import('./pages/project-detail').then((page) => page.ProjectDetailPage),
  },
  {
    path: 'profil',
    data: { metadata: PAGE_METADATA.profile },
    loadComponent: () => import('./pages/profile').then((page) => page.ProfilePage),
  },
  {
    path: 'contact',
    data: { metadata: PAGE_METADATA.contact },
    loadComponent: () => import('./pages/contact').then((page) => page.ContactPage),
  },
  {
    path: '404',
    data: { metadata: PAGE_METADATA.notFound },
    loadComponent: () => import('./pages/not-found').then((page) => page.NotFoundPage),
  },
  {
    path: '**',
    data: { metadata: PAGE_METADATA.notFound },
    loadComponent: () => import('./pages/not-found').then((page) => page.NotFoundPage),
  },
];
