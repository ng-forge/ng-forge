import { computed, Injector, runInInjectionContext, signal, Signal } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { ArrayField } from '@ng-forge/dynamic-forms/internal';
import { FieldDef } from '@ng-forge/dynamic-forms/internal';
import { ArrayContext, FieldSignalContext, GroupContext } from '@ng-forge/dynamic-forms/internal';
import { ARRAY_CONTEXT, FIELD_SIGNAL_CONTEXT, GROUP_CONTEXT } from '@ng-forge/dynamic-forms/internal';
import { FieldTypeDefinition } from '@ng-forge/dynamic-forms/internal';
import { mapFieldToInputs } from '../field-mapper/field-mapper';
import { isEqual } from '@ng-forge/dynamic-forms/internal';
import { isFieldTreeLocked } from '@ng-forge/dynamic-forms/internal';

/** Options for creating an array item injector. */
export interface CreateArrayItemInjectorOptions<TModel extends Record<string, unknown>> {
  /** The field template defining the array item structure. */
  template: FieldDef<unknown>;
  /** Signal containing the current index (uses linkedSignal for auto-updates). */
  indexSignal: Signal<number>;
  /** Parent context for accessing form state and values. */
  parentFieldSignalContext: FieldSignalContext<TModel>;
  /** Parent injector for creating scoped child injector. */
  parentInjector: Injector;
  /** Field registry for looking up field type definitions. */
  registry: Map<string, FieldTypeDefinition>;
  /** The array field definition containing this item. */
  arrayField: ArrayField;
  /**
   * For primitive array items, the key of the value field in the template (e.g., 'value').
   * When set, the form getter wraps the raw FormControl in `{ [primitiveFieldKey]: FormControl }`
   * so that `getFieldTree(key)` can navigate to the control by key.
   */
  primitiveFieldKey?: string;
}

/** Result of creating an array item injector. */
export interface ArrayItemInjectorResult {
  /** Scoped injector providing ARRAY_CONTEXT and FIELD_SIGNAL_CONTEXT. */
  injector: Injector;
  /** Inputs signal for ngComponentOutlet, mapped from the field template. Undefined for componentless fields. */
  inputs: Signal<Record<string, unknown>> | undefined;
}

/** Creates an injector and inputs for an array item. */
export function createArrayItemInjectorAndInputs<TModel extends Record<string, unknown>>(
  options: CreateArrayItemInjectorOptions<TModel>,
): ArrayItemInjectorResult {
  const { template, indexSignal, parentFieldSignalContext, parentInjector, registry, arrayField, primitiveFieldKey } = options;

  // Create a computed that derives the array item's FieldTree from the parent
  // context's form. The parent form is group-scoped for arrays nested in groups
  // (group > row > array) and the root form otherwise, so navigating by the bare
  // array key is correct in both scopes.
  // Uses isEqual to prevent unnecessary re-computation when index changes but value is same.
  const itemFormAccessor = computed(
    () => {
      const parentForm = parentFieldSignalContext.form as Record<string, unknown>;
      const index = indexSignal();
      // Navigate: parentForm['arrayKey'][index]
      const arrayFieldTree = parentForm[arrayField.key];
      if (!arrayFieldTree) {
        return undefined;
      }

      return (arrayFieldTree as unknown[])[index] as FieldTree<unknown> | undefined;
    },
    { equal: isEqual },
  );

  const injector = createItemInjector({
    itemFormAccessor,
    indexSignal,
    parentFieldSignalContext,
    parentInjector,
    arrayField,
    primitiveFieldKey,
  });

  // mapFieldToInputs automatically reads ARRAY_CONTEXT from the injector
  // and applies the index suffix to keys for unique DOM IDs
  const inputs = runInInjectionContext(injector, () => {
    return mapFieldToInputs(template, registry);
  });

  return { injector, inputs };
}

interface CreateItemInjectorOptions<TModel extends Record<string, unknown>> {
  itemFormAccessor: Signal<FieldTree<unknown> | undefined>;
  indexSignal: Signal<number>;
  parentFieldSignalContext: FieldSignalContext<TModel>;
  parentInjector: Injector;
  arrayField: ArrayField;
  primitiveFieldKey?: string;
}

