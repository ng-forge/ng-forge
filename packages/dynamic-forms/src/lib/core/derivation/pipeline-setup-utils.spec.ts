import { DestroyRef, Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { extractStringDependencies } from '@ng-forge/dynamic-forms/internal';
import { ReactiveDerivationCollection, setupOnChangeStream } from './pipeline-setup-utils';

describe('setupOnChangeStream', () => {
  it('reruns a derivation that reads an array when a field inside an existing item changes', async () => {
    const collection: ReactiveDerivationCollection = {
      entries: [
        {
          fieldKey: 'total',
          trigger: 'onChange',
          dependsOn: extractStringDependencies('formValue.items.reduce((s, i) => s + i.qty * i.price, 0)'),
        },
      ],
    };
    const formValue = signal<Record<string, unknown>>({ items: [{ qty: 1, price: 2 }], total: 0 });
    const applyOnChange = vi.fn();

    setupOnChangeStream({
      injector: TestBed.inject(Injector),
      destroyRef: TestBed.inject(DestroyRef),
      logger: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() },
      errorLabel: 'test',
      collectionSignal: signal(collection),
      formValueSignal: formValue,
      applyOnChange,
    });

    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));
    applyOnChange.mockClear();

    formValue.set({ items: [{ qty: 3, price: 2 }], total: 0 });
    TestBed.tick();
    await new Promise((resolve) => setTimeout(resolve));

    expect(applyOnChange).toHaveBeenCalledTimes(1);
    expect(applyOnChange.mock.calls[0][1]).toEqual(new Set(['items']));
  });
});
