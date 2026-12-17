import type { TabId } from '../router';
import type { IconName } from './icons';

export interface TabMeta {
  id: TabId;
  label: string;
  title: string;
  subtitle: string;
  icon: IconName;
}

/** Per-tab chrome metadata: tab-bar label + header title/subtitle. */
export const TAB_META: readonly TabMeta[] = [
  {
    id: 'accueil',
    label: 'Accueil',
    title: 'ENC Travel',
    subtitle: 'Voyages en Égypte',
    icon: 'home',
  },
  {
    id: 'voyages',
    label: 'Voyages',
    title: 'Voyages',
    subtitle: 'Le site enc-travel.fr',
    icon: 'compass',
  },
  {
    id: 'favoris',
    label: 'Favoris',
    title: 'Favoris',
    subtitle: 'Vos voyages sauvegardés',
    icon: 'heart',
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'Contact',
    subtitle: 'Parlez-nous de votre projet',
    icon: 'phone',
  },
];

export function tabMeta(tab: TabId): TabMeta {
  return TAB_META.find((m) => m.id === tab) ?? TAB_META[0];
}