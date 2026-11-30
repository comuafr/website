// Panier du bon de commande. Rien n'est envoyé à un serveur : le navigateur ne
// garde que la référence, la quantité et les options choisies. Les noms et les
// prix affichés viennent toujours du catalogue de la page (donc du dernier build),
// jamais du stockage : un prix modifié dans l'admin ne peut pas rester « collé ».

export type OptionValues = Record<string, string | boolean>;

export interface BasketLine {
  id: string;
  qty: number;
  options: OptionValues;
}

const KEY = 'comua.commande.v1';
const EVENT = 'basket:change';
const MAX_QTY = 99;
const MAX_TEXT = 80;

function sameLine(a: BasketLine, b: Pick<BasketLine, 'id' | 'options'>): boolean {
  return a.id === b.id && JSON.stringify(a.options) === JSON.stringify(b.options);
}

function clampQty(qty: number): number {
  return Math.min(MAX_QTY, Math.max(1, Math.round(qty) || 1));
}

/** Options relues du stockage : une case cochée ou un texte court, rien d'autre. */
function cleanOptions(raw: unknown): OptionValues {
  const options: OptionValues = {};
  if (!raw || typeof raw !== 'object') return options;
  for (const [id, value] of Object.entries(raw)) {
    if (value === true) options[id] = true;
    else if (typeof value === 'string' && value.trim()) options[id] = value.trim().slice(0, MAX_TEXT);
  }
  return options;
}

export function readBasket(): BasketLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(line => line && typeof line.id === 'string')
      .map(line => ({ id: line.id, qty: clampQty(Number(line.qty)), options: cleanOptions(line.options) }));
  } catch {
    return [];
  }
}

export function writeBasket(lines: BasketLine[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Stockage indisponible (navigation privée stricte) : le panier ne survivra pas au rechargement.
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function addToBasket(id: string, qty: number, options: OptionValues): void {
  const lines = readBasket();
  const existing = lines.find(line => sameLine(line, { id, options }));
  if (existing) existing.qty = clampQty(existing.qty + qty);
  else lines.push({ id, qty: clampQty(qty), options });
  writeBasket(lines);
}

export function setQty(index: number, qty: number): void {
  const lines = readBasket();
  if (!lines[index]) return;
  lines[index].qty = clampQty(qty);
  writeBasket(lines);
}

export function removeLine(index: number): void {
  writeBasket(readBasket().filter((_, i) => i !== index));
}

export function clearBasket(): void {
  writeBasket([]);
}

export function basketCount(): number {
  return readBasket().reduce((total, line) => total + line.qty, 0);
}

/** Appelle `listener` maintenant, puis à chaque changement (y compris depuis un autre onglet). */
export function onBasketChange(listener: () => void): void {
  listener();
  window.addEventListener(EVENT, listener);
  window.addEventListener('storage', event => {
    if (event.key === KEY) listener();
  });
}

/** Lit les champs `opt:<id>` d'un formulaire produit. Les options non choisies sont omises. */
export function readOptions(form: HTMLFormElement): OptionValues {
  const options: OptionValues = {};
  for (const field of form.querySelectorAll<HTMLInputElement>('[name^="opt:"]')) {
    const id = field.name.slice(4);
    if (field.type === 'checkbox') {
      if (field.checked) options[id] = true;
    } else if (field.type === 'radio') {
      if (field.checked) options[id] = field.value;
    } else if (field.value.trim()) {
      options[id] = field.value.trim();
    }
  }
  return options;
}
