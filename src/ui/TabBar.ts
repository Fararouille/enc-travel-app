import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { TAB_META } from './meta';
import { iconEl } from './icons';
import type { TabId } from '../router';

/** Native-style bottom tab bar. 56px targets + safe-area padding. */
export function createTabBar(active: TabId, onSelect: (tab: TabId) => void): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'tab-bar';
  nav.setAttribute('aria-label', 'Navigation principale');

  for (const meta of TAB_META) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-bar__item';
    btn.dataset.tab = meta.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(meta.id === active));
    btn.setAttribute('aria-label', meta.label);

    const icon = iconEl(meta.icon, 'tab-bar__icon');
    const label = document.createElement('span');
    label.className = 'tab-bar__label';
    label.textContent = meta.label;

    btn.append(icon, label);

    if (meta.id === active) btn.classList.add('is-active');

    btn.addEventListener('click', () => {
      if (meta.id === active) return;
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      onSelect(meta.id);
    });

    nav.append(btn);
  }

  return nav;
}