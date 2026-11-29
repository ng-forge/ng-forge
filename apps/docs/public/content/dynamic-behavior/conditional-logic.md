---
title: Conditional Logic
slug: dynamic-behavior/conditional-logic
description: 'Control field visibility, required state, and readonly state dynamically using declarative conditional logic integrated with Angular signal forms.'
---

Control field behavior dynamically based on form state. Dynamic forms provides a declarative API for conditional visibility, required state, and readonly state that maps directly to Angular's signal forms.

## Signal Forms Integration

The library integrates with Angular's signal forms logic functions:

```typescript
import { disabled, hidden, readonly, required } from '@angular/forms/signals';
```

All conditional logic configuration is applied using these functions, providing:

- **Reactive updates** when form state changes
- **Type-safe** conditional expressions
- **Automatic re-evaluation** on dependencies
- **Integration** with form validation state

## Static Properties

Use simple boolean properties for fields with fixed states.

### hidden

Hide a field from view (field still participates in form state):

```typescript
{
  key: 'internalId',
  type: 'input',
  value: '',
  label: 'Internal ID',
  hidden: true,
}
```

The field is hidden from the UI but still included in the form value. Note that hidden field values are excluded from the submitted output by default; see [Value Exclusion](/recipes/value-exclusion).

### disabled

Disable user interaction:

```typescript
{
  key: 'systemField',
  type: 'input',
  value: 'auto-generated',
  label: 'System Field',
  disabled: true,
}
```

**Note:** The static `disabled: true` property is handled at the component level and does not use signal forms logic functions. Dynamic disabled state configured via the `logic` array does use the `disabled` logic function.

### readonly

Make a field read-only (displays value but prevents modification):

```typescript
{
  key: 'createdAt',
  type: 'input',
  value: '2024-01-15',
  label: 'Created Date',
  readonly: true,
}
```

## Dynamic Conditional Logic

For conditional behavior based on form state, use the `logic` array with `LogicConfig` objects. State logic entries use `StateLogicConfig`:

```typescript
type StateLogicConfig = {
  /** Logic type */
  type: 'hidden' | 'readonly' | 'disabled' | 'required';

  /** Boolean expression, static value, or form state condition */
  condition: ConditionalExpression | boolean | FormStateCondition;

  /** When to evaluate: 'onChange' (default) or 'debounced' */
  trigger?: 'onChange' | 'debounced';

  /** Debounce duration in ms when trigger is 'debounced' (default: 500) */
  debounceMs?: number;
};
```

`LogicConfig` is the union `StateLogicConfig | DerivationLogicConfig`; derivation entries are covered in [Value Derivation](/dynamic-behavior/derivation).

`FormStateCondition` values (`'formInvalid'`, `'formSubmitting'`, `'pageInvalid'`) are primarily used for button disabled logic.

### Conditional Visibility (hidden)

Show or hide fields based on other field values.

#### Show Email When Contact Method is Email

```typescript
{
  key: 'contactMethod',
  type: 'select',
  value: '',
  options: [
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
  ],
}
{
  key: 'email',
  type: 'input',
  value: '',
  label: 'Email Address',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'fieldValue',
      fieldPath: 'contactMethod',
      operator: 'notEquals',
      value: 'email',
    },
  }],
}
```

When `contactMethod !== 'email'`, the email field is hidden.

### Conditional Required

Make fields required based on conditions.

#### Tax ID Required for Business Accounts

```typescript
{
  key: 'accountType',
  type: 'radio',
  value: 'personal',
  options: [
    { value: 'personal', label: 'Personal' },
    { value: 'business', label: 'Business' },
  ],
}
{
  key: 'taxId',
  type: 'input',
  value: '',
  label: 'Tax ID',
  logic: [{
    type: 'required',
    condition: {
      type: 'fieldValue',
      fieldPath: 'accountType',
      operator: 'equals',
      value: 'business',
    },
  }],
}
```

### Conditional Readonly

Make fields read-only based on conditions.

#### Lock Field After Submission

