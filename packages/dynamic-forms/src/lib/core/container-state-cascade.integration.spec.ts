import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Injector, runInInjectionContext, signal } from '@angular/core';
import { FieldTree, form } from '@angular/forms/signals';
import { createSchemaFromFields } from './schema-builder';
import { SchemaRegistryService } from './registry/schema-registry.service';
import { FormStateManager } from '../state/form-state-manager';
import {
  createWarningTracker,
  DEPRECATION_WARNING_TRACKER,
  DynamicValueFunctionCacheService,
  FieldContextRegistryService,
  FieldDef,
  FieldTypeDefinition,
  FunctionRegistryService,
  HttpConditionFunctionCacheService,
  LogicFunctionCacheService,
  RootFormRegistryService,
} from '@ng-forge/dynamic-forms/internal';

type Tree = FieldTree<Record<string, unknown>> & Record<string, FieldTree<unknown> & Record<string, unknown>>;

describe('container disabled / readonly cascade', () => {
  const mockEntity = signal<Record<string, unknown>>({});
  const mockFormSignal = signal<unknown>(undefined);
  let injector: Injector;
  let registry: Map<string, FieldTypeDefinition>;

  const lockedWhen = { type: 'fieldValue' as const, fieldPath: 'lock', operator: 'equals' as const, value: true };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SchemaRegistryService,
        FunctionRegistryService,
        FieldContextRegistryService,
        { provide: RootFormRegistryService, useValue: { formValue: mockEntity, rootForm: mockFormSignal } },
        { provide: FormStateManager, useValue: { activeConfig: signal(undefined) } },
        { provide: DEPRECATION_WARNING_TRACKER, useFactory: createWarningTracker },
        LogicFunctionCacheService,
        HttpConditionFunctionCacheService,
        DynamicValueFunctionCacheService,
      ],
    });
    injector = TestBed.inject(Injector);
    registry = new Map<string, FieldTypeDefinition>();
    for (const name of ['input', 'checkbox', 'array', 'group']) {
      registry.set(name, { name, mapper: () => [], valueHandling: 'include' });
    }
    // Layout containers flatten into their parent, as in the built-in registry.
    for (const name of ['row', 'page']) {
      registry.set(name, { name, mapper: () => [], valueHandling: 'flatten' });
    }
    mockEntity.set({});
    mockFormSignal.set(undefined);
  });

  function buildForm(fields: unknown[], initial: Record<string, unknown>) {
    return runInInjectionContext(injector, () => {
      const model = signal(initial);
      mockEntity.set(initial);
      const formInstance = form(model, createSchemaFromFields(fields as FieldDef<unknown>[], registry)) as unknown as Tree;
      mockFormSignal.set(formInstance);
      const setValue = (value: Record<string, unknown>) => {
        model.set(value);
        mockEntity.set(value);
      };
      return { formInstance, setValue };
    });
  }

  const input = (key: string, extra: Record<string, unknown> = {}) => ({ type: 'input', key, ...extra });

  it.each(['group', 'row', 'page'])('disables the children of a disabled %s', (type) => {
    const container = { type, key: 'box', disabled: true, fields: [input('name')] };
    const { formInstance } = buildForm([container], type === 'group' ? { box: { name: '' } } : { name: '' });

    const name = type === 'group' ? (formInstance.box as unknown as Tree).name : formInstance.name;
    expect(name().disabled()).toBe(true);
  });

  it('makes the children of a readonly row readonly', () => {
    const { formInstance } = buildForm([{ type: 'row', key: 'r', readonly: true, fields: [input('name')] }], { name: '' });

    expect(formInstance.name().readonly()).toBe(true);
  });

  it('disables a disabled array and its item fields', () => {
    const { formInstance } = buildForm([{ type: 'array', key: 'items', disabled: true, fields: [[input('name')]] }], {
      items: [{ name: 'a' }],
    });

    const items = formInstance.items as unknown as FieldTree<unknown> & Record<number, Tree>;
    expect(items().disabled()).toBe(true);
    expect(items[0].name().disabled()).toBe(true);
  });

  it('follows a disabled logic condition on a row', () => {
    const { formInstance, setValue } = buildForm(
      [input('lock'), { type: 'row', key: 'r', logic: [{ type: 'disabled', condition: lockedWhen }], fields: [input('name')] }],
      { lock: false, name: '' },
    );

    expect(formInstance.name().disabled()).toBe(false);
    setValue({ lock: true, name: '' });
    expect(formInstance.name().disabled()).toBe(true);
  });

  it('follows a readonly logic condition on an array, for the array and its items', () => {
    const { formInstance, setValue } = buildForm(
      [input('lock'), { type: 'array', key: 'items', logic: [{ type: 'readonly', condition: lockedWhen }], fields: [[input('name')]] }],
      { lock: false, items: [{ name: 'a' }] },
    );
    const items = formInstance.items as unknown as FieldTree<unknown> & Record<number, Tree>;

    expect(items().readonly()).toBe(false);
    setValue({ lock: true, items: [{ name: 'a' }] });
    expect(items().readonly()).toBe(true);
    expect(items[0].name().readonly()).toBe(true);
  });
});
