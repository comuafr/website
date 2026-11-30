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
    umami?: { track: (event: string) => void };
  }
}

export function trackEvent(name: string): void {
  window.umami?.track(name);
}