```typescript
{
  key: 'status',
  type: 'select',
  value: 'draft',
  options: [
    { value: 'draft', label: 'Draft' },
    { value: 'submitted', label: 'Submitted' },
  ],
}
{
  key: 'documentNumber',
  type: 'input',
  value: '',
  label: 'Document Number',
  logic: [{
    type: 'readonly',
    condition: {
      type: 'fieldValue',
      fieldPath: 'status',
      operator: 'equals',
      value: 'submitted',
    },
  }],
}
```

Once status is "submitted", the document number becomes read-only.

### Containers

Pages, groups, rows and arrays accept `hidden`, `disabled` and `readonly`, as a static flag or as logic. `disabled` and `readonly` apply to every field inside the container. On an array they also disable the add and remove buttons. Other buttons, such as submit and page navigation, are not affected.

```typescript
{
  key: 'contacts',
  type: 'array',
  logic: [{
    type: 'readonly',
    condition: { type: 'fieldValue', fieldPath: 'status', operator: 'equals', value: 'submitted' },
  }],
  fields: [...],
}
```

A field inside a disabled or readonly container cannot opt out with `disabled: false` or `readonly: false`.

## Basic Conditional Expression

The most common conditional expression checks a specific field's value:

```typescript
{
  type: 'fieldValue',
  fieldPath: 'fieldKey',
  operator: 'equals',
  value: 'expectedValue',
}
```

**Components:**

- `type: 'fieldValue'` - Check a specific field
- `fieldPath` - The field key to check
- `operator` - Comparison operator (see [All Operators](#all-operators))
- `value` - Value to compare against

## Quick Example

Show a field only when another field has a specific value:

```typescript
{
  key: 'email',
  type: 'input',
  value: '',
  label: 'Email Address',
  logic: [
    {
      type: 'hidden',
      condition: {
        type: 'fieldValue',
        fieldPath: 'contactMethod',
        operator: 'notEquals',
        value: 'email',
      },
    },
    {
      type: 'required',
      condition: {
        type: 'fieldValue',
        fieldPath: 'contactMethod',
        operator: 'equals',
        value: 'email',
      },
    },
  ],
}
```

This field is hidden unless `contactMethod === 'email'`, and required when visible. See the [Examples](/examples) page for complete form implementations.

## When Logic Runs

Conditional logic is evaluated:

- **On form value change** - Any time a dependent field changes
- **On initialization** - When the form is created
- **Reactively** - Uses Angular's signal forms for automatic updates

### Evaluation Flow

<docs-logic-flow></docs-logic-flow>

## Expression Types

### fieldValue

Check a specific field's value - the most common expression type.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'accountType',
  operator: 'equals',
  value: 'business',
}
```

**Use when:** Checking a single field's value

**Example:**

```typescript
{
  key: 'companyName',
  type: 'input',
  value: '',
  logic: [{
    type: 'required',
    condition: {
      type: 'fieldValue',
      fieldPath: 'accountType',
      operator: 'equals',
      value: 'business',
    },
  }],
}
```

### javascript

JavaScript expressions with access to `fieldValue` (current field) and `formValue` (entire form).

```typescript
{
  type: 'javascript',
  expression: 'fieldValue > formValue.startDate',
}
```

**Use when:** Custom logic on field value or complex multi-field conditions

**Examples:**

```typescript
// Check current field against another field
{
  key: 'endDate',
  type: 'datepicker',
  value: null,
  logic: [{
    type: 'readonly',
    condition: {
      type: 'javascript',
      expression: 'fieldValue < formValue.startDate',
    },
  }],
}

// Check multiple form fields
{
  key: 'stateProvince',
  type: 'select',
  value: '',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'javascript',
      expression: 'formValue.country !== "US" && formValue.country !== "CA"',
    },
  }],
}
```

**Safe member access:** Accessing nested properties on `null` or `undefined` returns `undefined` (no errors thrown):

```typescript
{
  type: 'javascript',
  // Safe even when user, profile, or preferences is null/undefined
  expression: 'formValue.user.profile.preferences.notifications === true',
}
```

### custom

Custom condition functions with access to the full evaluation context. Reference a registered function by name (`functionName`) or pass an inline function (`fn`):

```typescript
// Registered function (JSON-serializable config)
{
  type: 'custom',
  functionName: 'isBusinessAccount',
}

