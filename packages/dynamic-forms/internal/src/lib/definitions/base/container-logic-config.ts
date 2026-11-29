import { ConditionalExpression } from '../../models/expressions/conditional-expression';

/**
 * Logic configuration for container fields (page, group, row, array).
 * `hidden` hides the container. `disabled` and `readonly` apply to every field inside it,
 * and to the add/remove buttons of an array.
 */
export interface ContainerLogicConfig {
  /** The container state this rule controls */
  type: 'hidden' | 'disabled' | 'readonly';

  /**
   * Condition that determines when the state applies.
   * Can be a boolean or a conditional expression evaluated against form values.
   */
  condition: ConditionalExpression | boolean;
}
