/**
 * `true` when a form node is disabled or readonly. Takes an unknown value because callers
 * look the node up by key and it may not exist yet.
 *
 * @internal
 */
export function isFieldTreeLocked(node: unknown): boolean {
  if (typeof node !== 'function') return false;
  const state = (node as () => { disabled?: () => boolean; readonly?: () => boolean } | undefined)();
  return !!state && (state.disabled?.() === true || state.readonly?.() === true);
}
