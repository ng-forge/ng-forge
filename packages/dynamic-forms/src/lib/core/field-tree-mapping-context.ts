import { FieldContext, LogicFn } from '@angular/forms/signals';
import { FieldDef } from '@ng-forge/dynamic-forms/internal';
import { FieldWithValidation } from '@ng-forge/dynamic-forms/internal';
import { isStateLogicConfig } from '@ng-forge/dynamic-forms/internal';
import { createLogicFunction } from '@ng-forge/dynamic-forms/internal';

/**
 * Cascading configuration that flows from parent to child during schema mapping.
 *
 * @internal
 */
export interface FieldTreeMappingContext {
  /**
   * Whether validators on this field run while the field (or any ancestor) is
   * hidden. Defaults to `false` at the global level.
   */
  readonly validateWhenHidden: boolean;

  /**
   * `true` when an ancestor is unconditionally hidden (`hidden: true` or
   * `logic: [{type: 'hidden', condition: true}]`). When set together with
   * `validateWhenHidden=false`, the descendant skips validator application
   * entirely — there's no reactive case to gate on.
   */
  readonly ancestorAlwaysHidden: boolean;

  /**
   * Reactive logic functions for ancestor-level dynamic hidden conditions
   * (`logic: [{type: 'hidden', condition: ...}]`). Layout containers do not
   * have a schema path, so Angular Signal Forms cannot propagate their hidden
   * state to descendants — this list does it manually. Each function evaluates
   * against the current form value through the field context.
   */
  readonly ancestorHiddenLogics: readonly LogicFn<unknown, boolean>[];

  /**
   * `required` inherited from the nearest ancestor container that declared it
   * (see `ContainerValidation.required`). `undefined` when no ancestor did.
   *
   * A field's own `required` always wins — `fieldDef.required ?? ancestorRequired`
   * — so an explicit `required: false` opts back out of an inherited `true`.
   */
  readonly ancestorRequired?: boolean;

  /** `disabled` inherited from ancestor containers. `undefined` when no ancestor declares it. */
  readonly ancestorDisabled?: InheritedFlag;

  /** `readonly` inherited from ancestor containers. `undefined` when no ancestor declares it. */
  readonly ancestorReadonly?: InheritedFlag;
}

/**
 * A disabled/readonly state inherited from ancestor containers: `always` for a static
 * `true`, otherwise the reactive conditions of every ancestor that declares one.
 *
 * @internal
 */
export interface InheritedFlag {
  readonly always: boolean;
  readonly logics: readonly LogicFn<unknown, boolean>[];
}

/**
 * Combines the inherited "is any ancestor hidden" check into a single LogicFn.
 * Returns `undefined` when no ancestor has dynamic hidden logic.
 *
 * @internal
 */
export function combineAncestorHiddenLogics(logics: readonly LogicFn<unknown, boolean>[]): LogicFn<unknown, boolean> | undefined {
  if (logics.length === 0) return undefined;
  if (logics.length === 1) return logics[0];
  return (ctx: FieldContext<unknown>) => logics.some((fn) => fn(ctx));
}

/**
 * Returns the `FieldTreeMappingContext` to use **for the field itself** — i.e.
 * for gating its own validators. Only applies overrides that affect the field
 * (currently `validateWhenHidden`). The field's own hidden state is NOT folded
 * into `ancestorAlwaysHidden`/`ancestorHiddenLogics` here — Angular Signal
 * Forms already exposes that through `ctx.state.hidden()`, which the gate
 * checks separately.
 *
 * @internal
 */
export function resolveFieldOwnContext(
  fieldDef: Pick<FieldDef<unknown>, 'validateWhenHidden'>,
  parentContext: FieldTreeMappingContext,
): FieldTreeMappingContext {
  if (fieldDef.validateWhenHidden === undefined) return parentContext;
  if (fieldDef.validateWhenHidden === parentContext.validateWhenHidden) return parentContext;
  return {
    ...parentContext,
    validateWhenHidden: fieldDef.validateWhenHidden,
  };
}