// Inline function (code-only)
{
  type: 'custom',
  fn: (ctx) => ctx.formValue.accountType === 'business' && ctx.formValue.hasTeam === true,
}
```

For expression-string conditions, use the [javascript](#javascript) type instead.

#### Function-based forms (registered vs inline)

For logic that doesn't fit cleanly into an expression (Angular service calls, complex predicates, closures over TS enums/constants), use the function form. Two mutually exclusive variants:

- **Registered (`functionName`)**: JSON-serializable; references a function in `customFnConfig.customFunctions`. Use for configs loaded from APIs, OpenAPI, or databases.
- **Inline (`fn`)**: code-only, type-safe; the function reference is captured directly with no registry indirection. NOT JSON-serializable.

```typescript
// Registered — config can travel over the wire
{
  type: 'custom',
  functionName: 'isAdmin',
}

// Inline — code-only, no registration needed
{
  type: 'custom',
  fn: (ctx) => ctx.formValue.role === 'admin',
}
```

TypeScript rejects setting both `fn` and `functionName` at compile time (`?: never` XOR). If a JSON-loaded config sneaks both through at runtime, the library logs a warning once and the inline `fn` wins.

### Field State in Expressions

`javascript` and `custom` expressions have access to two additional variables for querying field interaction state:

- **`fieldState`**: the current field's own state
- **`formFieldState`**: state of any field in the form, by key

#### fieldState

Use `fieldState` to react to the current field's own interaction state:

```typescript
// Lock the field as soon as the user edits it
{
  key: 'accountNumber',
  type: 'input',
  logic: [{
    type: 'readonly',
    condition: {
      type: 'javascript',
      expression: 'fieldState.dirty',
    },
  }],
}
```

**Available properties:**

| Property   | Type      | Description                         |
| ---------- | --------- | ----------------------------------- |
| `touched`  | `boolean` | User has focused and left the field |
| `dirty`    | `boolean` | User has changed the field value    |
| `pristine` | `boolean` | Equivalent to `!dirty`              |
| `valid`    | `boolean` | Field has no validation errors      |
| `invalid`  | `boolean` | Field has validation errors         |
| `pending`  | `boolean` | Async validation is in progress     |
| `hidden`   | `boolean` | Field is currently hidden           |
| `readonly` | `boolean` | Field is currently readonly         |
| `disabled` | `boolean` | Field is currently disabled         |

#### formFieldState

Use `formFieldState` to react to another field's state. Access by field key:

```typescript
// Make a field readonly once a related field has been touched
{
  key: 'billingAddress',
  type: 'input',
  logic: [{
    type: 'readonly',
    condition: {
      type: 'javascript',
      expression: 'formFieldState.shippingAddress.dirty',
    },
  }],
}
```

`formFieldState` has the same properties as `fieldState`, keyed by field name.

**Example (show a confirmation field only after the primary field is dirty):**

```typescript
{
  key: 'confirmEmail',
  type: 'input',
  label: 'Confirm Email',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'javascript',
      expression: '!formFieldState.email.dirty',
    },
  }],
}
```

### http

Evaluate a condition by sending an HTTP request and inspecting the response. The request fires automatically when declared query params change, with built-in debouncing.

```typescript
{
  type: 'http',
  http: {
    url: '/api/permissions',
    queryParams: {
      role: 'formValue.userRole',
    },
  },
  responseExpression: 'response.canEdit',
  pendingValue: false,
}
```

**Use when:** Field visibility or state must be determined server-side (permissions, feature flags, country-specific rules).

**Full example (hide an admin panel based on server permissions):**

```typescript
{
  key: 'adminPanel',
  type: 'input',
  label: 'Admin Panel Access Code',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'http',
      http: {
        url: '/api/permissions',
        queryParams: {
          role: 'formValue.userRole',
        },
      },
      responseExpression: 'response.hideAdminPanel',
      pendingValue: true, // Hide while checking
    },
  }],
}
```

**HTTP condition properties:**

| Property             | Type                | Required | Default      | Description                                                              |
| -------------------- | ------------------- | -------- | ------------ | ------------------------------------------------------------------------ |
| `type`               | `'http'`            | Yes      | (none)       | Identifies this as an HTTP condition                                     |
| `http`               | `HttpRequestConfig` | Yes      | (none)       | Request configuration (see below)                                        |
| `responseExpression` | `string`            | No       | `!!response` | Expression evaluated with `{ response }` in scope. Must return a boolean |
| `pendingValue`       | `boolean`           | No       | `false`      | Value returned while the request is in-flight                            |
| `cacheDurationMs`    | `number`            | No       | `30000`      | How long to cache responses (ms)                                         |
| `debounceMs`         | `number`            | No       | `300`        | Debounce delay before re-sending (ms)                                    |

**`HttpRequestConfig` quick reference:**

| Property                  | Description                                                                         |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `url`                     | Request URL. Use `:key` placeholders for path parameters                            |
| `method`                  | HTTP method. Defaults to `'GET'`                                                    |
| `params`                  | Path parameters. `:key` placeholders in the URL replaced with evaluated expressions |
| `queryParams`             | Key/value map. Values are expressions evaluated against form context                |
| `body`                    | Request body for POST/PUT/PATCH                                                     |
| `evaluateBodyExpressions` | When `true`, top-level `body` string values are evaluated as expressions            |
| `headers`                 | Request headers                                                                     |

**HTTP condition on `required` (server-driven required fields):**

```typescript
{
  key: 'taxId',
  type: 'input',
  logic: [{
    type: 'required',
    condition: {
      type: 'http',
      http: {
        url: '/api/tax-rules',
        queryParams: { country: 'formValue.country' },
      },
      responseExpression: 'response.taxIdRequired',
      pendingValue: false, // Optional while checking
    },
  }],
}
```

### async

Evaluate a condition using a custom async function registered in `customFnConfig.asyncConditions`. Functions receive the full form context and must return a `Promise<boolean>` or `Observable<boolean>`.

```typescript
{
  type: 'async',
  asyncFunctionName: 'checkPermission',
  pendingValue: false,
}
```

**Use when:** Condition logic involves Angular service injection, complex async operations, or anything that `http` conditions cannot express directly.

> **Why `inject()` works here:** `customFnConfig` functions are called within an Angular injection context, so Angular's `inject()` API is available, the same way it works in a constructor or field initializer. Import `inject` from `@angular/core` as usual.

**Registration and usage:**

```typescript
import { inject } from '@angular/core';

