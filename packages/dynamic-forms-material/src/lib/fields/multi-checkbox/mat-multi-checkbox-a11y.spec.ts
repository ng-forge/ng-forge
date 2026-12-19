import { provideAnimations } from '@angular/platform-browser/animations';
import { createNgForgeFieldFixture, provideTestValidationMessages } from '@ng-forge/dynamic-forms/integration';
import { describe, expect, it } from 'vitest';
import MatMultiCheckboxFieldComponent from './mat-multi-checkbox.component';

const options = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
];

async function render(label?: string): Promise<HTMLElement> {
  const { fixture } = createNgForgeFieldFixture<unknown, unknown>(MatMultiCheckboxFieldComponent, {
    key: 'choices',
    value: [],
    inputs: { options, label },
    providers: [provideAnimations(), provideTestValidationMessages({})],
  });
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('MatMultiCheckboxFieldComponent accessible name', () => {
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
});
