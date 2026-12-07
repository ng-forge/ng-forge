/** Field Type Registry Data */

import type { FieldTypeInfo } from './index.js';

export const FIELD_TYPES: FieldTypeInfo[] = [
  {
    type: 'input',
    category: 'value',
    description: 'Text-based input field with HTML5 type support (text, email, password, number, tel, url)',
    valueType: 'string | number',
    baseInterface: 'BaseValueField',
    props: {
      type: {
        name: 'type',
        type: "'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'",
        description: 'HTML input type',
        required: false,
        default: 'text',
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'email',
  type: 'input',
  label: 'Email Address',
  required: true,
  email: true,
  placeholder: 'user@example.com',
  props: { type: 'email' }
}`,
    minimalExample: `{ key: 'name', type: 'input', label: 'Name' }`,
  },
  {
    type: 'textarea',
    category: 'value',
    description: 'Multi-line text input field for longer content',
    valueType: 'string',
    baseInterface: 'BaseValueField',
    props: {
      rows: {
        name: 'rows',
        type: 'number',
        description: 'Number of visible text lines',
        required: false,
        default: 3,
      },
      cols: {
        name: 'cols',
        type: 'number',
        description: 'Number of visible columns',
        required: false,
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'description',
  type: 'textarea',
  label: 'Description',
  placeholder: 'Enter description...',
  maxLength: 500,
  props: { rows: 5 }
}`,
    minimalExample: `{ key: 'bio', type: 'textarea', label: 'Bio' }`,
  },
  {
    type: 'select',
    category: 'value',
    description: 'Dropdown selection field with single or multiple selection',
    valueType: 'T | T[]',
    baseInterface: 'BaseValueField',
    props: {
      options: {
        name: 'options',
        type: 'FieldOption[]',
        description: 'Array of selectable options with label and value. IMPORTANT: options goes at FIELD level, NOT inside props',
        required: true,
      },
      multiple: {
        name: 'multiple',
        type: 'boolean',
        description: 'Allow multiple selections. The value becomes an array of the selected values',
        required: false,
        default: false,
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'country',
  type: 'select',
  label: 'Country',
  required: true,
  options: [
    { label: 'United States', value: 'us' },
    { label: 'Canada', value: 'ca' }
  ]
}`,
    minimalExample: `{ key: 'status', type: 'select', label: 'Status', options: [{ label: 'Active', value: 'active' }] }`,
  },
  {
    type: 'checkbox',
    category: 'value',
    description: 'Boolean toggle checkbox field',
    valueType: 'boolean',
    baseInterface: 'BaseCheckedField',
    props: {},
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'acceptTerms',
  type: 'checkbox',
  label: 'I accept the terms and conditions',
  required: true
}`,
    minimalExample: `{ key: 'agree', type: 'checkbox', label: 'I agree' }`,
  },
  {
    type: 'multi-checkbox',
    category: 'value',
    description: 'Multiple checkbox group for selecting multiple values from options',
    valueType: 'T[]',
    baseInterface: 'BaseValueField',
    props: {
      options: {
        name: 'options',
        type: 'FieldOption[]',
        description: 'Array of selectable options. IMPORTANT: options goes at FIELD level, NOT inside props',
        required: true,
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'interests',
  type: 'multi-checkbox',
  label: 'Select your interests',
  options: [
    { label: 'Sports', value: 'sports' },
    { label: 'Music', value: 'music' },
    { label: 'Art', value: 'art' },
    { label: 'Technology', value: 'tech' }
  ]
}`,
    minimalExample: `{ key: 'tags', type: 'multi-checkbox', label: 'Tags', options: [{ label: 'A', value: 'a' }] }`,
  },
  {
    type: 'radio',
    category: 'value',
    description: 'Radio button group for single selection from options',
    valueType: 'T',
    baseInterface: 'BaseValueField',
    props: {
      options: {
        name: 'options',
        type: 'FieldOption[]',
        description: 'Array of selectable options. IMPORTANT: options goes at FIELD level, NOT inside props',
        required: true,
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'gender',
  type: 'radio',
  label: 'Gender',
  options: [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Other', value: 'other' }
  ]
}`,
    minimalExample: `{ key: 'choice', type: 'radio', label: 'Choice', options: [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }] }`,
  },
  {
    type: 'datepicker',
    category: 'value',
    description: 'Date selection field with calendar picker',
    valueType: 'Date | string',
    baseInterface: 'BaseValueField',
    props: {
      minDate: {
        name: 'minDate',
        type: 'Date | string',
        description: 'Minimum selectable date',
        required: false,
      },
      maxDate: {
        name: 'maxDate',
        type: 'Date | string',
        description: 'Maximum selectable date',
        required: false,
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'birthDate',
  type: 'datepicker',
  label: 'Date of Birth',
  required: true,
  props: { maxDate: new Date() }
}`,
    minimalExample: `{ key: 'date', type: 'datepicker', label: 'Date' }`,
  },
  {
    type: 'toggle',
    category: 'value',
    description: 'Switch/toggle control for boolean values',
    valueType: 'boolean',
    baseInterface: 'BaseCheckedField',
    props: {},
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'notifications',
  type: 'toggle',
  label: 'Enable notifications'
}`,
    minimalExample: `{ key: 'enabled', type: 'toggle', label: 'Enable' }`,
  },
  {
    type: 'slider',
    category: 'value',
    description: 'Numeric range slider for value selection',
    valueType: 'number',
    baseInterface: 'BaseValueField',
    props: {
      minValue: {
        name: 'minValue',
        type: 'number',
        description: 'Minimum value. IMPORTANT: This is at FIELD level, NOT inside props',
        required: false,
        default: 0,
      },
      maxValue: {
        name: 'maxValue',
        type: 'number',
        description: 'Maximum value. IMPORTANT: This is at FIELD level, NOT inside props',
        required: false,
        default: 100,
      },
      step: {
        name: 'step',
        type: 'number',
        description: 'Step increment. IMPORTANT: This is at FIELD level, NOT inside props',
        required: false,
        default: 1,
      },
    },
    validationSupported: true,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'volume',
  type: 'slider',
  label: 'Volume',
  value: 50,
  minValue: 0,
  maxValue: 100,
  step: 5
}`,
    minimalExample: `{ key: 'rating', type: 'slider', label: 'Rating' }`,
  },
  {
    type: 'hidden',
    category: 'value',
    description:
      'Hidden field that participates in form values without rendering. REQUIRED: The "value" property MUST be provided (string, number, boolean, or array). FORBIDDEN: label, logic, validators, required, props, disabled, readonly, hidden, col, tabIndex, meta - hidden fields are purely for passing values through the form. IMPORTANT: In multi-page forms, hidden fields must go INSIDE a page, not at the root level.',
    valueType: 'string | number | boolean | (string | number | boolean)[]',
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'core',
    allowedIn: ['top-level (single-page forms only)', 'page.fields', 'group.fields', 'array.fields', 'row', 'container'],
    notAllowedIn: ['top-level when using pages'],
    example: `// Hidden field - value is REQUIRED!
{
  key: 'userId',
  type: 'hidden',
  value: 'abc123'  // REQUIRED: string, number, boolean, or array
}

// Valid value types:
{ key: 'count', type: 'hidden', value: 42 }           // number
{ key: 'active', type: 'hidden', value: true }        // boolean
{ key: 'tags', type: 'hidden', value: [1, 2, 3] }     // array

// ❌ FORBIDDEN (will cause validation error):
// - label, logic, validators, required, props
// - disabled, readonly, hidden, col, tabIndex, meta
// - Validation shorthand: email, min, max, minLength, maxLength, pattern`,
    minimalExample: `{ key: 'id', type: 'hidden', value: 'abc123' }`,
    illustrative: { example: 'several snippets and a forbidden-property list, not one expression' },
  },
  {
    type: 'text',
    category: 'display',
    description: 'Static text display element (headings, paragraphs, spans). The text content comes from the label property.',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      elementType: {
        name: 'elementType',
        type: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span'",
        description: 'HTML element type for rendering',
        required: false,
        default: 'p',
      },
    },
    validationSupported: false,
    source: 'core',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'sectionTitle',
  type: 'text',
  label: 'Personal Information',
  props: { elementType: 'h2' }
}`,
    minimalExample: `{ key: 'header', type: 'text', label: 'Section Title' }`,
  },
  {
    type: 'row',
    category: 'container',
    description:
      "Horizontal layout container for grouping fields in columns. Rows do NOT have a label property. Supports 'hidden' logic for conditional visibility, and 'disabled'/'readonly' (static or logic) for every field inside it.",
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      fields: {
        name: 'fields',
        type: 'RowAllowedChildren[]',
        description:
          'Child fields to render horizontally. Allowed: groups, arrays, containers, nested rows, hidden fields, and value fields (input, select, etc). NOT ALLOWED: pages',
        required: true,
      },
    },
    validationSupported: false,
    source: 'core',
    allowedIn: ['top-level', 'page', 'group', 'array', 'row', 'container'],
    notAllowedIn: [],
    canContain: [
      'group',
      'array',
      'container',
      'row',
      'hidden',
      'input',
      'textarea',
      'select',
      'checkbox',
      'multi-checkbox',
      'radio',
      'datepicker',
      'toggle',
      'slider',
      'text',
      'button',
      'submit',
      'next',
      'previous',
    ],
    cannotContain: ['page'],
    example: `{
  key: 'nameRow',
  type: 'row',
  // NOTE: Rows do NOT have a label property
  // Rows support hidden, disabled and readonly logic
  fields: [
    { key: 'firstName', type: 'input', label: 'First Name', col: 6 },
    { key: 'lastName', type: 'input', label: 'Last Name', col: 6 }
  ]
}
// NOT ALLOWED in rows:
// - type: 'page' (pages are top-level only)`,
    minimalExample: `{ key: 'row1', type: 'row', fields: [{ key: 'firstName', type: 'input', label: 'First Name', col: 6 }, { key: 'lastName', type: 'input', label: 'Last Name', col: 6 }] }`,
    illustrative: { example: 'ends with a not-allowed-in list, so it is not one expression' },
  },
  {
    type: 'group',
    category: 'container',
    description:
      "Nested form group container creating a sub-object in form values. Groups are logical containers only and do NOT have a label property. Supports 'hidden' logic for conditional visibility, and 'disabled'/'readonly' (static or logic) for every field inside it. Supports `required` (cascades to every descendant; a descendant's own `required` wins) and container-level `validators` + `validationMessages` for cross-field rules over the group's children — `ctx.value()` resolves to the group's object.",
    valueType: 'object',
    baseInterface: 'FieldDef',
    props: {
      fields: {
        name: 'fields',
        type: 'GroupAllowedChildren[]',
        description: 'Child fields in the group. Allowed: rows, arrays, leaf fields (NOT pages or other groups)',
        required: true,
      },
      required: {
        name: 'required',
        type: 'boolean',
        description:
          "Marks every descendant field required. An inherited default, not a rule on the group itself - a descendant that declares its own `required` wins, including `required: false` which opts that field (or a nested container's subtree) back out, and including one whose requiredness is conditional via logic. Respects validateWhenHidden.",
        required: false,
      },
      validateWhenHidden: {
        name: 'validateWhenHidden',
        type: 'boolean',
        description:
          "Run this container's own `validators` (and the cascaded `required`) even while the container or an ancestor is hidden. Defaults to false, so a hidden container does not gate submission. Array minLength/maxLength are size constraints and are not governed by this flag.",
        required: false,
      },
      validators: {
        name: 'validators',
        type: 'ValidatorConfig[]',
        description:
          "Container-level validators run against the group's own subtree — `ctx.value()` is the group's object, so a cross-field rule (e.g. dateTo >= dateFrom) lives on the group rather than on one child. Skipped while the group is hidden unless validateWhenHidden is set.",
        required: false,
      },
      validationMessages: {
        name: 'validationMessages',
        type: 'Record<string, string>',
        description:
          "Messages keyed by error kind for the group's own validators. Rendered below the group's content by the auto-attached 'field-errors' wrapper.",
        required: false,
      },
    },
    validationSupported: true,
    source: 'core',
    allowedIn: ['top-level', 'page', 'row', 'array', 'container'],
    notAllowedIn: ['group'],
    canContain: [
      'row',
      'array',
      'container',
      'input',
      'textarea',
      'select',
      'checkbox',
      'multi-checkbox',
      'radio',
      'datepicker',
      'toggle',
      'slider',
      'hidden',
      'text',
      'button',
      'submit',
      'next',
      'previous',
    ],
    cannotContain: ['page', 'group'],
    example: `{
  key: 'address',
  type: 'group',
  // NOTE: Groups do NOT have a label property
  fields: [
    { key: 'street', type: 'input', label: 'Street' },
    { key: 'city', type: 'input', label: 'City' },
    { key: 'zip', type: 'input', label: 'ZIP Code' }
  ]
}

// Cross-field rule owned by the group
{
  key: 'period',
  type: 'group',
  fields: [
    { key: 'dateFrom', type: 'input', label: 'From', props: { type: 'date' } },
    { key: 'dateTo', type: 'input', label: 'To', props: { type: 'date' } }
  ],
  validators: [{ type: 'custom', functionName: 'dateOrder' }],
  validationMessages: { dateOrder: 'The end must not be before the start.' }
}`,
    minimalExample: `{ key: 'address', type: 'group', fields: [{ key: 'street', type: 'input', label: 'Street' }] }`,
    illustrative: { example: 'two snippets: a plain group and one carrying a cross-field rule' },
  },
  {
    type: 'array',
    category: 'container',
    description:
      'Repeatable field group for dynamic lists/arrays. Arrays do NOT have a label property. Use "fields" (not "template") to define the item template. Supports \'hidden\' logic for conditional visibility, and \'disabled\'/\'readonly\' (static or logic) for every field inside it. Its add/remove buttons follow a disabled or readonly array. Supports minLength/maxLength for array size validation, `required` (cascades to every field in each item), and container-level `validators` + `validationMessages` for rules over the item list — `ctx.value()` resolves to the array of items. Full-API arrays are positional — each item must have its own entry in `fields`. For homogeneous arrays driven by a value (e.g., tags, contacts), use the simplified array API (`template` + `value`) instead. Each array item is rendered inside a `<div class="df-array-item">` wrapper with `role="group"`, `aria-label="Item N"` (1-based), `data-array-item-id`, and `data-array-item-index` attributes for styling, accessibility, and testing.',
    valueType: 'T[]',
    baseInterface: 'FieldDef',
    props: {
      fields: {
        name: 'fields',
        type: 'ArrayAllowedChildren[]',
        description: 'Template field(s) for each array item. Allowed: rows, groups, leaf fields (NOT pages or other arrays)',
        required: true,
      },
      minLength: {
        name: 'minLength',
        type: 'number',
        description: 'Minimum number of items required in the array. Validation fails if fewer items.',
        required: false,
      },
      maxLength: {
        name: 'maxLength',
        type: 'number',
        description: 'Maximum number of items allowed in the array. Validation fails if more items.',
        required: false,
      },
      required: {
        name: 'required',
        type: 'boolean',
        description:
          "Marks every field inside each array item required. A template field that declares its own `required` wins, as does one whose requiredness is conditional via logic. Object items only - primitive-item arrays hold plain values with no field to mark. This is about item CONTENTS; for 'at least one item', use minLength instead.",
        required: false,
      },
      validateWhenHidden: {
        name: 'validateWhenHidden',
        type: 'boolean',
        description:
          "Run this container's own `validators` (and the cascaded `required`) even while the container or an ancestor is hidden. Defaults to false, so a hidden container does not gate submission. Array minLength/maxLength are size constraints and are not governed by this flag.",
        required: false,
      },
      validators: {
        name: 'validators',
        type: 'ValidatorConfig[]',
        description:
          "Container-level validators run against the item list — `ctx.value()` is the array, so a per-row rule (e.g. every row's `to` >= its `from`) can be expressed without a custom field type. Skipped while the array is hidden unless validateWhenHidden is set.",
        required: false,
      },
      validationMessages: {
        name: 'validationMessages',
        type: 'Record<string, string>',
        description:
          "Messages keyed by error kind for the array's own validators. Rendered below the array's items by the auto-attached 'field-errors' wrapper.",
        required: false,
      },
    },
    validationSupported: true,
    source: 'core',
    allowedIn: ['top-level', 'page', 'row', 'group', 'container'],
    notAllowedIn: ['array'],
    canContain: [
      'row',
      'group',
      'container',
      'input',
      'textarea',
      'select',
      'checkbox',
      'multi-checkbox',
      'radio',
      'datepicker',
      'toggle',
      'slider',
      'hidden',
      'text',
      'button',
      'submit',
      'next',
      'previous',
    ],
    cannotContain: ['page', 'array'],
    example: `// Flat array with length validation
{
  key: 'tags',
  type: 'array',
  minLength: 1,  // At least one tag required
  maxLength: 5,  // No more than 5 tags
  fields: [
    { key: 'tag', type: 'input', label: 'Tag' }
  ]
}
// Result: { tags: ['value1', 'value2'] }

// Object array (nested groups)
{
  key: 'contacts',
  type: 'array',
  minLength: 1,
  fields: [{
    type: 'group',
    fields: [
      { key: 'name', type: 'input', label: 'Name' },
      { key: 'email', type: 'input', label: 'Email' }
    ]
  }]
}
// Result: { contacts: [{name: '', email: ''}, ...] }

// Per-row rule owned by the array
{
  key: 'periods',
  type: 'array',
  minLength: 1,
  fields: [[
    { key: 'from', type: 'input', label: 'From', props: { type: 'datetime-local' } },
    { key: 'to', type: 'input', label: 'To', props: { type: 'datetime-local' } }
  ]],
  validators: [{ type: 'custom', functionName: 'periodOrder' }],
  validationMessages: { periodOrder: 'Every period must end after it starts.' }
}
// periodOrder receives the whole item list:
//   (ctx) => (ctx.value() ?? []).some(r => r.from && r.to && r.to < r.from)
//     ? { kind: 'periodOrder' } : null`,
    minimalExample: `{ key: 'items', type: 'array', fields: [{ key: 'tag', type: 'input', label: 'Tag' }] }`,
    illustrative: { example: 'three snippets: flat, object-item and per-row-rule arrays' },
  },
  {
    type: 'container',
    category: 'container',
    description:
      "Wraps its children in UI chrome via a chain of wrapper components. Containers do NOT have a label property and do NOT create a nesting level in form values \u2014 child values are flattened into the parent, exactly like rows. The 'wrappers' property is REQUIRED (use [] for no chrome). A container is NOT a group with chrome and the two are not substitutable: a container flattens child values into the parent (like a row), while a group nests them under its own key and owns a schema path, so swapping one for the other changes the submitted value shape and which validators can run. Wrappers are applied outermost-first, so the first entry in the array is the outermost element. Supports 'hidden' logic for conditional visibility, and 'disabled'/'readonly' (static or logic) for every field inside it. Like `row` and `page`, a container flattens into its parent and has no schema path of its own, so it does NOT support container-level `validators`, `required` or `validationMessages` — use `group` or `array` for cross-field rules.",
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      fields: {
        name: 'fields',
        type: 'ContainerAllowedChildren[]',
        description:
          'Child fields to render inside the wrapper chain. Allowed: rows, groups, arrays, nested containers, hidden fields, and value fields (input, select, etc). NOT ALLOWED: pages',
        required: true,
      },
      wrappers: {
        name: 'wrappers',
        type: 'WrapperConfig[]',
        description:
          "REQUIRED. Wrapper components chained around the children, outermost first. Use [] for no chrome. Each entry needs a 'type'; the built-in wrapper is 'css', which takes 'cssClasses'. Custom wrapper types can be registered.",
        required: true,
      },
    },
    validationSupported: false,
    source: 'core',
    allowedIn: ['top-level', 'page', 'group', 'array', 'row', 'container'],
    notAllowedIn: [],
    canContain: [
      'row',
      'group',
      'array',
      'container',
      'hidden',
      'input',
      'textarea',
      'select',
      'checkbox',
      'multi-checkbox',
      'radio',
      'datepicker',
      'toggle',
      'slider',
      'text',
      'button',
      'submit',
      'next',
      'previous',
      'add-array-item',
      'prepend-array-item',
      'insert-array-item',
      'remove-array-item',
      'pop-array-item',
      'shift-array-item',
    ],
    cannotContain: ['page'],
    example: `{
  key: 'billingChrome',
  type: 'container',
  // NOTE: Containers do NOT have a label property
  // wrappers is REQUIRED \u2014 use [] when no chrome is needed
  wrappers: [{ type: 'css', cssClasses: 'card p-3' }],
  fields: [
    { key: 'street', type: 'input', label: 'Street' },
    { key: 'city', type: 'input', label: 'City' }
  ]
}
// Values flatten: { street: '', city: '' } \u2014 no 'billingChrome' key
// NOT ALLOWED in containers:
// - type: 'page' (pages are top-level only)`,
    minimalExample: `{ key: 'chrome', type: 'container', wrappers: [], fields: [{ key: 'street', type: 'input', label: 'Street' }] }`,
    illustrative: { example: 'ends with a not-allowed-in list, so it is not one expression' },
  },
  {
    type: 'page',
    category: 'container',
    description:
      'Multi-step form page container for wizard-style forms. Pages do NOT have label or title properties. ALL top-level fields must be pages if using multi-page mode. IMPORTANT: Navigation buttons (next, previous) must be added as fields WITHIN each page that needs them.',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      fields: {
        name: 'fields',
        type: 'PageAllowedChildren[]',
        description:
          'Fields in this page. Allowed: rows, groups, arrays, leaf fields (NOT other pages). Include next/previous buttons as needed.',
        required: true,
      },
    },
    validationSupported: false,
    source: 'core',
    allowedIn: ['top-level'],
    notAllowedIn: ['page', 'row', 'group', 'array', 'container'],
    canContain: [
      'row',
      'group',
      'array',
      'container',
      'input',
      'textarea',
      'select',
      'checkbox',
      'multi-checkbox',
      'radio',
      'datepicker',
      'toggle',
      'slider',
      'hidden',
      'text',
      'button',
      'submit',
      'next',
      'previous',
    ],
    cannotContain: ['page'],
    example: `{
  key: 'step1',
  type: 'page',
  // NOTE: Pages do NOT have label or title properties
  // Navigation buttons are fields WITHIN the page
  fields: [
    { key: 'firstName', type: 'input', label: 'First Name' },
    { key: 'lastName', type: 'input', label: 'Last Name' },
    { key: 'next', type: 'next', label: 'Next' }
  ]
}`,
    minimalExample: `{ key: 'step1', type: 'page', fields: [{ key: 'firstName', type: 'input', label: 'First Name' }] }`,
  },
  {
    type: 'next',
    category: 'button',
    description: "Navigation button to go to next page in multi-step forms. Must be placed INSIDE a page's fields array.",
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'next',
  type: 'next',
  label: 'Next'
}`,
    minimalExample: `{ key: 'next', type: 'next', label: 'Next' }`,
  },
  {
    type: 'previous',
    category: 'button',
    description: "Navigation button to go to previous page in multi-step forms. Must be placed INSIDE a page's fields array.",
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'back',
  type: 'previous',
  label: 'Back'
}`,
    minimalExample: `{ key: 'back', type: 'previous', label: 'Back' }`,
  },
  {
    type: 'button',
    category: 'button',
    description:
      "Generic button for custom actions. IMPORTANT: The generic 'button' type REQUIRES the 'event' property with a FormEventConstructor. For simple use cases, prefer 'submit', 'next', or 'previous' which don't require event configuration.",
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      event: {
        name: 'event',
        type: 'FormEventConstructor<TEvent>',
        description:
          'REQUIRED. Event constructor that will be emitted when button is clicked. Must be registered with provideFormEvents().',
        required: true,
      },
    },
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `// RECOMMENDED: Use pre-defined button types for common actions
{ key: 'submit', type: 'submit', label: 'Submit Form' }
{ key: 'next', type: 'next', label: 'Next' }
{ key: 'back', type: 'previous', label: 'Back' }

// ADVANCED: Generic button with custom event (requires setup)
// 1. Create event class: class MyCustomEvent extends FormEvent {}
// 2. Register with: provideFormEvents([MyCustomEvent])
// 3. Use in config:
{
  key: 'customAction',
  type: 'button',
  label: 'Custom Action',
  event: MyCustomEvent  // Must be the class reference
}`,
    minimalExample: `{ key: 'action', type: 'button', label: 'Action', event: MyEvent }`,
    illustrative: {
      minimalExample: 'names an event class only a real app defines and registers',
      example: 'four snippets plus the registration steps they depend on',
    },
  },
  {
    type: 'submit',
    category: 'button',
    description: 'Form submit button',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['top-level', 'page', 'row', 'group', 'array', 'container'],
    example: `{
  key: 'submit',
  type: 'submit',
  label: 'Submit Form'
}`,
    minimalExample: `{ key: 'submit', type: 'submit', label: 'Submit' }`,
  },
  {
    type: 'add-array-item',
    category: 'button',
    description:
      'Button to append a new item to the end of an array field. Must be placed within or near the array container. (Legacy alias: addArrayItem.)',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      template: {
        name: 'template',
        type: 'ArrayAllowedChildren | readonly ArrayAllowedChildren[]',
        description:
          'REQUIRED. The item this button adds. A single field creates a primitive item (its value is used directly); an array of fields creates an object item (the fields are merged into an object). Without it the config does not compile.',
        required: true,
      },
      arrayKey: {
        name: 'arrayKey',
        type: 'string',
        description: 'Key of the array to act on. Optional when the button sits inside that array, which supplies it from context.',
        required: false,
      },
    },
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['array', 'row', 'group', 'container'],
    example: `{
  key: 'addContact',
  type: 'add-array-item',
  label: 'Add Contact',
  // REQUIRED: what one new item looks like.
  template: [
    { key: 'name', type: 'input', label: 'Name' },
    { key: 'email', type: 'input', label: 'Email' }
  ]
}`,
    minimalExample: `{ key: 'add', type: 'add-array-item', label: 'Add Item', template: { key: 'tag', type: 'input', label: 'Tag' } }`,
  },
  {
    type: 'prepend-array-item',
    category: 'button',
    description: 'Button to add a new item to the beginning of an array field. (Legacy alias: prependArrayItem.)',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      template: {
        name: 'template',
        type: 'ArrayAllowedChildren | readonly ArrayAllowedChildren[]',
        description:
          'REQUIRED. The item this button adds. A single field creates a primitive item (its value is used directly); an array of fields creates an object item (the fields are merged into an object). Without it the config does not compile.',
        required: true,
      },
      arrayKey: {
        name: 'arrayKey',
        type: 'string',
        description: 'Key of the array to act on. Optional when the button sits inside that array, which supplies it from context.',
        required: false,
      },
    },
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['array', 'row', 'group', 'container'],
    example: `{
  key: 'prependContact',
  type: 'prepend-array-item',
  label: 'Add to Top',
  // REQUIRED: what one new item looks like.
  template: [
    { key: 'name', type: 'input', label: 'Name' },
    { key: 'email', type: 'input', label: 'Email' }
  ]
}`,
    minimalExample: `{ key: 'prepend', type: 'prepend-array-item', label: 'Add First', template: { key: 'tag', type: 'input', label: 'Tag' } }`,
  },
  {
    type: 'insert-array-item',
    category: 'button',
    description:
      'Button to insert a new item at a specific index in an array field (set via the index property). (Legacy alias: insertArrayItem.)',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {
      index: {
        name: 'index',
        type: 'number',
        description: 'REQUIRED. The position to insert at.',
        required: true,
      },
      template: {
        name: 'template',
        type: 'ArrayAllowedChildren | readonly ArrayAllowedChildren[]',
        description:
          'REQUIRED. The item this button adds. A single field creates a primitive item (its value is used directly); an array of fields creates an object item (the fields are merged into an object). Without it the config does not compile.',
        required: true,
      },
      arrayKey: {
        name: 'arrayKey',
        type: 'string',
        description: 'Key of the array to act on. Optional when the button sits inside that array, which supplies it from context.',
        required: false,
      },
    },
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['array', 'row', 'group', 'container'],
    example: `{
  key: 'insertContact',
  type: 'insert-array-item',
  label: 'Insert',
  index: 1,
  // REQUIRED: what one new item looks like.
  template: [
    { key: 'name', type: 'input', label: 'Name' },
    { key: 'email', type: 'input', label: 'Email' }
  ]
}`,
    minimalExample: `{ key: 'insert', type: 'insert-array-item', label: 'Insert', index: 0, template: { key: 'tag', type: 'input', label: 'Tag' } }`,
  },
  {
    type: 'remove-array-item',
    category: 'button',
    description:
      'Button to remove the current item from an array field. Typically placed within each array item template. (Legacy alias: removeArrayItem.)',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['array', 'row', 'group', 'container'],
    example: `{
  key: 'removeContact',
  type: 'remove-array-item',
  label: 'Remove'
}`,
    minimalExample: `{ key: 'remove', type: 'remove-array-item', label: 'Remove' }`,
  },
  {
    type: 'pop-array-item',
    category: 'button',
    description: 'Button to remove the last item from an array field. (Legacy alias: popArrayItem.)',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['array', 'row', 'group', 'container'],
    example: `{
  key: 'popContact',
  type: 'pop-array-item',
  label: 'Remove Last',
  arrayKey: 'contacts'
}`,
    minimalExample: `{ key: 'pop', type: 'pop-array-item', label: 'Remove Last', arrayKey: 'items' }`,
  },
  {
    type: 'shift-array-item',
    category: 'button',
    description: 'Button to remove the first item from an array field. (Legacy alias: shiftArrayItem.)',
    valueType: undefined,
    baseInterface: 'FieldDef',
    props: {},
    validationSupported: false,
    source: 'adapter',
    allowedIn: ['array', 'row', 'group', 'container'],
    example: `{
  key: 'shiftContact',
  type: 'shift-array-item',
  label: 'Remove First',
  arrayKey: 'contacts'
}`,
    minimalExample: `{ key: 'shift', type: 'shift-array-item', label: 'Remove First', arrayKey: 'items' }`,
  },
];
