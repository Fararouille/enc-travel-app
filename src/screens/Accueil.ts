import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SITE_PATHS } from '../utils/platform';
import { iconEl } from '../ui/icons';
import type { IconName } from '../ui/icons';
import type { ScreenContext } from '../router';

interface Category {
  title: string;
  caption: string;
  icon: IconName;
  path: string;
}

/** Category tiles → live site paths, opened inside the Voyages tab. */
const CATEGORIES: readonly Category[] = [
  {
    title: 'Croisières sur le Nil',
    caption: 'Dahabiehs & bateaux de croisière',
    icon: 'ship',
    path: SITE_PATHS.cruises,
  },
  {
    title: 'Circuits & combinés',
    caption: 'Le Caire, Louxor, Abou Simbel',
    icon: 'route',
    path: SITE_PATHS.circuits,
  },
  {
    title: 'Séjours Mer Rouge',
    caption: 'Hurghada, Marsa Alam, El Gouna',
    icon: 'sun',
    path: SITE_PATHS.redSea,
  },
  {
    title: 'Plongée sous-marine',
    caption: 'Récifs & épaves de la Mer Rouge',
    icon: 'waves',
    path: SITE_PATHS.diving,
  },
  {
    title: 'Nos bateaux',
    caption: 'Notre flotte sur le Nil',
    icon: 'anchor',
    path: SITE_PATHS.boats,
  },
  {
    title: 'Voyages à la carte',
    caption: 'Un projet sur mesure ?',
    icon: 'sparkles',
    path: SITE_PATHS.quote,
  },
];

export function createAccueilScreen(ctx: ScreenContext): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';
  screen.append(createHero(ctx), createCategories(ctx));
  return screen;
}

function createHero(ctx: ScreenContext): HTMLElement {
  const hero = document.createElement('section');
  hero.className = 'hero';

  const wordmark = document.createElement('p');
  wordmark.className = 'hero__wordmark';
  wordmark.textContent = 'ENC Travel';

  const tagline = document.createElement('h2');
  tagline.className = 'hero__tagline';
  tagline.textContent = "L'Égypte, là où tout commence";

  const sub = document.createElement('p');
  sub.className = 'hero__sub';
  sub.textContent = 'Spécialiste des voyages en Égypte depuis 1985 — croisières sur le Nil, circuits et séjours en Mer Rouge.';

  const cta = document.createElement('button');
  cta.type = 'button';
  cta.className = 'btn btn--gold hero__cta';
  cta.textContent = 'Découvrir nos voyages';
  cta.addEventListener('click', () => {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    ctx.navigate('voyages');
  });

  hero.append(wordmark, tagline, sub, cta);
  return hero;
}

function createCategories(ctx: ScreenContext): HTMLElement {
  const section = document.createElement('section');
  section.className = 'categories';

  const heading = document.createElement('h3');
  heading.className = 'categories__heading';
  heading.textContent = 'Nos univers de voyage';

  const grid = document.createElement('div');
  grid.className = 'categories__grid';
  for (const cat of CATEGORIES) {
    grid.append(createCategoryTile(cat, ctx));
  }

  section.append(heading, grid);
  return section;
}

function createCategoryTile(cat: Category, ctx: ScreenContext): HTMLElement {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'category-tile';
  tile.setAttribute('aria-label', `${cat.title} — ${cat.caption}`);

  const iconChip = document.createElement('span');
  iconChip.className = 'category-tile__icon';
  iconChip.append(iconEl(cat.icon));

  const title = document.createElement('span');
  title.className = 'category-tile__title';
  title.textContent = cat.title;

  const caption = document.createElement('span');
  caption.className = 'category-tile__caption';
  caption.textContent = cat.caption;

  const chevron = iconEl('chevron-right', 'category-tile__chevron');

  tile.append(iconChip, title, caption, chevron);

  tile.addEventListener('click', () => {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    ctx.navigate('voyages', { params: { path: cat.path } });
  });

  return tile;
}