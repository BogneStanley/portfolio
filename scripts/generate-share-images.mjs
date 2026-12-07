import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { APPLICATIONS, PROFILE, PROJECTS, WINDOW_PATHS } from '../src/app/data/portfolio.ts';
import {
  projectShareArtwork,
  SHARE_IMAGE_HEIGHT,
  SHARE_IMAGE_WIDTH,
  shareImagePath,
} from '../src/app/seo/share-images.ts';

const outputDirectory = resolve('dist/portfolio/browser');
const background = '#171b16';

function escapeSvgText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function sectionArtwork(title) {
  return Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${SHARE_IMAGE_WIDTH}" height="${SHARE_IMAGE_HEIGHT}">
      <rect width="100%" height="100%" fill="${background}"/>
      <g fill="none" stroke="#c7e99a" opacity=".18">
        <circle cx="970" cy="315" r="286"/>
        <circle cx="970" cy="315" r="224"/>
        <circle cx="970" cy="315" r="162"/>
        <path d="M0 534h1200"/>
      </g>
      <g font-family="DejaVu Sans, Arial, sans-serif">
        <text x="80" y="205" fill="#c7e99a" font-size="22" letter-spacing="3">${escapeSvgText(PROFILE.name.toUpperCase())}</text>
        <text x="75" y="322" fill="#edf0e7" font-size="74" font-weight="700">${escapeSvgText(title)}</text>
      </g>
    </svg>`);
}

async function writeShareImage(pagePath, artwork) {
  const destination = resolve(outputDirectory, `.${shareImagePath(pagePath)}`);
  await mkdir(dirname(destination), { recursive: true });
  await artwork.jpeg({ quality: 85, chromaSubsampling: '4:4:4' }).toFile(destination);
}

const logo = await sharp(resolve(outputDirectory, 'branding/impulsion-light.svg'), { density: 144 })
  .resize({ width: 214 })
  .png()
  .toBuffer();

for (const { id, label } of APPLICATIONS) {
  const artwork = sharp(sectionArtwork(label)).composite([{ input: logo, left: 863, top: 176 }]);
  await writeShareImage(WINDOW_PATHS[id], artwork);
}

for (const project of PROJECTS) {
  const { src } = projectShareArtwork(project);
  const artwork = sharp(resolve(outputDirectory, `.${src}`), { density: 144 })
    .flatten({ background })
    .resize(SHARE_IMAGE_WIDTH, SHARE_IMAGE_HEIGHT, { fit: 'contain', background });
  await writeShareImage(`${WINDOW_PATHS.projects}/${project.id}`, artwork);
}
