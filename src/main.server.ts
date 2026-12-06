import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, RenderMode, PrerenderFallback, withRoutes } from '@angular/ssr';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { PAGE_METADATA, PROJECTS } from './app/data/portfolio';

const serverConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(
      withRoutes([
        { path: PAGE_METADATA.home.path.slice(1), renderMode: RenderMode.Prerender },
        { path: PAGE_METADATA.projects.path.slice(1), renderMode: RenderMode.Prerender },
        {
          path: 'projets/:slug',
          renderMode: RenderMode.Prerender,
          fallback: PrerenderFallback.None,
          async getPrerenderParams() {
            return PROJECTS.map((project) => ({ slug: project.id }));
          },
        },
        { path: PAGE_METADATA.profile.path.slice(1), renderMode: RenderMode.Prerender },
        { path: PAGE_METADATA.contact.path.slice(1), renderMode: RenderMode.Prerender },
        { path: '404', renderMode: RenderMode.Prerender },
        {
          path: '**',
          renderMode: RenderMode.Prerender,
          fallback: PrerenderFallback.None,
          async getPrerenderParams() {
            return [];
          },
        },
      ]),
    ),
  ],
});

export default (context: BootstrapContext) => bootstrapApplication(App, serverConfig, context);
