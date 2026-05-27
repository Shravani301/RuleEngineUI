import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormulaStep } from '../Interfaces/FormulaStep';
import { RuleService } from '../services/rule.service';

interface DialogData {
  control: any;
  globals: { name: string; table: string }[];
  locals: { name: string }[];
  tableColumns: { [key: string]: { name: string; dataType: string }[] };
}

@Component({
  selector: 'app-expression-editor-dialog',
  templateUrl: './expression-editor-dialog.component.html',
  styleUrls: ['./expression-editor-dialog.component.scss'],
})
export class ExpressionEditorDialogComponent {
  expression: string = '';
  formula: FormulaStep[] = [];

  availableGlobals: { name: string; table: string }[] = [];
  availableLocals: { name: string }[] = [];
  availableWorkflows: string[] = [];
  availableFields: string[] = [];

  constructor(
    public dialogRef: MatDialogRef<ExpressionEditorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private ruleService: RuleService
  ) {
    this.expression = this.data.control?.value || '';
    this.availableGlobals = this.data.globals || [];
    this.availableLocals = this.data.locals || [];

    // Load workflows
    this.ruleService.getAllWorkflows().subscribe({
      next: (r) => {
        this.availableWorkflows = r.data || [];
      },
      error: (err) => {
        console.error('Error fetching workflows', err);
      },
    });

    // Mock available fields (replace with actual logic if needed)
    this.availableFields = ['members', 'memberDetails'];
  }

  addStep(type: FormulaStep['type'] = 'value') {
    switch (type) {
      case 'lookup':
        this.formula.push({
          type,
          lookup: { globalParam: '', table: '', match: [], returnColumn: '' },
        });
        break;
      case 'condition':
        this.formula.push({
          type,
          conditions: [{ if: '', then: '' }],
          else: '',
        });
        break;
      case 'cacheSet':
        this.formula.push({
          type,
          cacheKey: 'globalVariable',
          valueExpression: this.availableLocals[0]?.name || '',
        });
        break;
      case 'cacheGet':
        this.formula.push({ type, cacheKey: 'globalVariable' });
        break;

      case 'cacheSetDecimal':
        this.formula.push({
          type,
          cacheKey: 'globalVariable',
          valueExpression: this.availableLocals[0]?.name || '',
        });
        break;

      case 'cacheGetDecimal':
      case 'cacheGetAny':
        this.formula.push({ type, cacheKey: 'globalVariable' });
        break;

      case 'workflowCall':
        this.formula.push({ type, workflowName: '', inputExpression: '' });
        break;
      case 'loopWorkflow':
        this.formula.push({
          type,
          arrayField: '',
          itemVar: 'item',
          workflowName: '',
          inputFields: [],
        });
        break;
      case 'aggregate':
        this.formula.push({
          type,
          arrayField: '',
          selectorField: '',
          agg: 'Sum',
        });
        break;
      case 'updateJson':
        this.formula.push({ type, baseObj: '', updates: [] });
        break;
      default:
        this.formula.push({ type, source: '', value: '' });
    }
    this.updateExpression();
  }

  onStepTypeChange(step: FormulaStep) {
    if (step.type === 'lookup' && !step.lookup) {
      step.lookup = { globalParam: '', table: '', match: [], returnColumn: '' };
    }
    if (step.type === 'condition') {
      if (!step.conditions) step.conditions = [{ if: '', then: '' }];
      if (!step.else) step.else = '';
    }
    if (step.type === 'cacheSet') {
      step.cacheKey = 'globalVariable';
      if (!step.valueExpression && this.availableLocals.length) {
        step.valueExpression = this.availableLocals[0].name;
      }
    }
    if (step.type === 'cacheGet') {
      step.cacheKey = 'globalVariable';
    }
    if (['cacheSetDecimal'].includes(step.type)) {
      step.cacheKey = 'globalVariable';
      if (!step.valueExpression && this.availableLocals.length) {
        step.valueExpression = this.availableLocals[0].name;
      }
    }
    if (['cacheGetDecimal', 'cacheGetAny'].includes(step.type)) {
      step.cacheKey = 'globalVariable';
    }

    if (step.type === 'workflowCall' && !step.workflowName) {
      step.workflowName = '';
      step.inputExpression = '';
    }
    if (step.type === 'loopWorkflow' && !step.inputFields) {
      step.arrayField = '';
      step.itemVar = 'item';
      step.workflowName = '';
      step.inputFields = [];
    }
    if (step.type === 'aggregate' && !step.arrayField) {
      step.arrayField = '';
      step.selectorField = '';
      step.agg = 'Sum';
    }
    if (step.type === 'updateJson' && !step.updates) {
      step.baseObj = '';
      step.updates = [];
    }
    this.updateExpression();
  }

