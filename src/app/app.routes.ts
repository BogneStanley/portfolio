import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { APPLICATIONS, PROFILE, PROJECTS, WINDOW_PATHS } from './data/portfolio';

function findProject(route: ActivatedRouteSnapshot) {
  const id = route.paramMap.get('id');
  return PROJECTS.find((project) => project.id === id) ?? null;
}

export const routes: Routes = [
  {
    path: `${WINDOW_PATHS.projects}/:id`,
    loadComponent: () => import('./components/project-detail/project-detail').then((m) => m.ProjectDetail),
    resolve: { project: findProject },
    title: (route) => `${findProject(route)?.title ?? 'Projet introuvable'} | ${PROFILE.name}`,
  },
  ...APPLICATIONS.map(({ id, label }) => ({
    path: WINDOW_PATHS[id],
    title: `${label} | ${PROFILE.name}`,
    data: { windowId: id },
    children: [],
  })),
  { path: '', pathMatch: 'full', title: `${PROFILE.name}, Portfolio`, children: [] },
  { path: '**', redirectTo: '' },
];
