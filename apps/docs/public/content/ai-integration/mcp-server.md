---
title: IDE Usage (MCP)
slug: ai-integration/mcp-server
description: 'Use the ng-forge MCP server to let AI assistants generate, validate, and scaffold dynamic form configurations in Cursor, VS Code, or any MCP client.'
---

# IDE Usage (MCP)

The `@ng-forge/dynamic-form-mcp` package provides a [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server that enables AI assistants to generate, validate, and work with ng-forge dynamic form configurations.

This page covers authoring time: an assistant in your editor writing form configs for you. For runtime, where an agent in the browser fills and submits a form your users are looking at, see [WebMCP](/ai-integration/webmcp).

## Available Tools

The MCP server provides 5 focused tools:

| Tool               | Description                                                 | Read-only |
| ------------------ | ----------------------------------------------------------- | --------- |
| `ngforge_lookup`   | Get documentation about field types, concepts, and patterns | ✅        |
| `ngforge_examples` | Get working code examples for common form patterns          | ✅        |
| `ngforge_validate` | Validate FormConfig and get detailed error feedback         | ✅        |
| `ngforge_scaffold` | Generate valid FormConfig skeletons                         | ✅        |
| `ngforge_search`   | Keyword search across all documentation topics and examples | ✅        |

## Get Started

### Cursor

Add to your Cursor MCP settings:

```json
{
  "ng-forge": {
    "command": "npx",
    "args": ["-y", "@ng-forge/dynamic-form-mcp"]
  }
}
```

### VS Code with Copilot

Create `.vscode/mcp.json` in your project:

```json
{
  "servers": {
    "ng-forge": {
      "command": "npx",
      "args": ["-y", "@ng-forge/dynamic-form-mcp"]
    }
  }
}
```

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS):

```json
{
  "mcpServers": {
    "ng-forge": {
      "command": "npx",
      "args": ["-y", "@ng-forge/dynamic-form-mcp"]
    }
  }
}
```

### JetBrains IDEs

Go to **Settings > Tools > AI Assistant > Model Context Protocol (MCP)** and add:

| Field     | Value                         |
| --------- | ----------------------------- |
| Name      | ng-forge                      |
| Command   | npx                           |
| Arguments | -y @ng-forge/dynamic-form-mcp |

---

## Tool Reference

### ngforge_lookup

Get documentation about any ng-forge topic.

| Parameter       | Type                                                      | Default    | Description             |
| --------------- | --------------------------------------------------------- | ---------- | ----------------------- |
| `topic`         | string                                                    | (required) | Topic to look up        |
| `depth`         | `"brief"` \| `"full"` \| `"schema"`                       | `"full"`   | Level of detail         |
| `uiIntegration` | `"material"` \| `"bootstrap"` \| `"primeng"` \| `"ionic"` | -          | Filter UI-specific info |

**Available Topics:**

| Category    | Topics                                                                                                                                                                                                                                                                                   |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Field Types | `input`, `select`, `slider`, `radio`, `checkbox`, `multi-checkbox`, `textarea`, `datepicker`, `toggle`, `text`, `hidden`, `button`, `submit`, `next`, `previous`, `add-array-item`, `prepend-array-item`, `insert-array-item`, `remove-array-item`, `pop-array-item`, `shift-array-item` |
| Containers  | `group`, `row`, `array`, `simplified-array`, `page`                                                                                                                                                                                                                                      |
| Wrappers    | `wrappers`, `css`, `arraySection`, `section`                                                                                                                                                                                                                                             |
| Addons      | `addons`, `template`, `component`, `mat-icon`, `mat-button`, `bs-icon`, `bs-button`, `prime-icon`, `prime-button`, `ion-icon`, `ion-button`                                                                                                                                              |
| Concepts    | `validation`, `validation-messages`, `conditional`, `derivation`, `property-derivation`, `options-format`, `expression-variables`, `async-validators`, `buttons`, `external-data`                                                                                                        |
| Patterns    | `golden-path`, `multi-page-gotchas`, `pitfalls`, `field-placement`, `logic-matrix`, `context-api`, `containers`, `array-buttons`, `custom-validators`, `conditions`, `common-expressions`, `type-narrowing`, `workflow`                                                                  |

Wrapper and addon topics are read from the registry at runtime, so use `topic="list"` to get the complete, current set with descriptions.

**Examples:**

```
ngforge_lookup topic="hidden" depth="brief"
ngforge_lookup topic="conditional" depth="full"
ngforge_lookup topic="input" depth="schema" uiIntegration="material"
```

---

### ngforge_examples

Get working code examples for common patterns.

| Parameter | Type                                                  | Default    | Description                                                   |
| --------- | ----------------------------------------------------- | ---------- | ------------------------------------------------------------- |
| `pattern` | string                                                | (optional) | Pattern name; omit it (or pass `"list"`) to list all patterns |
| `depth`   | `"minimal"` \| `"brief"` \| `"full"` \| `"explained"` | `"full"`   | Level of detail                                               |