/**
 * Creates a scoped injector for an array item.
 * Provides both FIELD_SIGNAL_CONTEXT (for form access) and ARRAY_CONTEXT (for position awareness).
 */
function createItemInjector<TModel extends Record<string, unknown>>(options: CreateItemInjectorOptions<TModel>): Injector {
  const { itemFormAccessor, indexSignal, parentFieldSignalContext, parentInjector, arrayField, primitiveFieldKey } = options;

  // Use getter for formValue to ensure it's always current, not a stale snapshot.
  // Components accessing arrayContext.formValue will get the current value.
  const arrayContext: ArrayContext = {
    arrayKey: arrayField.key,
    index: indexSignal,
    get formValue() {
      return parentFieldSignalContext.value();
    },
    field: arrayField,
    locked: computed(() => isFieldTreeLocked((parentFieldSignalContext.form as Record<string, unknown>)[arrayField.key])),
  };

  // Cache for the primitive wrapper object — avoids creating a new { [primitiveFieldKey]: raw }
  // on every form getter access, which would defeat reference-equality checks downstream.
  let cachedPrimitiveRaw: FieldTree<unknown> | undefined;
  let cachedPrimitiveWrapped: FieldTree<Record<string, unknown>> | undefined;

  return Injector.create({
    parent: parentInjector,
    providers: [
      {
        provide: FIELD_SIGNAL_CONTEXT,
        // Angular resolves `Injector` in deps as the child injector being created,
        // so no temporal gap exists — the injector reference is immediately available.
        useFactory: (injector: Injector): FieldSignalContext<Record<string, unknown>> => ({
          injector,
          value: parentFieldSignalContext.value,
          // Array items don't propagate parent default values because each item's defaults
          // are determined by its template fields at creation time (via getFieldDefaultValue).
          // The parent's defaultValues contain top-level form defaults, not per-item defaults.
          defaultValues: () => ({}),
          get form(): FieldTree<Record<string, unknown>> {
            const raw = itemFormAccessor();
            if (!raw) {
              // During initialization or transitions, the FieldTree may not be available yet.
              // This occurs in the window between item creation and Angular's form tree construction.
              // Return an empty object so that downstream getFieldTree(key) calls return undefined
              // rather than causing a runtime error on a truly undefined value.
              return {} as FieldTree<Record<string, unknown>>;
            }

            // For primitive array items, the FieldTree is a FormControl (the item IS the control).
            // Wrap it in an object so getFieldTree(primitiveFieldKey) returns the FormControl itself.
            // Without this, getFieldTree('value') would access FormControl['value'] (the WritableSignal),
            // not a child FieldTree, causing NG0950 errors.
            if (primitiveFieldKey) {
              // Cache the wrapper to preserve reference identity when raw hasn't changed
              if (raw !== cachedPrimitiveRaw) {
                cachedPrimitiveRaw = raw;
                cachedPrimitiveWrapped = { [primitiveFieldKey]: raw } as FieldTree<Record<string, unknown>>;
              }
              return cachedPrimitiveWrapped!;
            }

            return raw as FieldTree<Record<string, unknown>>;
          },
        }),
        deps: [Injector],
      },
      { provide: ARRAY_CONTEXT, useValue: arrayContext },
      // Reset GROUP_CONTEXT at the array boundary: inner groups inside each
      // item start their path fresh, matching how value-derivation and
      // property-derivation collectors key entries
      // (`{arrayKey}.$.{innerGroupPath}.{fieldKey}`). Without this, an outer
      // group around the array would leak into descendants' DOM IDs and
      // override-store keys, drifting from the collector.
      { provide: GROUP_CONTEXT, useValue: EMPTY_GROUP_CONTEXT },
    ],
  });
}

/**
 * Sentinel `GroupContext` provided at array item boundaries. Static `signal('')`
 * means `applyGroupPrefix` no-ops (empty path) and any inner group composes its
 * own path from this empty base.
 */
const EMPTY_GROUP_CONTEXT: GroupContext = { groupPath: signal('') };
