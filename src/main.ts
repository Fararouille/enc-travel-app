import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { router } from './router';
import { registerServiceWorkerFeedback } from './utils/platform';
import { createAccueilScreen } from './screens/Accueil';
import { createVoyagesScreen } from './screens/Voyages';
import { createFavorisScreen } from './screens/Favoris';
import { createContactScreen } from './screens/Contact';

async function bootstrap(): Promise<void> {
  const root = document.querySelector<HTMLDivElement>('#app');
  if (!root) throw new Error('#app root missing');

  router.mount(root, {
    accueil: createAccueilScreen,
    voyages: createVoyagesScreen,
    favoris: createFavorisScreen,
    contact: createContactScreen,
  });

  if (Capacitor.isNativePlatform()) {
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    await SplashScreen.hide().catch(() => {});
    CapApp.addListener('backButton', () => router.back()).catch(() => {});
  }

  registerServiceWorkerFeedback();
}

bootstrap().catch((err: unknown) => {
  console.error('Bootstrap failed', err);
  const root = document.querySelector('#app');
  if (root) {
    root.innerHTML = `<div style="padding:24px;font-family:system-ui">Erreur de démarrage: ${String(err)}</div>`;
  }
});