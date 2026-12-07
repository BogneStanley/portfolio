import type { Project } from '../data/portfolio';

export const SHARE_IMAGE_WIDTH = 1200;
export const SHARE_IMAGE_HEIGHT = 630;

export function shareImagePath(pagePath: string): string {
  return pagePath ? `/partage/${pagePath}.jpg` : '/social-preview.png';
}

export function projectShareArtwork(project: Project): { src: string; alt: string } {
  return (
    project.screenshot ??
    project.gallery?.[0] ?? { src: project.image, alt: `Illustration du projet ${project.title}` }
  );
}
