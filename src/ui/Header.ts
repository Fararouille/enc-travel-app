import { tabMeta } from './meta';
import type { TabId } from '../router';

/** Slim native-style header: per-tab title + subtitle, safe-area top padding. */
export function createHeader(tab: TabId): HTMLElement {
  const meta = tabMeta(tab);

  const header = document.createElement('header');
  header.className = 'app-header';

  const title = document.createElement('h1');
  title.className = 'app-header__title';
  title.textContent = meta.title;

  const subtitle = document.createElement('p');
  subtitle.className = 'app-header__subtitle';
  subtitle.textContent = meta.subtitle;

  header.append(title, subtitle);
  return header;
}