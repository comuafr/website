/** Envoie un formulaire à Formspree sans quitter la page. Renvoie `true` si le message est accepté. */
export async function postForm(action: string, data: FormData): Promise<boolean> {
  try {
    const response = await fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    return response.ok;
  } catch {
    return false;
  }
}

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => void };
  }
}

/** Événement de mesure d'audience ; `data` ne porte jamais d'adresse ni de donnée de client. */
export function trackEvent(name: string, data?: Record<string, string>): void {
  window.umami?.track(name, data);
}
