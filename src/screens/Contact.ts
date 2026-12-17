import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, SITE_PATHS } from '../utils/platform';
import { openExternal, openTel } from '../utils/external';
import { iconEl } from '../ui/icons';
import type { IconName } from '../ui/icons';
import type { ScreenContext } from '../router';

interface Social {
  name: string;
  url: string;
  icon: IconName;
}

const SOCIALS: readonly Social[] = [
  { name: 'Facebook', url: 'https://www.facebook.com/agentENCvoyages', icon: 'facebook' },
  { name: 'YouTube', url: 'https://www.youtube.com/@egyptnilecruises4223', icon: 'youtube' },
  { name: 'Instagram', url: 'https://www.instagram.com/egypt_nile_cruises/', icon: 'instagram' },
];

export function createContactScreen(ctx: ScreenContext): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'screen';
  const contact = document.createElement('div');
  contact.className = 'contact';

  contact.append(
    createBlurb(),
    createPhoneCard(),
    createActionsCard(ctx),
    createRatingCard(),
    createSocialsCard(),
  );

  screen.append(contact);
  return screen;
}

function createBlurb(): HTMLElement {
  const card = document.createElement('section');
  card.className = 'contact-card';

  const title = document.createElement('h3');
  title.className = 'contact-card__title';
  title.textContent = 'Notre agence';

  const text = document.createElement('p');
  text.className = 'contact-card__text';
  text.textContent =
    "Fondée au Caire en 1985, ENC Travel accompagne les voyageurs depuis plus de 30 ans. Notre équipe francophone conçoit des voyages sur mesure en Égypte : croisières sur le Nil, circuits culturels et séjours en Mer Rouge.";

  card.append(title, text);
  return card;
}

function createPhoneCard(): HTMLElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'contact-phone';
  btn.setAttribute('aria-label', `Appeler le ${CONTACT_PHONE_DISPLAY}`);

  const icon = document.createElement('span');
  icon.className = 'contact-phone__icon';
  icon.append(iconEl('phone'));

  const info = document.createElement('span');
  const number = document.createElement('span');
  number.className = 'contact-phone__number';
  number.textContent = CONTACT_PHONE_DISPLAY;
  const hint = document.createElement('span');
  hint.className = 'contact-phone__hint';
  hint.textContent = 'Appuyez pour appeler';
  info.append(number, hint);

  btn.append(icon, info);
  btn.addEventListener('click', () => {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    openTel(CONTACT_PHONE_TEL);
  });

  return btn;
}

function createActionsCard(ctx: ScreenContext): HTMLElement {
  const card = document.createElement('section');
  card.className = 'contact-card';

  const title = document.createElement('h3');
  title.className = 'contact-card__title';
  title.textContent = 'Écrivez-nous';

  const actions = document.createElement('div');
  actions.className = 'contact-actions';

  actions.append(
    createAction('mail', 'Formulaire de contact', () =>
      ctx.navigate('voyages', { params: { path: '/contact' } }),
    ),
    createAction('sparkles', 'Demander un devis personnalisé', () =>
      ctx.navigate('voyages', { params: { path: SITE_PATHS.quote } }),
    ),
  );

  card.append(title, actions);
  return card;
}

function createAction(icon: IconName, label: string, onClick: () => void): HTMLElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'contact-action';

  const iconWrap = document.createElement('span');
  iconWrap.className = 'contact-action__icon';
  iconWrap.append(iconEl(icon));

  const labelEl = document.createElement('span');
  labelEl.className = 'contact-action__label';
  labelEl.textContent = label;

  const chevron = iconEl('chevron-right', 'contact-action__chevron');

  btn.append(iconWrap, labelEl, chevron);
  btn.addEventListener('click', () => {
    void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    onClick();
  });

  return btn;
}

function createRatingCard(): HTMLElement {
  const card = document.createElement('section');
  card.className = 'contact-card';

  const title = document.createElement('h3');
  title.className = 'contact-card__title';
  title.textContent = 'Ils nous font confiance';

  const rating = document.createElement('div');
  rating.className = 'contact-rating';

  const stars = document.createElement('span');
  stars.className = 'contact-rating__stars';
  stars.setAttribute('aria-label', 'Note de 4,5 sur 5');
  for (let i = 0; i < 5; i += 1) {
    stars.append(iconEl('star'));
  }

  const text = document.createElement('span');
  text.className = 'contact-rating__text';
  text.textContent = '4,5/5 sur Google — plus de 30 ans d’expertise';

  rating.append(stars, text);
  card.append(title, rating);
  return card;
}

function createSocialsCard(): HTMLElement {
  const card = document.createElement('section');
  card.className = 'contact-card';

  const title = document.createElement('h3');
  title.className = 'contact-card__title';
  title.textContent = 'Suivez-nous';

  const socials = document.createElement('div');
  socials.className = 'contact-socials';

  for (const social of SOCIALS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'contact-social';
    btn.setAttribute('aria-label', `Ouvrir ${social.name}`);
    btn.append(iconEl(social.icon));
    btn.addEventListener('click', () => {
      void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
      void openExternal(social.url);
    });
    socials.append(btn);
  }

  card.append(title, socials);
  return card;
}