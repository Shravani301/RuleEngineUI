export type ExpressionType = 'value' | 'operation' | 'condition' | 'function';

export interface ExpressionNode {
  type: ExpressionType;

  // for value
  value?: any;
  source?: string; // global/local/constant

  // for operation
  operator?: string; // +, -, *, /, ==, !=, >, <

  // for condition
  then?: ExpressionNode;
  else?: ExpressionNode;

  // for function
  functionName?: string;
  args?: ExpressionNode[];
}