const formConfig = {
  customFnConfig: {
    asyncConditions: {
      checkReadonly: (context) => {
        return inject(PermissionsService).canEdit(context.formValue.resourceId as string);
      },
    },
  },

  fields: [
    {
      key: 'salary',
      type: 'input',
      label: 'Salary',
      logic: [
        {
          type: 'readonly',
          condition: {
            type: 'async',
            asyncFunctionName: 'checkReadonly',
            pendingValue: false, // Editable while checking
          },
        },
      ],
    },
  ],
} as const satisfies FormConfig;
```

**Async condition properties:**

| Property            | Type                     | Required | Default | Description                                              |
| ------------------- | ------------------------ | -------- | ------- | -------------------------------------------------------- |
| `type`              | `'async'`                | Yes      | (none)  | Identifies this as an async condition                    |
| `asyncFunctionName` | `string`                 | XOR\*    | (none)  | Name registered in `customFnConfig.asyncConditions`      |
| `asyncFn`           | `AsyncConditionFunction` | XOR\*    | (none)  | Inline async function (code-only, not JSON-serializable) |
| `pendingValue`      | `boolean`                | No       | `false` | Value returned while the function is resolving           |
| `debounceMs`        | `number`                 | No       | `300`   | Debounce delay before re-evaluating (ms)                 |

\* Exactly one of `asyncFunctionName` or `asyncFn` must be set. The two are mutually exclusive at the type level; if both keys appear at runtime (e.g. a JSON config that hand-edited both in), the library logs a warning and the inline `asyncFn` wins.

**Inline `asyncFn` example (code-only):**

```typescript
import { inject } from '@angular/core';

