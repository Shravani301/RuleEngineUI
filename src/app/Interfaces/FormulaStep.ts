export interface FormulaStep {
type: 'value' | 'operation' | 'condition' | 'lookup' | 
      'cacheSet' | 'cacheGet' | 
      'cacheSetDecimal' | 'cacheGetDecimal' | 'cacheGetAny' |
      'workflowCall' | 'loopWorkflow' | 'aggregate' | 'updateJson';

  source?: string; // For 'value': source of value (e.g., global/local variable or 'constant')
  value?: string | number; // For 'value': constant value if source is 'constant'
  operator?: string; // For 'operation': e.g., '+', '-', '=='
  conditions?: { if: string; then: string }[]; // For 'condition': if-then conditions
  else?: string; // For 'condition': else value
  lookup?: {
    globalParam: string; // Selected global parameter (e.g., 'premium')
    table: string; // Associated table (e.g., 'a'), derived from globalParam
    match: { column: string; operator: string; value: string }[]; // Match conditions
    returnColumn: string; // Column to return (e.g., 'column1')
  };
  cacheKey?: string; // For 'cacheSet' and 'cacheGet': cache key
  valueExpression?: string; // For 'cacheSet': value to cache
  workflowName?: string; // For 'workflowCall' and 'loopWorkflow': workflow name
  inputExpression?: string; // For 'workflowCall': input JSON/expression
  arrayField?: string; // For 'loopWorkflow' and 'aggregate': array field name (e.g., 'members')
  itemVar?: string; // For 'loopWorkflow': iterator variable (e.g., 'member')
  inputFields?: { key: string; sourceField: string }[]; // For 'loopWorkflow': input payload
  selectorField?: string; // For 'aggregate': field to aggregate (e.g., 'premium')
  agg?: 'Sum' | 'Average' | 'Min' | 'Max' | 'Count'; // For 'aggregate': aggregation type
  baseObj?: string; // For 'updateJson': base JSON object (e.g., 'final_output')
  updates?: { path: string; valueSource: string }[]; // For 'updateJson': path and value source
}