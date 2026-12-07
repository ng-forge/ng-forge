import { z, ZodTypeAny } from 'zod';
import { BaseFieldDefSchema } from '../field/field-def.schema';
import { ConditionalExpressionSchema } from '../logic/conditional-expression.schema';

/**
 * Schema for container logic configuration: hidden for the container, disabled/readonly for the fields inside it.
 * Shared by page, group, row, and array containers.
 */
export const ContainerLogicConfigSchema = z.object({
  type: z.enum(['hidden', 'disabled', 'readonly']),
  condition: z.union([ConditionalExpressionSchema, z.boolean()]),
});

/**
 * Creates a PageField schema with the specified child field schema.
 *
 * Original interface:
 * ```typescript
 * interface PageField<TFields extends readonly PageAllowedChildren[]> extends FieldDef<never> {
 *   type: 'page';
 *   readonly fields: TFields;
 *   readonly label?: never;
 *   readonly meta?: never;
 *   readonly logic?: ContainerLogicConfig[];
 * }
 * ```
 *
 * PageFields are top-level containers for multi-page/wizard forms.
 * Allowed children: rows, groups, array, leaf fields (but NOT other pages).
 *
 * @param childFieldSchema - Schema for allowed child fields
 * @returns PageField schema
 */
export function createPageFieldSchema<T extends ZodTypeAny>(childFieldSchema: T) {
  return BaseFieldDefSchema.omit({
    label: true,
    meta: true,
  }).extend({
    /**
     * Field type discriminant.
     */
    type: z.literal('page'),

    /**
     * Array of child fields within this page.
     */
    fields: z.array(childFieldSchema),

    /**
     * Page-specific logic (hidden, disabled, readonly).
     */
    logic: z.array(ContainerLogicConfigSchema).optional(),
  });
}

/**
 * Base PageField schema without recursive field reference.
 * Use createPageFieldSchema() with a leaf field schema for full functionality.
 */
export const BasePageFieldSchema = BaseFieldDefSchema.omit({
  label: true,
  meta: true,
}).extend({
  type: z.literal('page'),
  fields: z.array(z.any()),
  logic: z.array(ContainerLogicConfigSchema).optional(),
});

export type BasePageFieldSchemaType = z.infer<typeof BasePageFieldSchema>;
