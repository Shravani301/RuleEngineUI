import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RuleService } from '../services/rule.service';
import { MatDialog } from '@angular/material/dialog';
import { ExpressionEditorDialogComponent } from '../expression-editor-dialog/expression-editor-dialog.component';
import { JsonEditorDialogComponent } from '../json-editor-dialog/json-editor-dialog.component';
import { MetadataService } from '../services/metadata.service';

// Interfaces for actions structure
interface ContextValue {
  [key: string]: { Expression: string };
}

interface OnSuccess {
  name: string;
  context: { Value: ContextValue };
}

interface Action {
  onSuccess?: OnSuccess;
  onFailure?: any;
}

@Component({
  selector: 'app-rule-editor',
  templateUrl: './rule-editor.component.html',
  styleUrls: ['./rule-editor.component.scss'],
})
export class RuleEditorComponent implements OnInit {
  form: FormGroup;
  loading = false;
  ruleId: Number | null = null;
  saving = false;
  testInput = '{}';
  testOutput: any = null;
  error: string | null = null;
  editMode: 'form' | 'json' | 'flowchart' = 'form'; // default to form
  workflowJson: any = null;
  isNew = false;
  workflowJsonString: string = '';
  tables: string[] = [];
  readonly = false;

  private tableData: { [key: string]: any[] } = {};
  public tableColumns: { [key: string]: { name: string; dataType: string }[] } =
    {};

  mandatoryRuleMND1 = {
    ruleName: "MND1: Mandatory Create Output Don't Touch this(UF)",
    enabled: true,
    errorMessage: null,
    ruleCode: null,
    ruleExpressionType: 'LambdaExpression',
    localParams: [
      {
        name: 'finalOutput',
        expression: 'CacheService.SetDecimal(globalVariable, 0M)',
      },
    ],
    expression: 'true',
    successEvent: null,
    actions: null as Action | null,
  };

  mandatoryRuleMND2 = {
    ruleName: "MND2: Mandatory Output Variable Don't Touch this",
    enabled: true,
    errorMessage: null,
    ruleCode: null,
    ruleExpressionType: 'LambdaExpression',
    localParams: null,
    expression: 'true',
    successEvent: null,
    actions: {
      onSuccess: {
        name: 'JsonOutput',
        context: {
          Value: {
            CalculatedValue: {
              Expression: 'CacheService.GetAny(globalVariable)',
            },
          },
        },
      },
      onFailure: null,
    } as Action,
  };

