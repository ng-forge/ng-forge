import { computed, Injector, runInInjectionContext, signal, Signal, WritableSignal } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import {
  addArrayItemButtonMapper,
  removeArrayItemButtonMapper,
  prependArrayItemButtonMapper,
  popArrayItemButtonMapper,
  shiftArrayItemButtonMapper,
  BaseArrayAddButtonField,
  BaseArrayRemoveButtonField,
} from './array-button.mapper';
import { injectNonFieldLogicResolver } from './non-field-logic.utils';
import { DynamicFormLogger } from '@ng-forge/dynamic-forms';
import {
  ARRAY_CONTEXT,
  DEFAULT_PROPS,
  FIELD_SIGNAL_CONTEXT,
  EXTERNAL_DATA,
  FieldContextRegistryService,
  FunctionRegistryService,
  RootFormRegistryService,
  NonFieldLogicConfig,
} from '@ng-forge/dynamic-forms/internal';
import { vi } from 'vitest';

describe('Array Button Mappers with Logic', () => {
  // Mock form: a callable that returns FieldState-like object (matches the
  // shape consumed by resolveNonFieldHidden / resolveNonFieldDisabled).
  function createMockForm(formValue: Record<string, unknown> = {}): FieldTree<Record<string, unknown>> {
    return vi.fn(() => ({
      value: vi.fn().mockReturnValue(formValue),
      valid: vi.fn().mockReturnValue(true),
      submitting: vi.fn().mockReturnValue(false),
    })) as unknown as FieldTree<Record<string, unknown>>;
  }

  let rootFormSignal: WritableSignal<FieldTree<Record<string, unknown>> | undefined>;
  let formValueSignal: WritableSignal<Record<string, unknown>>;
  let externalDataSignal: WritableSignal<Record<string, Signal<unknown>> | undefined>;

  function setRegistry(formValue: Record<string, unknown> = {}): void {
    formValueSignal.set(formValue);
    rootFormSignal.set(createMockForm(formValue));
  }

  beforeEach(() => {
    rootFormSignal = signal<FieldTree<Record<string, unknown>> | undefined>(undefined);
    formValueSignal = signal<Record<string, unknown>>({});
    externalDataSignal = signal<Record<string, Signal<unknown>> | undefined>(undefined);
  });

  function createTestInjector(arrayContext?: { arrayKey: string; index: number }): Injector {
    // ARRAY_CONTEXT.index is a Signal<number>, formValue and field are also required.
    const ctxValue = arrayContext
      ? {
          arrayKey: arrayContext.arrayKey,
          index: signal(arrayContext.index),
          formValue: {},
          field: { key: arrayContext.arrayKey, type: 'array' },
        }
      : undefined;
    return Injector.create({
      providers: [
        {
          provide: RootFormRegistryService,
          useValue: { formValue: formValueSignal, rootForm: rootFormSignal },
        },
        { provide: DEFAULT_PROPS, useValue: signal(undefined) },
        { provide: ARRAY_CONTEXT, useValue: ctxValue },
        { provide: EXTERNAL_DATA, useValue: externalDataSignal },
        { provide: FunctionRegistryService, useClass: FunctionRegistryService, deps: [] },
        { provide: FieldContextRegistryService, useClass: FieldContextRegistryService, deps: [] },
        {
          provide: DynamicFormLogger,
          useValue: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() },
        },
      ],
    });
  }

  describe('addArrayItemButtonMapper', () => {
    function runMapper(fieldDef: BaseArrayAddButtonField, injector: Injector): Record<string, unknown> {
      const inputsSignal = runInInjectionContext(injector, () => addArrayItemButtonMapper(fieldDef));
      return inputsSignal();
    }

    describe('hidden logic', () => {
      it('should return hidden=true when explicit hidden is true', () => {
        setRegistry();
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          hidden: true,
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['hidden']).toBe(true);
      });

      it('evaluates externalData and custom-function conditions in scope', () => {
        setRegistry();
        externalDataSignal.set({ mode: signal('active') });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });
        injector.get(FunctionRegistryService).registerCustomFunction('probe', (c) => c.externalData?.['mode'] === 'active');

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic: [
            { type: 'hidden', condition: { type: 'custom', functionName: 'probe' } },
            { type: 'disabled', condition: { type: 'javascript', expression: "externalData.mode === 'active'" } },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['hidden']).toBe(true);
        expect(inputs['disabled']).toBe(true);
      });

      it('should return hidden=true when hidden logic condition is true', () => {
        setRegistry({ isReadOnly: true });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic: [
            {
              type: 'hidden',
              condition: {
                type: 'fieldValue',
                fieldPath: 'isReadOnly',
                operator: 'equals',
                value: true,
              },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['hidden']).toBe(true);
      });

      it('should return hidden=false when hidden logic condition is false', () => {
        setRegistry({ isReadOnly: false });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic: [
            {
              type: 'hidden',
              condition: {
                type: 'fieldValue',
                fieldPath: 'isReadOnly',
                operator: 'equals',
                value: true,
              },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['hidden']).toBe(false);
      });

      it('should evaluate expression-based hidden logic', () => {
        setRegistry({ maxItemsReached: true });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic: [
            {
              type: 'hidden',
              condition: { type: 'javascript', expression: 'formValue.maxItemsReached' },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['hidden']).toBe(true);
      });
    });

    describe('disabled logic', () => {
      it('should return disabled=true when explicit disabled is true', () => {
        setRegistry();
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          disabled: true,
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['disabled']).toBe(true);
      });

      it('should return disabled=true when disabled logic condition is true', () => {
        setRegistry({ isLocked: true });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic: [
            {
              type: 'disabled',
              condition: {
                type: 'fieldValue',
                fieldPath: 'isLocked',
                operator: 'equals',
                value: true,
              },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['disabled']).toBe(true);
      });

      it('should return disabled=false when disabled logic condition is false', () => {
        setRegistry({ isLocked: false });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic: [
            {
              type: 'disabled',
              condition: {
                type: 'fieldValue',
                fieldPath: 'isLocked',
                operator: 'equals',
                value: true,
              },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['disabled']).toBe(false);
      });
    });

    describe('combined hidden and disabled logic', () => {
      it('should independently evaluate hidden and disabled from same logic array', () => {
        setRegistry({ status: 'locked' });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const logic: NonFieldLogicConfig[] = [
          {
            type: 'hidden',
            condition: {
              type: 'fieldValue',
              fieldPath: 'status',
              operator: 'equals',
              value: 'archived',
            },
          },
          {
            type: 'disabled',
            condition: {
              type: 'fieldValue',
              fieldPath: 'status',
              operator: 'equals',
              value: 'locked',
            },
          },
        ];

        const fieldDef: BaseArrayAddButtonField = {
          key: 'addItem',
          type: 'addArrayItem',
          label: 'Add Item',
          arrayKey: 'items',
          template: { key: 'name', type: 'input' },
          logic,
        };

        const inputs = runMapper(fieldDef, injector);
        // status is 'locked', not 'archived' - so hidden should be false
        expect(inputs['hidden']).toBe(false);
        // status is 'locked' - so disabled should be true
        expect(inputs['disabled']).toBe(true);
      });
    });
  });

  describe('removeArrayItemButtonMapper', () => {
    function runMapper(fieldDef: BaseArrayRemoveButtonField, injector: Injector): Record<string, unknown> {
      const inputsSignal = runInInjectionContext(injector, () => removeArrayItemButtonMapper(fieldDef));
      return inputsSignal();
    }

    describe('hidden logic', () => {
      it('should return hidden=true when hidden logic condition is true', () => {
        setRegistry({ canDelete: false });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayRemoveButtonField = {
          key: 'removeItem',
          type: 'removeArrayItem',
          label: 'Remove',
          arrayKey: 'items',
          logic: [
            {
              type: 'hidden',
              condition: { type: 'javascript', expression: '!formValue.canDelete' },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['hidden']).toBe(true);
      });
    });

    describe('disabled logic', () => {
      it('should return disabled=true when disabled logic condition is true', () => {
        setRegistry({ minItemsReached: true });
        const injector = createTestInjector({ arrayKey: 'items', index: 0 });

        const fieldDef: BaseArrayRemoveButtonField = {
          key: 'removeItem',
          type: 'removeArrayItem',
          label: 'Remove',
          arrayKey: 'items',
          logic: [
            {
              type: 'disabled',
              condition: { type: 'javascript', expression: 'formValue.minItemsReached' },
            },
          ],
        };

        const inputs = runMapper(fieldDef, injector);
        expect(inputs['disabled']).toBe(true);
      });
    });
  });

  describe('prependArrayItemButtonMapper', () => {
    function runMapper(fieldDef: BaseArrayAddButtonField, injector: Injector): Record<string, unknown> {
      const inputsSignal = runInInjectionContext(injector, () => prependArrayItemButtonMapper(fieldDef));
      return inputsSignal();
    }

    it('should evaluate hidden and disabled logic', () => {
      setRegistry({ isAdmin: false, isFrozen: true });
      const injector = createTestInjector({ arrayKey: 'items', index: 0 });

      const fieldDef: BaseArrayAddButtonField = {
        key: 'prependItem',
        type: 'prependArrayItem',
        label: 'Add to Start',
        arrayKey: 'items',
        template: { key: 'name', type: 'input' },
        logic: [
          { type: 'hidden', condition: { type: 'javascript', expression: '!formValue.isAdmin' } },
          { type: 'disabled', condition: { type: 'javascript', expression: 'formValue.isFrozen' } },
        ],
      };

      const inputs = runMapper(fieldDef, injector);
      expect(inputs['hidden']).toBe(true);
      expect(inputs['disabled']).toBe(true);
    });
  });

  describe('popArrayItemButtonMapper', () => {
    function runMapper(fieldDef: BaseArrayRemoveButtonField, injector: Injector): Record<string, unknown> {
      const inputsSignal = runInInjectionContext(injector, () => popArrayItemButtonMapper(fieldDef));
      return inputsSignal();
    }

    it('should evaluate hidden and disabled logic', () => {
      setRegistry({ showPopButton: true, isEmpty: true });
      const injector = createTestInjector();

      const fieldDef: BaseArrayRemoveButtonField = {
        key: 'popItem',
        type: 'popArrayItem',
        label: 'Remove Last',
        arrayKey: 'items',
        logic: [
          { type: 'hidden', condition: { type: 'javascript', expression: '!formValue.showPopButton' } },
          { type: 'disabled', condition: { type: 'javascript', expression: 'formValue.isEmpty' } },
        ],
      };

      const inputs = runMapper(fieldDef, injector);
      expect(inputs['hidden']).toBe(false);
      expect(inputs['disabled']).toBe(true);
    });
  });

  describe('shiftArrayItemButtonMapper', () => {
    function runMapper(fieldDef: BaseArrayRemoveButtonField, injector: Injector): Record<string, unknown> {
      const inputsSignal = runInInjectionContext(injector, () => shiftArrayItemButtonMapper(fieldDef));
      return inputsSignal();
    }

    it('should evaluate hidden and disabled logic', () => {
      setRegistry({ showShiftButton: false, hasItems: false });
      const injector = createTestInjector();

      const fieldDef: BaseArrayRemoveButtonField = {
        key: 'shiftItem',
        type: 'shiftArrayItem',
        label: 'Remove First',
        arrayKey: 'items',
        logic: [
          { type: 'hidden', condition: { type: 'javascript', expression: '!formValue.showShiftButton' } },
          { type: 'disabled', condition: { type: 'javascript', expression: '!formValue.hasItems' } },
        ],
      };

      const inputs = runMapper(fieldDef, injector);
      expect(inputs['hidden']).toBe(true);
      expect(inputs['disabled']).toBe(true);
    });
  });

  describe('fallback behavior when rootForm is not available', () => {
    it('should use static values when rootForm is undefined', () => {
      rootFormSignal.set(undefined);
      const injector = createTestInjector({ arrayKey: 'items', index: 0 });

      const fieldDef: BaseArrayAddButtonField = {
        key: 'addItem',
        type: 'addArrayItem',
        label: 'Add Item',
        hidden: true,
        disabled: true,
        arrayKey: 'items',
        template: { key: 'name', type: 'input' },
        logic: [
          { type: 'hidden', condition: false }, // Would normally make it visible
          { type: 'disabled', condition: false }, // Would normally enable it
        ],
      };

      const inputsSignal = runInInjectionContext(injector, () => addArrayItemButtonMapper(fieldDef));
      const inputs = inputsSignal();

      // Should use static values since rootForm is not available
      expect(inputs['hidden']).toBe(true);
      expect(inputs['disabled']).toBe(true);
    });
  });

  describe('injectNonFieldLogicResolver', () => {
    it('evaluates externalData and custom-function conditions for generic (adapter) buttons', () => {
      setRegistry();
      externalDataSignal.set({ mode: signal('active') });
      const injector = createTestInjector({ arrayKey: 'items', index: 0 });
      injector.get(FunctionRegistryService).registerCustomFunction('probe', (c) => c.externalData?.['mode'] === 'active');

      const fieldDef = {
        key: 'genericButton',
        logic: [
          { type: 'hidden', condition: { type: 'custom', functionName: 'probe' } },
          { type: 'disabled', condition: { type: 'javascript', expression: "externalData.mode === 'active'" } },
        ] as NonFieldLogicConfig[],
      };

      const resolveLogic = runInInjectionContext(injector, () => injectNonFieldLogicResolver(fieldDef));
      const result = resolveLogic();

      expect(result.hidden).toBe(true);
      expect(result.disabled).toBe(true);
    });

    it('keeps array-control buttons at root scope so array-level conditions work', () => {
      setRegistry({ items: [{ v: 1 }] });
      const injector = createTestInjector({ arrayKey: 'items', index: 0 });

      const fieldDef = {
        key: 'removeBtn',
        logic: [
          { type: 'disabled', condition: { type: 'javascript', expression: 'formValue.items.length <= 1' } },
        ] as NonFieldLogicConfig[],
      };

      const resolveLogic = runInInjectionContext(injector, () => injectNonFieldLogicResolver(fieldDef));

      // A remove button lives inside an array item, but its condition references the array
      // itself — it must stay root-scoped, not scope to the item (which would break it).
      expect(resolveLogic().disabled).toBe(true);
    });
  });

  describe('eventContext.formValue laziness', () => {
    // Mirrors the live getter that create-array-item-injector puts on ARRAY_CONTEXT.
    function createLiveContextInjector(entity: WritableSignal<Record<string, unknown>>): Injector {
      const ctxValue = {
        arrayKey: 'items',
        index: signal(0),
        get formValue() {
          return entity();
        },
        field: { key: 'items', type: 'array' },
      };
      return Injector.create({
        providers: [
          { provide: RootFormRegistryService, useValue: { formValue: formValueSignal, rootForm: rootFormSignal } },
          { provide: DEFAULT_PROPS, useValue: signal(undefined) },
          { provide: ARRAY_CONTEXT, useValue: ctxValue },
          { provide: EXTERNAL_DATA, useValue: externalDataSignal },
          { provide: FunctionRegistryService, useClass: FunctionRegistryService, deps: [] },
          { provide: FieldContextRegistryService, useClass: FieldContextRegistryService, deps: [] },
          { provide: DynamicFormLogger, useValue: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() } },
        ],
      });
    }

    it('resolves the CURRENT form value at dispatch time, not a mount-time snapshot', () => {
      const entity = signal<Record<string, unknown>>({ items: [{ n: 1 }] });
      const injector = createLiveContextInjector(entity);

      const fieldDef: BaseArrayAddButtonField<unknown> = { key: 'addBtn', type: 'addArrayItem', template: { key: 'n', type: 'input' } };
      const inputs = runInInjectionContext(injector, () => addArrayItemButtonMapper(fieldDef));

      const eventContext = inputs()['eventContext'] as { formValue: Record<string, unknown> };

      entity.set({ items: [{ n: 1 }, { n: 2 }] });
      expect(eventContext.formValue).toEqual({ items: [{ n: 1 }, { n: 2 }] });
    });

    it('does not subscribe the inputs computed to the form entity', () => {
      const entity = signal<Record<string, unknown>>({ items: [{ n: 1 }] });
      const injector = createLiveContextInjector(entity);

      const fieldDef: BaseArrayAddButtonField<unknown> = { key: 'addBtn', type: 'addArrayItem', template: { key: 'n', type: 'input' } };
      const inputs = runInInjectionContext(injector, () => addArrayItemButtonMapper(fieldDef));

      let evals = 0;
      const probe = computed(() => {
        evals++;
        return inputs();
      });
      probe();
      const baseline = evals;

      entity.set({ items: [{ n: 1 }, { n: 2 }] });
      probe();
      expect(evals).toBe(baseline);
    });
  });

  describe('a disabled or readonly array', () => {
    function createInjector(providers: { arrayLocked?: Signal<boolean>; scopeArray?: { disabled: boolean; readonly: boolean } }): Injector {
      const scopeForm = providers.scopeArray
        ? { items: () => ({ disabled: () => providers.scopeArray!.disabled, readonly: () => providers.scopeArray!.readonly }) }
        : {};
      return Injector.create({
        parent: createTestInjector(),
        providers: [
          {
            provide: ARRAY_CONTEXT,
            useValue: providers.arrayLocked
              ? {
                  arrayKey: 'items',
                  index: signal(0),
                  formValue: {},
                  field: { key: 'items', type: 'array' },
                  locked: providers.arrayLocked,
                }
              : undefined,
          },
          { provide: FIELD_SIGNAL_CONTEXT, useValue: { form: scopeForm } },
        ],
      });
    }

    it('disables a remove button inside the array while the array is locked', () => {
      setRegistry();
      const locked = signal(false);
      const inputs = runInInjectionContext(createInjector({ arrayLocked: locked }), () =>
        removeArrayItemButtonMapper({ key: 'remove', type: 'removeArrayItem', label: 'Remove' } as BaseArrayRemoveButtonField<unknown>),
      );

      expect(inputs()['disabled']).toBeFalsy();
      locked.set(true);
      expect(inputs()['disabled']).toBe(true);
    });

    it.each([
      ['disabled', { disabled: true, readonly: false }],
      ['readonly', { disabled: false, readonly: true }],
    ])('disables an add button placed beside a %s array', (_state, scopeArray) => {
      setRegistry();
      const inputs = runInInjectionContext(createInjector({ scopeArray }), () =>
        addArrayItemButtonMapper({ key: 'add', type: 'addArrayItem', label: 'Add', arrayKey: 'items' } as BaseArrayAddButtonField<unknown>),
      );

      expect(inputs()['disabled']).toBe(true);
    });

    it('re-enables the button by emitting disabled: false when the array unlocks', () => {
      setRegistry();
      const locked = signal(true);
      const inputs = runInInjectionContext(createInjector({ arrayLocked: locked }), () =>
        removeArrayItemButtonMapper({ key: 'remove', type: 'removeArrayItem', label: 'Remove' } as BaseArrayRemoveButtonField<unknown>),
      );

      expect(inputs()['disabled']).toBe(true);
      locked.set(false);
      expect(inputs()['disabled']).toBe(false);
    });

    it('finds a root array the button targets from a nested scope', () => {
      setRegistry();
      rootFormSignal.set({ items: () => ({ disabled: () => true, readonly: () => false }) } as unknown as FieldTree<
        Record<string, unknown>
      >);
      const inputs = runInInjectionContext(createInjector({}), () =>
        addArrayItemButtonMapper({ key: 'add', type: 'addArrayItem', label: 'Add', arrayKey: 'items' } as BaseArrayAddButtonField<unknown>),
      );

      expect(inputs()['disabled']).toBe(true);
    });

    it('leaves the add button enabled beside an editable array', () => {
      setRegistry();
      const inputs = runInInjectionContext(createInjector({ scopeArray: { disabled: false, readonly: false } }), () =>
        addArrayItemButtonMapper({ key: 'add', type: 'addArrayItem', label: 'Add', arrayKey: 'items' } as BaseArrayAddButtonField<unknown>),
      );

      expect(inputs()['disabled']).toBeFalsy();
    });
  });
});