{
  type: 'async',
  asyncFn: async (context) => {
    // Same Angular DI context as registered functions — `inject()` works here.
    return inject(PermissionsService).canEdit(context.formValue.resourceId as string);
  },
  pendingValue: false,
}
```

**See also:** the same XOR pattern applies to [sync](/dynamic-behavior/derivation/values#inline-alternative-fn) and [async derivations](/dynamic-behavior/derivation/async#inline-alternative-asyncfn), and to [validators](/validation/custom-validators#inline-functions-vs-registered-names). See [Configuration](/configuration) for `customFnConfig` setup.

**Choosing `pendingValue`:**

The right `pendingValue` depends on the logic type and desired UX:

| Logic type | `pendingValue: false`   | `pendingValue: true`    |
| ---------- | ----------------------- | ----------------------- |
| `hidden`   | Visible while checking  | Hidden while checking   |
| `required` | Optional while checking | Required while checking |
| `readonly` | Editable while checking | Readonly while checking |
| `disabled` | Enabled while checking  | Disabled while checking |

## All Operators

An empty field value (`null`, `undefined` or `''`) never satisfies the numeric operators (`greater`, `less`, `greaterOrEqual`, `lessOrEqual`) or the string operators (`contains`, `startsWith`, `endsWith`), so an empty number field doesn't count as `>= 0`. `matches` tests an empty value as `''`, so `'^$'` matches it. `0` and `false` are values, not empty. `equals` and `notEquals` compare strictly and are unaffected.

### Equality Operators

#### equals

Exact match comparison.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'status',
  operator: 'equals',
  value: 'active',
}
```

#### notEquals

Not equal to comparison.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'status',
  operator: 'notEquals',
  value: 'archived',
}
```

### Comparison Operators

#### greater

Greater than comparison (numbers/dates).

```typescript
{
  type: 'fieldValue',
  fieldPath: 'age',
  operator: 'greater',
  value: 18,
}
```

#### less

Less than comparison.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'quantity',
  operator: 'less',
  value: 100,
}
```

#### greaterOrEqual

Greater than or equal to.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'age',
  operator: 'greaterOrEqual',
  value: 21,
}
```

#### lessOrEqual

Less than or equal to.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'discount',
  operator: 'lessOrEqual',
  value: 100,
}
```

### String Operators

#### contains

Check if string/array contains value.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'email',
  operator: 'contains',
  value: '@company.com',
}
```

#### startsWith

Check if string starts with value.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'url',
  operator: 'startsWith',
  value: 'https://',
}
```

#### endsWith