  removeStep(index: number) {
    this.formula.splice(index, 1);
    this.updateExpression();
  }

  addInputField(step: FormulaStep) {
    if (!step.inputFields) step.inputFields = [];
    step.inputFields.push({ key: '', sourceField: '' });
    this.updateExpression();
  }

  removeInputField(step: FormulaStep, index: number) {
    if (step.inputFields) step.inputFields.splice(index, 1);
    this.updateExpression();
  }

  addUpdate(step: FormulaStep) {
    if (!step.updates) step.updates = [];
    step.updates.push({ path: '', valueSource: '' });
    this.updateExpression();
  }

  removeUpdate(step: FormulaStep, index: number) {
    if (step.updates) step.updates.splice(index, 1);
    this.updateExpression();
  }

  updateLookupTable(step: FormulaStep) {
    if (step.lookup && step.lookup.globalParam) {
      const param = this.availableGlobals.find(
        (g) => g.name === step.lookup!.globalParam
      );
      step.lookup.table = param ? param.table : '';
    } else {
      step.lookup!.table = '';
    }
    this.updateExpression();
  }

  getColumnsForGlobalParam(
    globalParam: string
  ): { name: string; dataType: string }[] {
    const param = this.availableGlobals.find((g) => g.name === globalParam);
    return param && param.table && this.data.tableColumns[param.table]
      ? this.data.tableColumns[param.table]
      : [];
  }

  getOperatorsForMatch(globalParam: string, columnName: string): string[] {
    const columns = this.getColumnsForGlobalParam(globalParam);
    const col = columns.find((c) => c.name === columnName);

    if (!col) return ['==', '!=']; // fallback

    switch (col.dataType.toLowerCase()) {
      case 'string':
        return ['==', '!=', 'Contains', 'StartsWith', 'EndsWith'];
      case 'number':
      case 'int':
      case 'decimal':
      case 'float':
        return ['==', '!=', '>', '<', '>=', '<='];
      case 'date':
      case 'datetime':
        return ['==', '!=', '>', '<', '>=', '<='];
      case 'boolean':
        return ['==', '!='];
      default:
        return ['==', '!='];
    }
  }

  private isNumeric(name: string): boolean {
    const numVars = [
      'Age',
      'Term_Years',
      'Sum_Assured',
      'currentPremium',
      'updatedPremium',
      'occupationFactor',
    ];
    return numVars.includes(name);
  }

  private isArray(name: string): boolean {
    const arrayVars = ['membersWisePremiums', 'members'];
    return arrayVars.includes(name);
  }

  updateExpression() {
    this.expression = this.compileFormula();
    if (this.data.control) this.data.control.setValue(this.expression);
  }