**Available Patterns:**

| Pattern                    | Description                                        | Lines |
| -------------------------- | -------------------------------------------------- | ----- |
| `minimal-multipage`        | Simplest 2-page wizard form                        | ~50   |
| `minimal-array`            | Array with add/remove buttons                      | ~30   |
| `minimal-conditional`      | Show/hide field based on condition                 | ~25   |
| `minimal-validation`       | Password confirmation validation                   | ~20   |
| `minimal-hidden`           | Hidden fields in multi-page form                   | ~15   |
| `minimal-simplified-array` | Simplified array with template and value           | -     |
| `derivation`               | Value derivation (computed fields)                 | -     |
| `property-derivation`      | Dynamic field properties (label, options, min/max) | -     |
| `conditional`              | Conditional visibility patterns                    | -     |
| `multi-page`               | Multi-step wizard forms                            | -     |
| `validation`               | Form validation patterns                           | -     |
| `complete`                 | Full form with all major features                  | -     |
| `mega`                     | Kitchen sink demonstrating every feature           | -     |

**Examples:**

```
ngforge_examples pattern="minimal-multipage" depth="minimal"
ngforge_examples pattern="conditional" depth="explained"
```

---

### ngforge_validate

Validate FormConfig and get detailed error feedback.

| Parameter       | Type                                                      | Default      | Description                    |
| --------------- | --------------------------------------------------------- | ------------ | ------------------------------ |
| `config`        | string \| object                                          | (required)   | File path or JSON config       |
| `uiIntegration` | `"material"` \| `"bootstrap"` \| `"primeng"` \| `"ionic"` | `"material"` | UI library to validate against |

**Input Detection:**

| Input                    | Treated As         |
| ------------------------ | ------------------ |
| Ends with `.ts` or `.js` | File path          |
| Starts with `{` or `[`   | JSON string        |
| Object                   | Validated directly |

**Example Errors:**

- "Hidden field missing REQUIRED value property"
- "options MUST be at FIELD level, NOT inside props"
- "Containers (page, group, row, array) support only 'hidden', 'disabled' and 'readonly' logic"

**Examples:**

```
ngforge_validate config="/path/to/form.config.ts"
ngforge_validate config='{"fields":[...]}' uiIntegration="bootstrap"
```

---

### ngforge_scaffold

Generate valid FormConfig skeletons.

| Parameter       | Type     | Default      | Description                           |
| --------------- | -------- | ------------ | ------------------------------------- |
| `pages`         | number   | `0`          | Number of pages (0 = single-page)     |
| `arrays`        | string[] | `[]`         | Array field names                     |
| `groups`        | string[] | `[]`         | Group field names                     |
| `hidden`        | string[] | `[]`         | Hidden fields as `"name:value"` pairs |
| `fields`        | string[] | `[]`         | Fields as `"name:type"` pairs         |
| `uiIntegration` | enum     | `"material"` | UI library                            |

**Supported Types for `fields`:**

`input`, `select`, `radio`, `checkbox`, `textarea`, `datepicker`, `slider`, `toggle`

**Examples:**

```
ngforge_scaffold pages=0 fields=["name:input","email:input"]
ngforge_scaffold pages=3 arrays=["contacts"] groups=["address"]
ngforge_scaffold hidden=["userId:abc123","source:web"]
```

---

## MCP Resources

In addition to tools, the server exposes resources that AI can read:

| Resource URI                       | Description                                                    |
| ---------------------------------- | -------------------------------------------------------------- |
| `ng-forge://instructions`          | Best practices guide for generating FormConfig                 |
| `ng-forge://schemas`               | Schema reference (UI integrations, field types, tool overview) |
| `ng-forge://examples`              | Curated FormConfig examples                                    |
| `ng-forge://examples/{id}`         | Specific example by ID                                         |
| `ng-forge://field-types`           | Field type reference                                           |
| `ng-forge://field-types/{type}`    | Details for a specific field type                              |
| `ng-forge://validators`            | Validator reference                                            |
| `ng-forge://validators/{type}`     | Details for a specific validator                               |
| `ng-forge://wrappers`              | Wrapper reference                                              |
| `ng-forge://wrappers/{type}`       | Details for a specific wrapper                                 |
| `ng-forge://ui-adapters`           | UI library configurations                                      |
| `ng-forge://ui-adapters/{library}` | Details for a specific UI library                              |
| `ng-forge://docs`                  | Full documentation index                                       |
| `ng-forge://docs/{topic}`          | Documentation for a specific topic                             |

Category-filtered URIs also exist for field types, validators, and wrappers (`ng-forge://field-types/category/{category}`, and the equivalents for validators and wrappers).

---

## Feedback

Found an issue or have a suggestion? [Open an issue on GitHub](https://github.com/ng-forge/ng-forge/issues).
