/** Envoie un formulaire à Formspree sans quitter la page. Renvoie `true` si le message est accepté. */
export async function postForm(action: string, data: FormData): Promise<boolean> {
  try {
    const response = await fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    return response.ok;
  } catch {
    return false;
  }
}

/** Adresse e-mail de l'atelier, reconstruite par BaseLayout dans les liens `data-ob-email`. */
export function workshopEmail(): string {
  const link = document.querySelector<HTMLAnchorElement>('a[data-ob-email]');
  return link ? link.href.replace(/^mailto:/, '').split('?')[0] : '';
}

declare global {
  interface Window {
    umami?: { track: (event: string) => void };
  }
}

export function trackEvent(name: string): void {
  window.umami?.track(name);
}