Check if string ends with value.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'email',
  operator: 'endsWith',
  value: '.gov',
}
```

#### matches

Regular expression match.

```typescript
{
  type: 'fieldValue',
  fieldPath: 'zipCode',
  operator: 'matches',
  value: '^[0-9]{5}$',
}
```

## Combining Conditions

**Note:** `and`/`or` composites accept only synchronous sub-conditions. Nesting `http` or `async` conditions inside them throws an error; declare async conditions as separate `logic` entries on the field.

An `and` or `or` group with no conditions never fires, so a rule you haven't finished doesn't hide, disable or require the field. Development builds log a warning for empty groups.

### AND Logic

All conditions must be true.

```typescript
{
  type: 'and',
  conditions: [
    {
      type: 'fieldValue',
      fieldPath: 'accountType',
      operator: 'equals',
      value: 'business',
    },
    {
      type: 'fieldValue',
      fieldPath: 'hasTeam',
      operator: 'equals',
      value: true,
    },
    {
      type: 'fieldValue',
      fieldPath: 'teamSize',
      operator: 'greater',
      value: 5,
    },
  ],
}
```

**Use case:** Field required when all conditions are met.

```typescript
{
  key: 'enterpriseFeatures',
  type: 'checkbox',
  label: 'Enable Enterprise Features',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'and',
      conditions: [
        {
          type: 'fieldValue',
          fieldPath: 'accountType',
          operator: 'equals',
          value: 'business',
        },
        {
          type: 'fieldValue',
          fieldPath: 'plan',
          operator: 'equals',
          value: 'enterprise',
        },
      ],
    },
  }],
}
```

### OR Logic

At least one condition must be true.

```typescript
{
  type: 'or',
  conditions: [
    {
      type: 'fieldValue',
      fieldPath: 'role',
      operator: 'equals',
      value: 'admin',
    },
    {
      type: 'fieldValue',
      fieldPath: 'role',
      operator: 'equals',
      value: 'owner',
    },
  ],
}
```

**Use case:** Show field for multiple roles. Hide unless role is `admin` or `owner`.

```typescript
// Hide the panel when role is neither 'admin' nor 'owner'
// (i.e. hidden when notEquals 'admin' AND notEquals 'owner')
{
  key: 'adminPanel',
  type: 'group',
  label: 'Administration',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'and',
      conditions: [
        {
          type: 'fieldValue',
          fieldPath: 'role',
          operator: 'notEquals',
          value: 'admin',
        },
        {
          type: 'fieldValue',
          fieldPath: 'role',
          operator: 'notEquals',
          value: 'owner',
        },
      ],
    },
  }],
}
```

### Nested Logic

Combine AND/OR logic for complex conditions.

```typescript
{
  type: 'and',
  conditions: [
    {
      type: 'fieldValue',
      fieldPath: 'country',
      operator: 'equals',
      value: 'US',
    },
    {
      type: 'or',
      conditions: [
        {
          type: 'fieldValue',
          fieldPath: 'age',
          operator: 'greaterOrEqual',
          value: 21,
        },
        {
          type: 'fieldValue',
          fieldPath: 'hasParentalConsent',
          operator: 'equals',
          value: true,
        },
      ],
    },
  ],
}
```

This means: "Country must be US AND (age >= 21 OR has parental consent)"

## Practical Examples

### Show Field Based on Multiple Conditions

```typescript
{
  key: 'internationalShipping',
  type: 'checkbox',
  label: 'Enable International Shipping',
  logic: [{
    type: 'hidden',
    condition: {
      type: 'or',
      conditions: [
        {
          type: 'fieldValue',
          fieldPath: 'accountType',
          operator: 'equals',
          value: 'free',
        },
        {
          type: 'fieldValue',
          fieldPath: 'verified',
          operator: 'equals',
          value: false,
        },
      ],
    },
  }],
}
```

Hidden for free accounts OR unverified accounts.

### Required Field with Complex Logic

```typescript
{
  key: 'taxExemptionNumber',
  type: 'input',
  value: '',
  label: 'Tax Exemption Number',
  logic: [{
    type: 'required',
    condition: {
      type: 'and',
      conditions: [
        {
          type: 'fieldValue',
          fieldPath: 'accountType',
          operator: 'equals',
          value: 'business',
        },
        {
          type: 'fieldValue',
          fieldPath: 'claimsTaxExemption',
          operator: 'equals',
          value: true,
        },
        {
          type: 'or',
          conditions: [
            {
              type: 'fieldValue',
              fieldPath: 'country',
              operator: 'equals',
              value: 'US',
            },
            {
              type: 'fieldValue',
              fieldPath: 'country',
              operator: 'equals',
              value: 'CA',
            },
          ],
        },
      ],
    },
  }],
}
```

### Dynamic Read-Only Based on Status

```typescript
{
  key: 'orderItems',
  type: 'group',
  label: 'Order Items',
  logic: [{
    type: 'readonly',
    condition: {
      type: 'or',
      conditions: [
        {
          type: 'fieldValue',
          fieldPath: 'orderStatus',
          operator: 'equals',
          value: 'shipped',
        },
        {
          type: 'fieldValue',
          fieldPath: 'orderStatus',
          operator: 'equals',
          value: 'delivered',
        },
        {
          type: 'fieldValue',
          fieldPath: 'orderStatus',
          operator: 'equals',
          value: 'cancelled',
        },
      ],
    },
  }],
}
```

Order items become read-only once order is shipped, delivered, or cancelled.

## Best Practices

**Keep conditions readable:**

```typescript
// ✅ Good - Easy to understand
{
  type: 'fieldValue',
  fieldPath: 'accountType',
  operator: 'equals',
  value: 'business',
}

// ❌ Avoid - Hard to maintain
{
  type: 'javascript',
  expression: 'formValue.accountType === "business" && formValue.country !== null && formValue.hasTeam',
}
```

## ConditionalExpression Interface

`ConditionalExpression` is a discriminated union of all expression types:

```typescript
// Sync expressions
type ConditionalExpression =
  | { type: 'fieldValue'; fieldPath: string; operator: Operator; value: unknown }
  | { type: 'javascript'; expression: string }
  | { type: 'custom'; functionName: string } // Registered (XOR with fn)
  | { type: 'custom'; fn: CustomFunction } // Inline (XOR with functionName)
  | { type: 'and'; conditions: ConditionalExpression[] }
  | { type: 'or'; conditions: ConditionalExpression[] }
  // Async expressions
  | HttpCondition
  | AsyncCondition;