  constructor(
    private fb: FormBuilder,
    private api: RuleService,
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private metadataService: MetadataService
  ) {
    this.form = this.fb.group({
      workflowName: ['', Validators.required],
      rules: this.fb.array([]),
      globalParams: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.metadataService.getPreloadedTables().subscribe({
      next: (result) => {
        this.tableData = result;
        this.tables = Object.keys(result);
        for (const table in result) {
          if (result[table] && Array.isArray(result[table])) {
            this.tableColumns[table] =
              result[table].map((column: any) => ({
                name: column.columnName,
                dataType: column.dataType || 'string',
              })) || [];
          } else {
            this.tableColumns[table] = [];
            console.warn(`No valid column data found for table ${table}`);
          }
        }
        console.log('Available tables:', this.tables);
        console.log('Table columns:', this.tableColumns);

        this.route.queryParamMap.subscribe((qm) => {
          this.editMode =
            (qm.get('mode') as 'form' | 'json' | 'flowchart') || 'form';
          const viewOnly = qm.get('viewOnly') === 'true';

          if (this.editMode === 'flowchart' && viewOnly) {
            this.readonly = true;
          }
        });

        // Load rule after tables are available
        this.route.paramMap.subscribe((pm) => {
          const id = pm.get('id');
          this.isNew = !id;
          this.ruleId = id ? Number(id) : null;
          this.route.queryParamMap.subscribe((qm) => {
            this.editMode =
              (qm.get('mode') as 'form' | 'json' | 'flowchart') || 'form';

            if (this.editMode === 'json') {
              if (id) {
                this.isNew = false;
                this.api.get(this.ruleId!).subscribe({
                  next: (res: any) => {
                    this.workflowJson = res.data.workflowJson;
                    this.openJsonEditorDialog();
                  },
                  error: () => {
                    /* handle error */
                  },
                });
              } else {
                this.isNew = true;
                this.workflowJson = {
                  workflowName: '',
                  ruleExpressionType: 0,
                  globalParams: [],
                  rules: [this.mandatoryRuleMND1, this.mandatoryRuleMND2],
                };
                this.openJsonEditorDialog();
              }
            }

            if (this.editMode === 'form') {
              if (!id) {
                this.addMandatoryRules();
                this.addRule();
              } else {
                this.loadRule(Number(id));
              }
            }
            if (this.editMode === 'flowchart') {
              if (!id) {
                this.workflowJson = {
                  workflowName: '',
                  ruleExpressionType: 0,
                  globalParams: [],
                  rules: [this.mandatoryRuleMND1, this.mandatoryRuleMND2],
                };
              } else {
                this.loadRule(Number(id));
              }
            }
          });
        });
      },
      error: (err) => {
        console.error('Error fetching table data:', err);
      },
    });
  }

  get globalParams(): FormArray {
    return this.form.get('globalParams') as FormArray;
  }
  get rules(): FormArray {
    return this.form.get('rules') as FormArray;
  }

  createGlobalParamGroup(param?: any) {
    // Extract table name from expression if not provided
    let tableValue =
      param?.table || this.extractTableFromExpression(param?.expression) || '';

    const group = this.fb.group({
      name: [param?.name || '', Validators.required],
      table: [tableValue, Validators.required],
      expression: [param?.expression || ''],
    });

    // Subscribe to table changes for dynamic expression updates
    group.get('table')?.valueChanges.subscribe((tableName) => {
      if (tableName && this.tables.includes(tableName)) {
        const expr = `Utils.JsonNodeToArray(CacheService.Get("${tableName}"))`;
        group.get('expression')?.setValue(expr, { emitEvent: false });
      }
    });

    return group;
  }

  addGlobalParam(param?: any) {
    this.globalParams.push(this.createGlobalParamGroup(param));
  }

  removeGlobalParam(index: number) {
    this.globalParams.removeAt(index);
  }
  createRuleGroup(rule?: any) {
    let outputKey = 'CalculatedValue';
    let expressionValue = 'CacheService.Get(globalVariable)';

    if (rule?.actions?.onSuccess?.context?.Value) {
      const valueObj = rule.actions.onSuccess.context.Value;
      outputKey = Object.keys(valueObj)[0] || 'CalculatedValue';
      expressionValue =
        valueObj[outputKey]?.Expression || 'CacheService.Get(globalVariable)';
    }

    return this.fb.group({
      ruleName: [rule?.ruleName || '', Validators.required],
      enabled: [rule?.enabled ?? true],
      errorMessage: [rule?.errorMessage || ''],
      ruleCode: [rule?.ruleCode || ''],
      expression: [rule?.expression || '', Validators.required],
      successEvent: [rule?.successEvent || ''], // Non-mandatory
      localParams: this.fb.array(
        (rule?.localParams || []).map((p: any) =>
          this.fb.group({
            name: [p.name, Validators.required],
            expression: [p.expression, Validators.required],
          })
        )
      ),
      actions: this.fb.group({
        onSuccess: this.fb.group({
          name: [rule?.actions?.onSuccess?.name || 'JsonOutput'],
          context: this.fb.group({
            Value: this.fb.group({
              outputKey: [outputKey, Validators.required],
              Expression: [expressionValue, Validators.required],
            }),
          }),
        }),
        onFailure: [rule?.actions?.onFailure || null],
      }),
    });
  }

  addMandatoryRules() {
    this.rules.clear();
    this.rules.push(this.createRuleGroup(this.mandatoryRuleMND1));
    this.rules.push(this.createRuleGroup(this.mandatoryRuleMND2));
  }

  addRule(rule?: any) {
    this.rules.insert(this.rules.length - 1, this.createRuleGroup(rule));
  }

  removeRule(index: number) {
    if (index === 0 || index === this.rules.length - 1) {
      this.error = 'Cannot remove mandatory rules (MND1 or MND2).';
      return;
    }
    this.rules.removeAt(index);
  }

  getLocalParams(ruleIndex: number): FormArray {
    return this.rules.at(ruleIndex).get('localParams') as FormArray;
  }

  addLocalParam(ruleIndex: number) {
    this.getLocalParams(ruleIndex).push(
      this.fb.group({
        name: ['', Validators.required],
        expression: ['', Validators.required],
      })
    );
  }

  removeLocalParam(ruleIndex: number, paramIndex: number) {
    this.getLocalParams(ruleIndex).removeAt(paramIndex);
  }

  loadRule(id: Number) {
    this.loading = true;
    this.api.get(id).subscribe({
      next: (response: any) => {
        this.workflowJson = response.data.workflowJson;

        if (this.editMode === 'form') {
          const wf = response.data.workflowJson;

          this.form.patchValue({ workflowName: wf.workflowName || '' });

          // Handle MND2 rule as before
          const mnd2Rule = (wf.rules || []).find(
            (r: any) => r.ruleName === this.mandatoryRuleMND2.ruleName
          );

          let outputKey = 'CalculatedValue';
          let expression = 'CacheService.GetAny(globalVariable)';

          if (mnd2Rule?.actions?.onSuccess?.context?.Value) {
            const keys = Object.keys(mnd2Rule.actions.onSuccess.context.Value);
            if (keys.length) {
              outputKey = keys[0];
              expression =
                mnd2Rule.actions.onSuccess.context.Value[outputKey]
                  ?.Expression || expression;
            }
          }

          const updatedMND2 = {
            ...this.mandatoryRuleMND2,
            actions: {
              onSuccess: {
                name: 'JsonOutput',
                context: {
                  Value: {
                    [outputKey]: { Expression: expression },
                  },
                },
              },
              onFailure: null,
            },
          };

          // Clear and set mandatory rules
          this.rules.clear();
          this.rules.push(this.createRuleGroup(this.mandatoryRuleMND1));
          this.rules.push(this.createRuleGroup(updatedMND2));

          (wf.rules || []).forEach((r: any) => {
            if (
              r.ruleName !== this.mandatoryRuleMND1.ruleName &&
              r.ruleName !== this.mandatoryRuleMND2.ruleName
            ) {
              this.addRule(r);
            }
          });

          // Clear existing global params
          while (this.globalParams.length) this.globalParams.removeAt(0);

          // Load global params with table extracted from expression
          (wf.globalParams || []).forEach((p: any) => {
            const tableName = this.extractTableFromExpression(p.expression);
            this.addGlobalParam({
              name: p.name,
              table:
                tableName && this.tables.includes(tableName) ? tableName : '',
              expression: p.expression,
            });
          });

          // Ensure form controls are updated after tables are loaded
          setTimeout(() => {
            this.globalParams.controls.forEach((control, index) => {
              const tableName = this.extractTableFromExpression(
                wf.globalParams[index]?.expression
              );
              if (tableName && this.tables.includes(tableName)) {
                control.get('table')?.setValue(tableName, { emitEvent: false });
              } else {
                console.warn(
                  `Table ${tableName} not found in available tables:`,
                  this.tables
                );
              }
            });
          }, 0);
        }

        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        this.error = 'Error loading rule.';
      },
    });
  }

  private extractTableFromExpression(expression: string): string | null {
    if (!expression) return null;

    // Pattern: Utils.JsonNodeToArray(CacheService.Get("tableName"))
    const match = expression.match(/CacheService\.Get\(["'`]([^"'`]+)["'`]\)/);
    return match && match[1] ? match[1] : null;
  }

  assemblePayload() {
    const model = this.form.value;
    return {
      workflowJson: {
        workflowName: model.workflowName,
        ruleExpressionType: 0,
        globalParams: (model.globalParams || []).map((p: any) => ({
          name: p.name,
          expression: p.expression,
        })),
        rules: model.rules.map((r: any) => {
          const rule: {
            ruleName: string;
            ruleCode: string | null;
            enabled: boolean;
            errorMessage: string | null;
            ruleExpressionType: string;
            localParams: { name: string; expression: string }[];
            expression: string | null;
            successEvent: string | null;
            actions: Action | null;
          } = {
            ruleName: r.ruleName,
            ruleCode: r.ruleCode || null,
            enabled: r.enabled,
            errorMessage: r.errorMessage || null,
            ruleExpressionType: 'LambdaExpression',
            localParams: (r.localParams || []).map((p: any) => ({
              name: p.name,
              expression: p.expression,
            })),
            expression: r.expression || null,
            successEvent: r.successEvent || null,
            actions: null,
          };
          if (r.ruleName === this.mandatoryRuleMND2.ruleName) {
            rule.actions = {
              onSuccess: {
                name: r.actions.onSuccess.name,
                context: {
                  Value: {
                    [r.actions.onSuccess.context.Value.outputKey]: {
                      Expression: r.actions.onSuccess.context.Value.Expression,
                    },
                  },
                },
              },
              onFailure: r.actions.onFailure,
            };
          }
          return rule;
        }),
      },
      active: true,
    };
  }

  save() {
    if (this.editMode !== 'form') {
      this.error = 'Use "Save Workflow" in JSON mode to save changes.';
      return;
    }
    this.saving = true;
    const payload = this.assemblePayload();
    const apiCall = this.ruleId
      ? this.api.update(this.ruleId, payload)
      : this.api.create(payload);

    apiCall.subscribe({
      next: (response: any) => {
        this.saving = false;
        this.ruleId = this.ruleId || response.data?.id;
        this.router.navigate(['/rules']);
      },
      error: (err) => {
        this.saving = false;
        console.error(err);
        this.error = 'Save failed';
      },
    });
  }

  openJsonEditorDialog() {
    const data = {
      workflow: this.isNew
        ? {
            workflowName: '',
            ruleExpressionType: 0,
            globalParams: [],
            rules: [this.mandatoryRuleMND1, this.mandatoryRuleMND2],
          }
        : this.workflowJson,
      isNew: this.isNew,
    };

    const dialogRef = this.dialog.open(JsonEditorDialogComponent, {
      width: '900px',
      data,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.workflowJson = result;
        this.saveJson();
      }
    });
  }

  saveJson() {
    try {
      const payload = { workflowJson: this.workflowJson, active: true };
      const apiCall = this.isNew
        ? this.api.create(payload)
        : this.api.update(this.ruleId!, payload);

      apiCall.subscribe({
        next: () => this.router.navigate(['/rules']),
        error: (err) => {
          this.error = 'Save failed';
          console.error(err);
        },
      });
    } catch (e) {
      this.error = 'Invalid JSON, please fix errors';
    }
  }
  saveFlowchartWorkflow(workflow: any) {
    this.workflowJson = workflow;
    this.saveJson();
  } // Reuse your existing saveJson() logic }

  cancelJson() {
    this.router.navigate(['/rules']);
  }

  runTest() {
    if (!this.ruleId) {
      this.error = 'Save the workflow first to run tests.';
      return;
    }
    let inputObj = {};
    try {
      inputObj = JSON.parse(this.testInput || '{}');
    } catch (e) {
      this.error = 'Invalid JSON in test input';
      return;
    }

    this.api.testRun(this.ruleId, inputObj).subscribe({
      next: (out) => {
        this.testOutput = out;
        this.error = null;
      },
      error: (err) => {
        this.testOutput = null;
        this.error =
          'Test run failed: ' +
          (err?.error?.message || err?.message || 'unknown');
      },
    });
  }

  getLocalParamNames(
    ruleIndex: number,
    excludeIndex?: number
  ): { name: string }[] {
    return this.getLocalParams(ruleIndex)
      .controls.map((c, idx) => ({ name: c.get('name')?.value || '' }))
      .filter((_, idx) => idx !== excludeIndex);
  }

  getGlobalParamNames(): { name: string; table: string }[] {
    return this.globalParams.controls.map((c) => ({
      name: c.get('name')?.value || '',
      table: c.get('table')?.value || '',
    }));
  }

  openExpressionDialog(ruleIndex: number, paramIndex: number) {
    const control = this.getLocalParams(ruleIndex)
      .at(paramIndex)
      .get('expression');
    this.dialog.open(ExpressionEditorDialogComponent, {
      width: '900px',
      data: {
        control,
        globals: this.getGlobalParamNames(),
        locals: this.getLocalParamNames(ruleIndex, paramIndex),
        tableColumns: this.tableColumns,
      },
    });
  }
}
