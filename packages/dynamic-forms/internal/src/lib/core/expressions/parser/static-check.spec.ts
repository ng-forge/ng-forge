import { describe, expect, it } from 'vitest';
import { ExpressionParser } from './expression-parser';
import { CONDITION_SCOPE_VARIABLES, findStaticExpressionProblems } from './static-check';

const problemsIn = (expression: string) => findStaticExpressionProblems(ExpressionParser.parse(expression), CONDITION_SCOPE_VARIABLES);

describe('findStaticExpressionProblems', () => {
  it('accepts the number helpers', () => {
    expect(problemsIn('round(sum(formValue.items, i => i.qty * i.price), 2)')).toEqual([]);
    expect(problemsIn('min(formValue.a, formValue.b) + max(formValue.items)')).toEqual([]);
  });

  it('flags a helper name used without calling it', () => {
    expect(problemsIn('sum')).toEqual([`'sum' is not available in expressions`]);
  });

  it('flags other direct function calls', () => {
    expect(problemsIn('parseInt(formValue.a)')).toEqual([
      `'parseInt(...)' is a direct function call; only allowed methods can be called`,
      `'parseInt' is not available in expressions`,
    ]);
  });
});
