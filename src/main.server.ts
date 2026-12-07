import { mergeApplicationConfig } from '@angular/core';
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { PrerenderFallback, provideServerRendering, RenderMode, withRoutes } from '@angular/ssr';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { PROJECTS, WINDOW_PATHS } from './app/data/portfolio';

const serverConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(
      withRoutes([
        {
          path: `${WINDOW_PATHS.projects}/:id`,
          renderMode: RenderMode.Prerender,
          fallback: PrerenderFallback.None,
          getPrerenderParams: async () => PROJECTS.map(({ id }) => ({ id })),
        },
        { path: '**', renderMode: RenderMode.Prerender },
      ]),
    ),
  ],
});

export default (context: BootstrapContext) => bootstrapApplication(App, serverConfig, context);
