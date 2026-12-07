import { describe, it, expect } from 'vitest';
import { validateFormConfig, type UiIntegration } from '../../../../validate/src';

const ADAPTERS: UiIntegration[] = ['material', 'bootstrap', 'primeng', 'ionic'];
const child = { key: 'name', type: 'input', label: 'Name' };
const lockedWhen = { type: 'fieldValue', fieldPath: 'lock', operator: 'equals', value: true };

const containers: Record<string, (extra: Record<string, unknown>) => unknown> = {
  group: (extra) => ({ key: 'g', type: 'group', fields: [child], ...extra }),
  row: (extra) => ({ key: 'r', type: 'row', fields: [child], ...extra }),
  array: (extra) => ({ key: 'a', type: 'array', fields: [child], ...extra }),
  'simplified array': (extra) => ({ key: 'a', type: 'array', template: child, value: [], ...extra }),
  page: (extra) => ({ key: 'p', type: 'page', fields: [child], ...extra }),
};

function errorsFor(ui: UiIntegration, field: unknown): string {
  const result = validateFormConfig(ui, { fields: [field] });
  return (result.errors ?? []).map((e) => `${e.path}: ${e.message}`).join('\n');
}

describe('container disabled and readonly', () => {
  describe.each(ADAPTERS)('%s', (ui) => {
    it.each(Object.keys(containers))('accepts static and logic disabled/readonly on a %s', (name) => {
      const build = containers[name];
      for (const extra of [
        { disabled: true },
        { readonly: true },
        { logic: [{ type: 'disabled', condition: lockedWhen }] },
        { logic: [{ type: 'readonly', condition: true }] },
      ]) {
        expect(errorsFor(ui, build(extra)), JSON.stringify(extra)).toBe('');
      }
    });

    it.each(Object.keys(containers))('still rejects required logic on a %s', (name) => {
      expect(errorsFor(ui, containers[name]({ logic: [{ type: 'required', condition: true }] }))).not.toBe('');
    });
  });
});
