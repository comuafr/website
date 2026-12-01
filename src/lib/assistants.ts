// Assistants IA dont on compte les arrivées (événement d'audience « visite-assistant »).
// Seul le nom court de l'assistant quitte le navigateur : ni l'adresse d'origine, ni ses paramètres.
const assistants = new Map([
  ['chatgpt.com', 'chatgpt'],
  ['chat.openai.com', 'chatgpt'],
  ['claude.ai', 'claude'],
  ['gemini.google.com', 'gemini'],
  ['copilot.microsoft.com', 'copilot'],
  ['perplexity.ai', 'perplexity'],
  ['chat.mistral.ai', 'mistral'],
]);

const normalize = (host: string) => host.toLowerCase().replace(/^www\./, '');

/**
 * Nom de l'assistant d'où vient la visite, d'après l'adresse d'origine (`document.referrer`)
 * ou le marqueur `utm_source` que certains assistants ajoutent aux liens ; sinon `undefined`.
 */
export function assistantSource(referrer: string, search: string): string | undefined {
  let origin = '';
  try {
    origin = referrer ? new URL(referrer).hostname : '';
  } catch {
    // Adresse d'origine illisible : on s'en tient au marqueur.
  }
  const marker = new URLSearchParams(search).get('utm_source') ?? '';
  return assistants.get(normalize(origin)) ?? assistants.get(normalize(marker));
}
