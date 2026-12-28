const openStack: symbol[] = [];
let savedBodyOverflow = '';

/**
 * Registra um modal aberto na pilha LIFO e trava o scroll do `body`
 * apenas enquanto houver ao menos um modal aberto.
 */
export function pushOpenModal(id: symbol): void {
  if (openStack.length === 0 && typeof document !== 'undefined') {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  openStack.push(id);
}

export function popOpenModal(id: symbol): void {
  const idx = openStack.lastIndexOf(id);
  if (idx !== -1) openStack.splice(idx, 1);
  if (openStack.length === 0 && typeof document !== 'undefined') {
    document.body.style.overflow = savedBodyOverflow;
  }
}

export function isTopModal(id: symbol): boolean {
  return openStack.length > 0 && openStack[openStack.length - 1] === id;
}
