import { createNgForgeFieldFixture, provideTestValidationMessages } from '@ng-forge/dynamic-forms/integration';
import { describe, expect, it } from 'vitest';
import PrimeMultiCheckboxFieldComponent from './prime-multi-checkbox.component';

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];

async function render(label?: string, opts = options): Promise<HTMLElement> {
  const { fixture } = createNgForgeFieldFixture<unknown, unknown>(PrimeMultiCheckboxFieldComponent, {
    key: 'choices',
    value: [],
    inputs: { options: opts, label },
    providers: [provideTestValidationMessages({})],
  });
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('PrimeMultiCheckboxFieldComponent accessible name', () => {
  it('names the checkbox group with its visible label', async () => {
    const host = await render('Pick some');
    const group = host.querySelector('[role="group"]') as HTMLElement;
    const labelId = group.getAttribute('aria-labelledby');

    expect(labelId).toBeTruthy();
    expect(host.querySelector(`#${labelId}`)?.textContent?.trim()).toBe('Pick some');
  });

  it('sets no aria-labelledby without a label', async () => {
    const host = await render();
    const group = host.querySelector('[role="group"]');

    expect(group).not.toBeNull();
    expect(group?.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('keeps the group label id distinct from an option whose value is "label"', async () => {
    const host = await render('Pick some', [{ value: 'label', label: 'Label option' }]);
    const labelId = host.querySelector('[role="group"]')?.getAttribute('aria-labelledby');
    const input = host.querySelector('input[type="checkbox"]') as HTMLInputElement;
    const optionLabel = host.querySelector('label[for]') as HTMLLabelElement;

    expect(host.querySelectorAll(`[id="${labelId}"]`)).toHaveLength(1);
    expect(labelId).not.toBe(input.id);
    expect(host.querySelector(`[id="${optionLabel.htmlFor}"]`)).toBe(input);
  });
});
