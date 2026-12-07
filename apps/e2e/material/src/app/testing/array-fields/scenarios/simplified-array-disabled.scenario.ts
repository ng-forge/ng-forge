import { FormConfig } from '@ng-forge/dynamic-forms';
import { TestScenario } from '../../shared/types';

/**
 * Tests disabled logic on a simplified array.
 * A checkbox locks the array: its item fields and add/remove buttons are disabled.
 */
const config = {
  fields: [
    {
      key: 'lock',
      type: 'checkbox',
      label: 'Lock',
      value: false,
    },
    {
      key: 'extras',
      type: 'array',
      template: { key: 'value', type: 'input', label: 'Extra' },
      value: ['bonus'],
      logic: [
        {
          type: 'disabled',
          condition: {
            type: 'javascript',
            expression: 'formValue.lock',
          },
        },
      ],
    },
  ],
} as const satisfies FormConfig;

export const simplifiedArrayDisabledScenario: TestScenario = {
  testId: 'simplified-array-disabled',
  title: 'Simplified Array - Disabled',
  description: 'Simplified array whose items and add/remove buttons follow its disabled logic',
  config,
};