  compileFormula(): string {
    let expr = '';
    this.formula.forEach((step) => {
      switch (step.type) {
        case 'value':
          if (step.source === 'constant') {
            expr +=
              typeof step.value === 'string' ? `"${step.value}"` : step.value;
          } else {
            expr += this.isNumeric(step.source || '')
              ? `Convert.ToDecimal(${step.source}.ToString())`
              : `${step.source}.ToString()`;
          }
          break;

        case 'operation':
          expr += ` ${step.operator} `;
          break;

        case 'condition':
          if (!step.conditions?.length) break;
          const format = (v: any) =>
            typeof v === 'string' && !v.endsWith('M') ? `\\"${v}\\"` : v;
          let condExpr = '';
          step.conditions.forEach(
            (c, i) =>
              (condExpr +=
                i === 0
                  ? `(${c.if} ? ${format(c.then)}`
                  : ` : (${c.if} ? ${format(c.then)}`)
          );
          condExpr += ` : ${format(step.else ?? '')})`;
          expr += condExpr;
          break;

        case 'lookup':
          if (step.lookup && step.lookup.globalParam) {
            const param = this.availableGlobals.find(
              (g) => g.name === step.lookup!.globalParam
            );
            const table = param ? param.table : '';
            const conditions = step.lookup.match
              .map(
                (m) =>
                  `Utils.CleanString(p["${m.column}"]) ${m.operator || '=='} ${
                    m.value
                  }.ToString()`
              )
              .join(' && ');
            expr += `Utils.ParseDecimal(${step.lookup.globalParam}.FirstOrDefault(p => (${conditions}))["${step.lookup.returnColumn}"])`;
          }
          break;

        case 'cacheSet':
          if (step.cacheKey && step.valueExpression) {
            expr += `CacheService.Set(${step.cacheKey}, ${
              this.isNumeric(step.valueExpression)
                ? `Convert.ToDecimal(${step.valueExpression}.ToString())`
                : step.valueExpression
            })`;
          }
          break;

        case 'cacheGet':
          if (step.cacheKey) {
            expr += `CacheService.Get(${step.cacheKey})`;
          }
          break;

        case 'cacheSetDecimal':
          if (step.cacheKey && step.valueExpression) {
            expr += `CacheService.SetDecimal(${step.cacheKey}, ${
              this.isNumeric(step.valueExpression)
                ? `Convert.ToDecimal(${step.valueExpression}.ToString())`
                : step.valueExpression
            })`;
          }
          break;

        case 'cacheGetDecimal':
          if (step.cacheKey) {
            expr += `CacheService.GetDecimal(${step.cacheKey})`;
          }
          break;

        case 'cacheGetAny':
          if (step.cacheKey) {
            expr += `CacheService.GetAny(${step.cacheKey})`;
          }
          break;

        case 'workflowCall':
          const wfInput = step.inputExpression
            ? step.inputExpression
            : 'Utils.ParseJson("{}")';
          expr += `Utils.ParseJson(WorkflowExecutionService.ExecuteWorkflow("${step.workflowName}", ${wfInput}))`;
          break;
case 'loopWorkflow':
  const item = step.itemVar || 'member';

  const fields =
    step.inputFields
      ?.map((f) => {
        const source =
          f.sourceField === 'workflowData'
            ? 'workflowData'
            : `${item}.${f.sourceField}`;

        // Proper escaping for quotes in JSON string
        return `\\\"${f.key}\\\": \" + Utils.Stringify(${source}) +\"`;
      })
      .join(', ') || '';

  expr += `workflowData.${step.arrayField}.Select(${item} => Utils.ParseJson(WorkflowExecutionService.ExecuteWorkflow(\"${step.workflowName}\", Utils.ParseJson(\"{${fields}}\")))).ToArray()`;
  break;

        case 'aggregate':
          const selector = step.selectorField
            ? `x => Convert.ToDecimal(x.${step.selectorField}.ToString())`
            : 'x => x';
          expr += `${step.arrayField}.Select(${selector}).${step.agg}()`;
          break;

 case 'updateJson':
  if (step.updates?.length) {
    const updatesJson = step.updates
      .map(
        u =>
          `\\\"path\\\": \\\"${u.path}\\\", \\\"value\\\": \" + Utils.Stringify(${u.valueSource}) +\ "`
      )
      .map(s => `{${s}}`)
      .join(',');

    expr += `Utils.ParseJson(\"[${updatesJson}]\")`;
  }
  break;


      }
    });
    return expr;
  }

  saveFormula() {
    this.updateExpression();
    this.dialogRef.close();
  }

  close() {
    this.dialogRef.close();
  }
}
