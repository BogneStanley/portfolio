import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { APPLICATIONS, PROJECTS, WINDOW_PATHS } from './data/portfolio';

function findProject(route: ActivatedRouteSnapshot) {
  const id = route.paramMap.get('id');
  return PROJECTS.find((project) => project.id === id) ?? null;
}

export const routes: Routes = [
  {
    path: `${WINDOW_PATHS.projects}/:id`,
    loadComponent: () =>
      import('./components/project-detail/project-detail').then((m) => m.ProjectDetail),
    resolve: { project: findProject },
  },
  ...APPLICATIONS.map(({ id }) => ({
    path: WINDOW_PATHS[id],
    data: { windowId: id },
    children: [],
  })),
  { path: '', pathMatch: 'full', children: [] },
  { path: '**', redirectTo: '' },
];
