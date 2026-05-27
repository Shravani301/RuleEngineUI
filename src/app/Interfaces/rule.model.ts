import { ExpressionNode } from "./ExpressionNode";


export interface LocalParam {
  name: string;
  expression: ExpressionNode;
}

export interface Rule {
  ruleName: string;
  errorMessage: string;
  enabled: boolean;
  ruleExpressionType: 'LambdaExpression';
  localParams: LocalParam[];
  expression: ExpressionNode; // main rule expression
}
