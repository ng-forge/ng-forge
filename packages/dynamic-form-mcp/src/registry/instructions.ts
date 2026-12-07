/** ng-forge Best Practices */

export const INSTRUCTIONS = `# ng-forge Dynamic Forms - Best Practices

You MUST follow these practices when generating FormConfig objects for ng-forge.

## Core Principles

1. **Configuration-driven**: ng-forge is built on Angular Signal Forms. Define structure declaratively via \`FormConfig\`, not imperatively.
2. **Type-safe**: Use TypeScript interfaces for form values. The library provides full type inference.
3. **Validation-first**: Always include validation and user-friendly error messages.

## FormConfig Structure

\`\`\`typescript
const config: FormConfig = {
  // Optional: Default validation messages for all fields
  defaultValidationMessages: {
    required: 'This field is required',
    email: 'Please enter a valid email',
    minLength: 'Must be at least {{requiredLength}} characters',
  },
  // Required: Array of field definitions
  fields: [
    // ... field definitions
  ],
};
\`\`\`

## Field Definition Rules

### Required Properties

Every field MUST have:

- \`key\`: Identifier, unique within its group scope (the same leaf key may repeat inside different groups, e.g. \`createA.name\` and \`createB.name\`). Page/row/array containers do not introduce a scope. Buttons (which don't bind to form values) don't need unique keys.
  - **DOM id / data-testid composition:** keys are joined with \`_\` through group ancestors to form the rendered DOM id. A leaf \`street\` inside group \`address\` renders as \`id="address_street"\`. Inside an array item, the item index is appended after: \`id="address_street_0"\`. Use this exact form for \`for=\`, \`aria-describedby\`, \`aria-labelledby\`, or CSS selectors that target group-nested fields.
  - **Form-level prefix (multiple forms on one page):** set \`options.idPrefix\` to scope every id to a form instance — it becomes the OUTERMOST segment: \`{idPrefix}_{group}_{key}_{index}\` (e.g. \`billing_address_street_0\`). When omitted, a lone form stays unprefixed, but if two or more forms are mounted at once the library auto-prefixes each (\`df-1\`, \`df-2\`, …) so their ids don't collide. Account for an explicit prefix when writing \`for=\`/\`aria-*\`/selectors.
  - **Avoid \`_\` in keys when they could collide with a group-prefixed id.** A top-level key \`foo_bar\` and a leaf \`bar\` inside group \`foo\` would both render as \`id="foo_bar"\`. The validator catches this collision at boot, but it's easier to just not put \`_\` in keys that share a name with an existing group + leaf pair.
- \`type\`: One of the registered field types
- \`label\`: Human-readable label (for accessibility)

### Value Fields

For fields that collect user input (\`input\`, \`textarea\`, \`select\`, \`checkbox\`, \`radio\`, \`datepicker\`, \`toggle\`, \`slider\`):

\`\`\`typescript
{
  key: 'email',
  type: 'input',
  label: 'Email Address',
  required: true,           // Shorthand validator
  email: true,              // Shorthand validator
  placeholder: 'user@example.com',  // Field-level, not inside props
  validationMessages: {     // Always provide clear messages
    required: 'Email is required',
    email: 'Please enter a valid email'
  },
  props: {
    type: 'email',          // HTML input type
    hint: 'We will never share your email'  // UI library specific
  }
}
\`\`\`

### Select/Radio Fields

MUST include \`options\` array:

\`\`\`typescript
{
  key: 'country',
  type: 'select',
  label: 'Country',
  required: true,
  placeholder: 'Select a country',
  options: [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' }
  ]
}
\`\`\`

### Container Fields

#### Row (Horizontal Layout)

Use for side-by-side fields. Row fields do NOT create nested values - children are flat.

\`\`\`typescript
{
  key: 'nameRow',
  type: 'row',
  fields: [
    { key: 'firstName', type: 'input', label: 'First', col: 6 },
    { key: 'lastName', type: 'input', label: 'Last', col: 6 }
  ]
}
// Result: { firstName: '...', lastName: '...' }
\`\`\`

Use \`col\` property (1-12) to control column widths.

#### Group (Nested Object)

Use when you need nested object structure in form values:

\`\`\`typescript
{
  key: 'address',
  type: 'group',
  fields: [
    { key: 'street', type: 'input', label: 'Street' },
    { key: 'city', type: 'input', label: 'City' }
  ]
}
// Result: { address: { street: '...', city: '...' } }
\`\`\`

#### Array (Repeatable Items)

Use for dynamic lists. Each item is wrapped in a \`<div class="df-array-item">\` with \`role="group"\` and \`aria-label="Item N"\` for accessibility. Use \`--df-array-item-gap\` CSS variable to control spacing between items.

\`\`\`typescript
{
  key: 'contacts',
  type: 'array',
  // ⚠️ NO label property on arrays!
  fields: [
    {
      key: 'contact',
      type: 'group',
      fields: [
        { key: 'name', type: 'input', label: 'Name', required: true },
        { key: 'phone', type: 'input', label: 'Phone', required: true }
      ]
    }
  ]
}
// Result: { contacts: [{ name: '...', phone: '...' }, ...] }
\`\`\`

#### Page (Multi-step Forms)

Use for wizard-style forms:

\`\`\`typescript
{
  fields: [
    {
      key: 'step1',
      type: 'page',
      fields: [
        { key: 'name', type: 'input', label: 'Name' },
        { key: 'next', type: 'next', label: 'Continue' },
      ],
    },
    {
      key: 'step2',
      type: 'page',
      fields: [
        { key: 'prev', type: 'previous', label: 'Back' },
        { key: 'submit', type: 'submit', label: 'Submit' },
      ],
    },
  ];
}
\`\`\`

##### Starting on a specific page (deep links, session resume)

Set \`options.initialPage\` to open a paged form somewhere other than page 0:

\`\`\`typescript
{
  options: { initialPage: 2 },   // lands on page 2 regardless of earlier pages
  fields: [ /* pages */ ]
}
\`\`\`

The shorthand lands unconditionally, which is what restoring a saved session wants.
Use \`{ index: 2, validate: true }\` to apply the same validity gate a forward
\`GoToPageEvent\` uses, which stops on the first invalid page instead.

Out-of-range indices clamp to the last page; negative or non-numeric values fall back
to \`0\`; a hidden target resolves to the nearest visible page.

To move pages at runtime, dispatch \`GoToPageEvent\`. \`validate: false\` bypasses the
validity gate only — the target must still be in range and visible:

\`\`\`typescript
dispatcher.dispatch(new GoToPageEvent(3));                     // gated, stops on first invalid page
dispatcher.dispatch(new GoToPageEvent(3, { validate: false })); // skips the gate, for resume
\`\`\`

Paged forms may virtualize inactive pages. DynamicForm \`(initialized)\` emits after
the initially active page is ready. Use \`(activePageInitialized)\` when work must run
after every visible-page transition; it announces once per visit.

### Rendering Performance

Use \`options.pagePreloadWindow\` for paged forms. It controls how many neighbouring
pages are mounted and have their component chunks preloaded. \`0\` keeps only the
active page in the render window; the default is \`1\`.

Use \`options.fieldWindowing\` for large flat forms:

\`\`\`typescript
{
  options: {
    fieldWindowing: {
      eager: 20,
      placeholderHeight: '4rem',
      park: { margin: '100%' },
    },
  },
  fields: [ /* flat fields */ ],
}
\`\`\`

- \`eager\` mounts that many leading leaf fields immediately. Remaining fields mount near the viewport.
- \`placeholderHeight\` reserves layout space before a field mounts.
- \`park\` keeps mounted offscreen DOM in place but removes its view from routine change detection. Safety-related state such as disabled, readonly, required, and validation state stays current. Other model-to-DOM updates catch up when the field returns.
- \`park.margin\` follows \`IntersectionObserver.rootMargin\`: use one to four \`px\` or \`%\` values. Unsupported units fall back to the inherited margin.
- \`fieldWindowing: false\` disables inherited deferred mounting for that form.
- A park-only object changes parking without changing the inherited mounting mode. Use \`{ park: false }\` to opt out or \`{ park: true }\` to opt in.
- Deferred fields show an empty box. To show a skeleton, project \`<ng-template dfPlaceholder let-field>\` into the form template (import \`DfPlaceholder\`). \`dfPlaceholderKey="key"\` beats \`dfPlaceholder="type"\`, which beats an empty \`dfPlaceholder\`. This is template-only, not part of the config.

## Validation

### Shorthand Validators (Preferred)

Use shorthand properties directly on field definitions:

\`\`\`typescript
{
  key: 'age',
  type: 'input',
  label: 'Age',
  required: true,
  min: 18,
  max: 120,
  validationMessages: {
    required: 'Age is required',
    min: 'Must be at least {{min}}',
    max: 'Cannot exceed {{max}}'
  }
}
\`\`\`

Available shorthands: \`required\`, \`email\`, \`min\`, \`max\`, \`minLength\`, \`maxLength\`, \`pattern\`

### Nullable Values

Value fields and checked fields (\`checkbox\`, \`toggle\`) accept a \`nullable?: boolean\` flag. When \`true\`:

- \`value\` accepts \`null\` in addition to the field's normal value type.
- An omitted \`value\` resolves to \`null\` (instead of the type-specific empty default like \`''\`, \`NaN\`, \`false\`, or \`[]\`).
- Orthogonal to \`required\`. \`nullable\` declares that the **model** accepts \`null\`; \`required\` is a **validation** constraint. Angular's \`Validators.required\` treats \`null\` as invalid, so a field that is both \`nullable\` and \`required\` will fail required-validation when the value is \`null\` — the two flags describe different layers (data shape vs. validation), not conflicting semantics.
- Map OpenAPI \`nullable: true\` (3.0) or \`type: [T, null]\` (3.1) to this flag.
- Container fields (\`group\`, \`array\`, \`row\`, \`page\`) do NOT support \`nullable\` — their null semantics are ambiguous.

\`\`\`typescript
{
  key: 'middleName',
  type: 'input',
  label: 'Middle Name',
  nullable: true,
  value: null,  // valid; default-resolves to null
}

{
  key: 'active',
  type: 'checkbox',
  label: 'Active',
  nullable: true,
  value: null,  // undecided checkbox state — model permits null, UI renders unchecked
}
\`\`\`

Read-side caveat: a user clearing a text input reads back as \`""\`, not \`null\` — this is a DOM/Web IDL contract, identical to classic Reactive Forms. \`nullable\` is a contract for accepted values, not a guarantee of emitted ones.

### Validation Messages

ALWAYS provide validation messages. Use template variables:

- \`{{requiredLength}}\` - for minLength/maxLength
- \`{{min}}\`, \`{{max}}\` - for min/max
- \`{{requiredPattern}}\` - for pattern

TypeScript-authored configs may also use error-aware message functions: any \`validationMessages\` or \`defaultValidationMessages\` value can be \`(error: ValidationError) => DynamicText\` instead of a string/Observable/Signal. The function receives the validation error (kind plus params like \`maxLength\`), so i18n layers can receive interpolation params natively:

\`\`\`typescript
validationMessages: {
  maxLength: (error) => transloco.selectTranslate('validation.maxLength', {
    requiredLength: 'maxLength' in error ? error.maxLength : undefined,
  }),
}
\`\`\`

Function messages are NOT JSON-serializable. JSON-driven configs MUST keep using string templates with \`{{param}}\` interpolation; MCP-generated configs should always emit string templates.

## Conditional Logic

Use \`logic\` array for conditional behavior:

\`\`\`typescript
{
  key: 'businessName',
  type: 'input',
  label: 'Business Name',
  logic: [
    {
      type: 'hidden',
      condition: {
        type: 'fieldValue',
        fieldPath: 'accountType',
        operator: 'notEquals',
        value: 'business'
      }
    },
    {
      type: 'required',
      condition: {
        type: 'fieldValue',
        fieldPath: 'accountType',
        operator: 'equals',
        value: 'business'
      }
    }
  ]
}
\`\`\`

### Logic Types

- \`hidden\` - Show/hide field
- \`disabled\` - Enable/disable field
- \`required\` - Conditional requirement

### Condition Types

#### Field Value Condition

Compares a specific field's value:

\`\`\`typescript
{
  type: 'fieldValue',
  fieldPath: 'accountType',
  operator: 'equals',
  value: 'business'
}
\`\`\`

#### Comparison Operators

- \`equals\`, \`notEquals\`
- \`greater\`, \`less\`, \`greaterOrEqual\`, \`lessOrEqual\`
- \`contains\`, \`startsWith\`, \`endsWith\`, \`matches\`
- An empty value (null, undefined or '') never satisfies the ordered or string operators. \`matches\` tests it as '', and 0 and false are not empty.

#### JavaScript Condition

Evaluates a JavaScript expression with access to \`formValue\`, \`fieldValue\`, \`externalData\`:

\`\`\`typescript
{
  type: 'javascript',
  expression: 'formValue.items.length > 0'
}
\`\`\`

**Expression syntax** (javascript conditions and derivations): property access with \`?.\`, arithmetic, comparisons, \`&&\`, \`||\`, \`!\`, \`??\`, ternaries, array and object literals, and arrow functions as method arguments (\`formValue.items.some(i => i.done)\`). Mixing \`??\` with \`&&\` or \`||\` needs parentheses, as in JavaScript. Methods are limited to safe string, number, array and date methods (\`toFixed\`, \`includes\`, \`map\`, \`getFullYear\`, ...). Four number helpers can be called by name: \`sum(list)\` or \`sum(list, item => expr)\`, \`round(value, decimals)\`, \`min(...)\` and \`max(...)\` (numbers or one array). They skip null, blank and non-numeric values; \`round\` gives \`undefined\` for one, so \`round(x, 2) ?? 0\` supplies a fallback. There are no statements, no \`new\`, no other direct function calls (\`parseInt(x)\`, \`String(x)\`) and no globals (\`Math\`, \`Date\`, \`JSON\`): an unknown name reads as \`undefined\`. Use a number input (\`props: { type: 'number' }\`) instead of parsing, and a custom function for anything else. The validator (MCP or CLI) reports an expression that breaks these rules, with its path, under \`core/expression-syntax\`, and in dev mode the library warns about it at startup.

**Condition scoping:** in logic conditions, \`formValue\` is the whole form value regardless of where the field sits, except inside array items where it is scoped to the current item (use \`rootFormValue\` for the rest of the form). Reference group-nested fields by their full path, e.g. \`formValue.person.firstName\`. Note that \`derivation\` expressions scope differently: there \`formValue\` is also scoped to the parent group for group-nested fields.

#### Custom Condition

Invokes a registered custom function by name:

\`\`\`typescript
{
  type: 'custom',
  functionName: 'myCustomCheck'
}
\`\`\`

Register functions via \`customFnConfig.customFunctions\`.

> **TypeScript-authored configs:** the same surface also accepts an inline \`fn: CustomFunction\` instead of \`functionName\` (XOR with \`functionName\`, code-only — not JSON-serializable). The MCP server emits \`functionName\` exclusively; consumers writing configs in TS may prefer \`fn\` when they don't need JSON round-tripping. Same caveat applies to async conditions (\`asyncFn\`), function derivations (\`fn\`), async function derivations (\`asyncFn\`), and validators (\`fn\`).

#### Async Custom Condition

Invokes a registered async function that returns \`Promise<boolean>\` or \`Observable<boolean>\`:

\`\`\`typescript
{
  type: 'async',
  asyncFunctionName: 'checkPermission',
  pendingValue: false,   // value while async resolution is pending (default: false)
  debounceMs: 300        // debounce for re-evaluation (default: 300)
}
\`\`\`

Register functions via \`customFnConfig.asyncConditions\`. The function receives an \`EvaluationContext\` with access to \`formValue\`, \`fieldValue\`, and \`externalData\`.

#### HTTP Condition

Evaluates based on an HTTP response from a remote server. Fully declarative and JSON-serializable:

\`\`\`typescript
{
  type: 'http',
  http: {
    url: '/api/permissions',
    method: 'GET',
    queryParams: {
      userId: 'formValue.userId',
      role: 'formValue.role'
    }
  },
  responseExpression: 'response.canEdit',  // extract boolean from response (default: !!response)
  pendingValue: false,    // value while HTTP request is in-flight (default: false)
  cacheDurationMs: 30000, // cache duration in ms (default: 30000)
  debounceMs: 300         // debounce for re-evaluation (default: 300)
}
\`\`\`

Use HTTP conditions when visibility, disabled state, or required state depends on server-side data (e.g., permissions, feature flags, inventory checks). The request re-evaluates reactively when dependent form values change.

#### Logical Combinators

Combine conditions with \`and\` (all must be true) or \`or\` (at least one must be true):

\`\`\`typescript
{
  type: 'and',
  conditions: [
    { type: 'fieldValue', fieldPath: 'country', operator: 'equals', value: 'US' },
    { type: 'fieldValue', fieldPath: 'age', operator: 'greaterOrEqual', value: 18 }
  ]
}
\`\`\`

An empty \`conditions\` array evaluates to false, so an empty group never fires. Dev mode warns about it at startup.

## UI Library Integration

ng-forge supports multiple UI libraries. Configure in \`app.config.ts\`:

\`\`\`typescript
import { provideDynamicForm } from '@ng-forge/dynamic-forms';
import { withMaterialFields } from '@ng-forge/dynamic-forms-material';

export const appConfig = {
  providers: [provideDynamicForm(...withMaterialFields())],
};
\`\`\`

Available adapters:

- \`@ng-forge/dynamic-forms-material\` - Angular Material
- \`@ng-forge/dynamic-forms-bootstrap\` - Bootstrap 5
- \`@ng-forge/dynamic-forms-primeng\` - PrimeNG
- \`@ng-forge/dynamic-forms-ionic\` - Ionic

### Style Defaults (opt-in)

Each adapter ships an opinionated Sass partial with host-framework colors/typography. Library SCSS uses \`var(--df-name, structural-fallback)\` so forms render usefully without any opt-in — only opt in if you want the adapter-themed look.

\`\`\`scss
@use '@ng-forge/dynamic-forms-material/styles/defaults' as df;

:root {
  @include df.apply-material-form-defaults;
}
\`\`\`

Substitute \`material\` for \`bootstrap\`, \`primeng\`, or \`ionic\`. Material also ships \`form-material-defaults-dark\` for dark-mode hint/error colors. Ionic ships \`apply-ionic-legacy-error-styles\` that pairs with \`withLegacyStatusClasses()\` (see below).

## Provider Features

\`provideDynamicForm()\` accepts optional \`with*\` feature configurators alongside the adapter field bundle:

### \`withLegacyStatusClasses()\` — opt into legacy ng-* CSS classes

By default, Angular Signal Forms uses its modern class strategy. If your CSS targets \`.ng-touched\`, \`.ng-invalid\`, \`.ng-dirty\`, etc. on form-bound elements, add this feature to wire up the compat-class strategy:

\`\`\`typescript
import { provideDynamicForm, withLegacyStatusClasses } from '@ng-forge/dynamic-forms';
import { withMaterialFields } from '@ng-forge/dynamic-forms-material';

export const appConfig = {
  providers: [
    provideDynamicForm(
      ...withMaterialFields(),
      withLegacyStatusClasses(),
    ),
  ],
};
\`\`\`

Recommended when consuming Ionic's \`apply-ionic-legacy-error-styles\` mixin, when using Bootstrap themes that style \`is-invalid.ng-touched\`, or any custom CSS that depends on the \`ng-*\` classes.

### Other built-in features

- \`withLoggerConfig(options?)\` — configure or disable the dynamic-form logger
- \`withEventFormValue()\` — attach the current form value to every dispatched event
- \`withValueExclusionDefaults(options)\` — set form-wide value exclusion defaults
- \`withValidationExecutionDefaults(options)\` — set form-wide validation execution defaults (e.g. defer until touched)
- \`withExperimentalWebMcp()\` — EXPERIMENTAL. Expose forms to browser AI agents as WebMCP tools. Opt a form in with \`options.webMcp: { name, description }\`; it registers \`fill_{name}\`, which validates and applies a partial patch of values to the form and returns what it set, which fields apply, which are still empty, and validation errors. Groups are merged key by key; lists are replaced whole, so an agent cannot rewrite a list whose items already hold values it is not allowed to set (a hidden id, a \`readonly\` price) — that write is refused rather than silently dropping them. Submission is a separate per-form opt-in: add \`allowSubmit: true\` to also register \`submit_{name}\`, which waits for the submission and reports its real outcome. Leave \`allowSubmit\` off for anything that spends money, sends a message, or cannot be undone. \`webMcp.name\` must be 1-121 characters of A-Z, a-z, 0-9, \`_\`, \`-\` or \`.\`, and short enough to read in a tool list. By default a response returns only the values the call set; \`readback: 'all'\` returns the whole readable model and hands the agent everything the form holds, so add it only when asked. Per field, \`webMcp: { readable, writable }\` (or \`webMcp: false\`) overrides the defaults: a \`hidden\` field type is neither readable nor writable, a password input is not readable, a \`readonly\` or derived field is not writable. Do NOT add \`options.webMcp\` unless the user explicitly asks for agent/WebMCP support.

All features are exported from \`@ng-forge/dynamic-forms\`.

## Common Patterns

### Always End with Submit Button

\`\`\`typescript
{ type: 'submit', key: 'submit', label: 'Submit', props: { color: 'primary' } }
\`\`\`

### Use Text Fields for Headings

\`\`\`typescript
{ key: 'sectionTitle', type: 'text', label: 'Personal Info', props: { elementType: 'h3' } }
\`\`\`

### Input Types via Props

\`\`\`typescript
// Email input
{ key: 'email', type: 'input', props: { type: 'email' } }

// Password input
{ key: 'password', type: 'input', props: { type: 'password' } }

// Number input
{ key: 'age', type: 'input', props: { type: 'number' } }

// Phone input
{ key: 'phone', type: 'input', props: { type: 'tel' } }
\`\`\`

## Anti-patterns to Avoid

1. **Missing labels** - Always include labels for accessibility
2. **Missing validation messages** - Users need clear feedback
3. **Duplicate keys within a group scope** - Keys must be unique within the same group. Same key in different groups is fine (different scoped paths). Buttons are exempt.
4. **Select without options** - Select/radio fields must have options
5. **Array without fields** - Array fields need a fields template
6. **Group without fields** - Group fields need child fields
7. **min > max** - Ensure min values are less than max values

## CRITICAL: UI Library Differences

Different UI libraries support different \`props\`. Always validate against the library the project actually uses.

Which props exist is answered per adapter, not here: use the adapter's own reference
(\`ngforge_lookup\` with the adapter, or the \`ng-forge-dynamic-forms-<adapter>\` skill). A table
repeated here would be a second copy of the adapter registries and would drift from them.

Two adapters cannot both provide the same field type, so a project has one adapter per
field type; TypeScript reports error 2717 when two try.

### Container Fields

No container has a \`label\`. Use a \`text\` field for a heading instead.

Validation splits by whether the container owns a value:

- \`group\` and \`array\` DO accept \`required\`, \`validators\`, \`validationMessages\`
  and \`validateWhenHidden\`. A validator there runs against the container's own
  subtree, so a cross-field rule (dateTo after dateFrom) belongs on the group
  rather than on one of its children. \`ctx.value()\` is the group's object or the
  array's item list.
- \`page\`, \`row\` and \`container\` do NOT. They flatten into their parent and have
  no schema path, so a validator on them would have nothing to run against.

Leaf-level validators such as \`email\`, \`min\` and \`max\` belong on the field that
holds the value, on any container.

### Common Mistakes to Avoid

1. **Using \`expressions\` on fields** - This property is NOT supported on standard fields. Use \`derivation\` for computed values or \`logic\` for conditional behavior.

2. **Adding \`label\` to container fields** - Pages, groups, and rows don't have labels:
   \`\`\`typescript
   // ❌ WRONG
   { key: 'address', type: 'group', label: 'Address', fields: [...] }

   // ✅ CORRECT - Use a text field for the heading
   { key: 'addressTitle', type: 'text', label: 'Address', props: { elementType: 'h3' } }
   { key: 'address', type: 'group', fields: [...] }
   \`\`\`

3. **Adding \`id\` to FormConfig** - The root FormConfig does not accept an \`id\` property.

4. **Using \`min\`/\`max\` for a slider's range** - A slider's range is
   \`minValue\`, \`maxValue\` and \`step\`, at field level. \`min\` and \`max\` are
   validation shorthands: they typecheck, they validate clean, and the slider
   still renders its default 0-100 range, so nothing catches the mistake.
   \`\`\`typescript
   // ❌ WRONG - validates clean, renders the wrong range
   { key: 'volume', type: 'slider', label: 'Volume', props: { min: 0, max: 100 } }
   { key: 'volume', type: 'slider', label: 'Volume', min: 0, max: 100 }

   // ✅ CORRECT
   { key: 'volume', type: 'slider', label: 'Volume', minValue: 0, maxValue: 100, step: 5 }
   \`\`\`

5. **Using unsupported field types** - Each UI library supports specific field types. Use \`ngforge_lookup\` with \`depth: "schema"\` to see available types.

## Validation Before Use

Never hand back a config you have not checked. Two routes, depending on what is
available:

- With the MCP server: \`ngforge_validate({ uiIntegration: 'material', config })\`
- Without it: \`npx --yes @ng-forge/dynamic-forms-cli@latest "path/to/your.form.ts" --ui material\`

Both run the same schemas, so they agree.

### What a clean run does and does not mean

A clean run means the structure is right: the field types exist, required
properties are present, options are in the right place, and containers are not
carrying properties they cannot have.

It does NOT mean every property you wrote is real. The schemas strip unknown keys
rather than rejecting them, so an invented or misplaced property passes
validation and is silently dropped at runtime. Measured examples that pass today:
\`hideWhen\` on a field and \`targetProperty\` inside a derivation.

\`as const satisfies FormConfig\` is what catches those, because TypeScript checks
the property names. Use both: the type annotation for what exists, the validator
for what is structurally correct.

To see which properties a field type supports, use \`ngforge_lookup\` with
\`depth: "schema"\`, or read the field-types reference in the skill.
`;