type Operator =
  'equals' | 'notEquals' | 'greater' | 'less' | 'greaterOrEqual' | 'lessOrEqual' | 'contains' | 'startsWith' | 'endsWith' | 'matches';

interface HttpCondition {
  type: 'http';
  http: HttpRequestConfig;
  responseExpression?: string; // Evaluated with { response }. Defaults to !!response
  pendingValue?: boolean; // Default: false
  cacheDurationMs?: number; // Default: 30000
  debounceMs?: number; // Default: 300
}

// AsyncCondition is a discriminated XOR — exactly one of asyncFunctionName / asyncFn must be set.
type AsyncCondition =
  | {
      type: 'async';
      asyncFunctionName: string;
      pendingValue?: boolean; // Default: false
      debounceMs?: number; // Default: 300
    }
  | {
      type: 'async';
      asyncFn: AsyncConditionFunction; // Inline (code-only, not JSON-serializable)
      pendingValue?: boolean;
      debounceMs?: number;
    };
```

**Expression types summary:**

| Type         | Sync/Async | Key properties                         | Purpose                                                               |
| ------------ | ---------- | -------------------------------------- | --------------------------------------------------------------------- |
| `fieldValue` | Sync       | `fieldPath`, `operator`, `value`       | Compare a specific field's value                                      |
| `javascript` | Sync       | `expression`                           | Custom JS with `fieldValue`/`formValue`/`fieldState`/`formFieldState` |
| `custom`     | Sync       | `functionName` \| `fn` (XOR)           | Registered or inline custom function                                  |
| `and`/`or`   | Sync       | `conditions`                           | Combine multiple conditions                                           |
| `http`       | Async      | `http`, `responseExpression`           | Server-driven condition via HTTP request                              |
| `async`      | Async      | `asyncFunctionName` \| `asyncFn` (XOR) | Registered or inline async function                                   |

## Common Patterns

### Show/Hide Field Pattern

```typescript
logic: [
  {
    type: 'hidden',
    condition: {/* when to hide */},
  },
];
```

### Conditional Required Pattern

```typescript
logic: [
  {
    type: 'hidden',
    condition: {/* when to hide */},
  },
  {
    type: 'required',
    condition: {/* when to require */},
  },
];
```

### Multiple Conditions Pattern

```typescript
logic: [
  {
    type: 'hidden',
    condition: {
      type: 'and', // or 'or'
      conditions: [{/* condition 1 */}, {/* condition 2 */}],
    },
  },
];
```

## External Data in Conditions

Access external application state (user roles, permissions, feature flags) in conditions using `externalData`:

```typescript
const config = {
  externalData: {
    userRole: computed(() => authService.role()),
    featureFlags: computed(() => ({
      advancedMode: featureService.isAdvanced(),
    })),
  },
  fields: [
    {
      key: 'adminNotes',
      type: 'textarea',
      label: 'Admin Notes',
      logic: [
        {
          type: 'hidden',
          condition: {
            type: 'javascript',
            expression: "externalData.userRole !== 'admin'",
          },
        },
      ],
    },
    {
      key: 'advancedSettings',
      type: 'input',
      label: 'Advanced Settings',
      logic: [
        {
          type: 'hidden',
          condition: {
            type: 'javascript',
            expression: 'externalData.featureFlags.advancedMode !== true',
          },
        },
      ],
    },
  ],
} as const satisfies FormConfig;
```

**Key points:**

- Each property in `externalData` must be a Signal (`signal()` or `computed()`)
- Changes to external signals automatically re-evaluate conditions
- Access values via `externalData.propertyName` in JavaScript expressions

## Related

- **[Value Derivation](/dynamic-behavior/derivation)**: Computed field values
- **[Async Derivation](/dynamic-behavior/derivation/async)**: HTTP and async function derivations, stopOnUserOverride
- **[Validation](/validation/basics)**: Conditional validation
- **[Custom Validators](/validation/custom-validators)**: Async and HTTP validators
- **[Type Safety](/recipes/type-safety)**: TypeScript integration
- **[Examples](/examples)**: Real-world form patterns