/**
 * Returns the `FieldTreeMappingContext` to use **for the field's descendants**.
 * Builds on top of `ownContext` by folding in the field's own hidden state so
 * children can correctly skip validation when this field hides them. Used for
 * groups, arrays, and layout containers that recurse into children.
 *
 * @internal
 */
export function resolveDescendantContext(
  fieldDef: FieldDef<unknown> & Partial<Pick<FieldWithValidation, 'logic' | 'required'>>,
  ownContext: FieldTreeMappingContext,
): FieldTreeMappingContext {
  let ancestorAlwaysHidden = ownContext.ancestorAlwaysHidden;
  let ancestorHiddenLogics = ownContext.ancestorHiddenLogics;
  let mutated = false;

  // A container that declares `required` becomes the new inherited default for
  // its subtree. Only `group` / `array` can express this (see ContainerValidation);
  // layout containers have no such property in their types.
  let ancestorRequired = ownContext.ancestorRequired;
  if (fieldDef.required !== undefined && fieldDef.required !== ancestorRequired) {
    ancestorRequired = fieldDef.required;
    mutated = true;
  }

  if (fieldDef.hidden === true && !ancestorAlwaysHidden) {
    ancestorAlwaysHidden = true;
    mutated = true;
  }

  if (fieldDef.logic) {
    for (const logic of fieldDef.logic) {
      if (!isStateLogicConfig(logic) || logic.type !== 'hidden') continue;

      const condition = logic.condition;

      if (condition === true) {
        if (!ancestorAlwaysHidden) {
          ancestorAlwaysHidden = true;
          mutated = true;
        }
        continue;
      }

      if (condition === false) continue;

      // FormStateCondition strings ('formInvalid', etc.) are intended for buttons —
      // they don't make sense as a "field hidden" trigger, so we skip them here.
      if (typeof condition === 'string') continue;

      // Dynamic — we need a reactive logic function. createLogicFunction
      // requires an injection context, which the schema build provides.
      const fn = createLogicFunction(condition) as LogicFn<unknown, boolean>;
      ancestorHiddenLogics = ancestorHiddenLogics.length === 0 ? [fn] : [...ancestorHiddenLogics, fn];
      mutated = true;
    }
  }

  const ancestorDisabled = foldInheritedFlag(fieldDef, 'disabled', ownContext.ancestorDisabled);
  const ancestorReadonly = foldInheritedFlag(fieldDef, 'readonly', ownContext.ancestorReadonly);
  if (ancestorDisabled !== ownContext.ancestorDisabled || ancestorReadonly !== ownContext.ancestorReadonly) {
    mutated = true;
  }

  if (!mutated) return ownContext;

  return {
    ...ownContext,
    ancestorAlwaysHidden,
    ancestorHiddenLogics,
    ancestorRequired,
    ancestorDisabled,
    ancestorReadonly,
  };
}

/** Adds a container's own `disabled`/`readonly` (static or logic) to the inherited state. */
function foldInheritedFlag(
  fieldDef: FieldDef<unknown> & Partial<Pick<FieldWithValidation, 'logic'>>,
  flag: 'disabled' | 'readonly',
  inherited: InheritedFlag | undefined,
): InheritedFlag | undefined {
  if (inherited?.always) return inherited;
  if (fieldDef[flag] === true) return { always: true, logics: [] };

  const inheritedLogics = inherited?.logics ?? [];
  let logics = inheritedLogics;
  for (const logic of fieldDef.logic ?? []) {
    if (!isStateLogicConfig(logic) || logic.type !== flag) continue;
    const condition = logic.condition;
    if (condition === true) return { always: true, logics: [] };
    // Form-state strings ('formInvalid', etc.) are button conditions, as for hidden above.
    if (condition === false || typeof condition === 'string') continue;
    logics = [...logics, createLogicFunction(condition) as LogicFn<unknown, boolean>];
  }

  if (logics === inheritedLogics) return inherited;
  return { always: false, logics };
}
