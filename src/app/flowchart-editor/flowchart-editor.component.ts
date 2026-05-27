import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Node, Edge, GraphComponent } from '@swimlane/ngx-graph';
import { Subject } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GlobalParamsDialogComponent } from '../global-params-dialog/global-params-dialog.component';
import { ExpressionEditorDialogComponent } from '../expression-editor-dialog/expression-editor-dialog.component';
import { ExpressionEditorComponent } from '../expression-editor/expression-editor.component';

export interface Action {
  onSuccess?: {
    name: string;
    context: { Value: { [key: string]: { Expression: string } } };
  };
  onFailure?: any;
}

export interface WorkflowRule {
  ruleName: string;
  enabled: boolean;
  expression?: string;
  errorMessage?: string;
  successEvent?: string;
  localParams?: { name: string; expression: string }[];
  actions?: Action | null;
  next?: number[];
}

export interface Workflow {
  workflowName: string;
  rules: WorkflowRule[];
  globalParams?: { name: string; expression: string }[];
}

@Component({
  selector: 'app-flowchart-editor',
  templateUrl: './flowchart-editor.component.html',
  styleUrls: ['./flowchart-editor.component.scss'],
})
export class FlowchartEditorComponent implements OnChanges {
  @Input() workflow: Workflow | null = null;
  @Input() tableColumns: { [key: string]: any[] } = {};
  @Input() availableTables: string[] = [];
  @Input() mandatoryRuleMND1Name =
    "MND1: Mandatory Create Output Don't Touch this(UF)";
  @Input() mandatoryRuleMND2Name =
    'MND2: Mandatory Output Variable Don\'t Touch this';
  @Output() workflowUpdated = new EventEmitter<Workflow>();
  @Output() saveWorkflow = new EventEmitter<Workflow>();
  @ViewChild(GraphComponent) graphComponent!: GraphComponent;
  @Input() readonly = false;


  nodes: Node[] = [];
  links: Edge[] = [];
  update$ = new Subject<boolean>();
  selectedNodeIndex: number | null = null;
  ruleForm!: FormGroup;
  enforceSequential = true;

  layoutSettings = {
    orientation: 'TB',
    dagre: { rankDir: 'TB', nodeSep: 50, rankSep: 100 },
  };

  constructor(private dialog: MatDialog, private fb: FormBuilder) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['workflow']?.currentValue && this.workflow) {
      this.workflow.rules?.forEach((r) => (r.next = r.next || []));
      if (this.enforceSequential) this.rebuildSequentialLinks();
      this.buildGraph();
      this.initRuleForm();
    }
  }

  /** ================= GRAPH HANDLING ================= */

  private buildGraph(): void {
    if (!this.workflow) return;

    this.nodes = this.workflow.rules.map((r, i) => ({
      id: `rule-${i}`,
      label: r.ruleName,
      data: {
        ...r,
        originalIndex: i,
        stepLabel: `Rule ${i + 1}`,
      },
      dimension: { width: 220, height: 90 },
    }));

    this.links = this.workflow.rules.flatMap((r, i) =>
      (r.next || []).map((n) => ({
        id: `link-${i}-${n}`,
        source: `rule-${i}`,
        target: `rule-${n}`,
      }))
    );

    this.update$.next(true);
  }

  private rebuildSequentialLinks(): void {
    if (!this.workflow) return;
    this.workflow.rules.forEach(
      (r, i) => (r.next = i < this.workflow!.rules.length - 1 ? [i + 1] : [])
    );
  }

  /** ================= TOOLBAR ACTIONS ================= */

addRule(): void {
  if (!this.workflow) return;

  const newRule: WorkflowRule = {
    ruleName: 'New Rule',
    enabled: true,
    expression: 'true',
    next: [],
  };

  let insertIndex = this.workflow.rules.length; // default: end

  if (this.selectedNodeIndex !== null) {
    insertIndex = this.selectedNodeIndex + 1; // insert after selected node
  } else {
    const idx = this.workflow.rules.findIndex(
      (r) => r.ruleName === this.mandatoryRuleMND2Name
    );
    if (idx !== -1) insertIndex = idx; // keep MND2 at the end
  }

  this.workflow.rules.splice(insertIndex, 0, newRule);

  if (this.enforceSequential) this.rebuildSequentialLinks();
  this.buildGraph();
  this.emitWorkflow();

  // Automatically select the newly added node
  this.selectedNodeIndex = insertIndex;
  this.populateInspectorFromRule(insertIndex);
}

  deleteSelectedRule(): void {
    if (!this.workflow || this.selectedNodeIndex === null) return;
    if (this.isMandatory(this.selectedNodeIndex))
      return alert('Cannot delete mandatory rule.');
    this.workflow.rules.splice(this.selectedNodeIndex, 1);
    if (this.enforceSequential) this.rebuildSequentialLinks();
    this.selectedNodeIndex = null;
    this.buildGraph();
    this.emitWorkflow();
  }

  saveFlowchart(): void {
    if (!this.workflow) return;

    // ✅ Validate workflow name
    if (!this.workflow.workflowName?.trim()) {
      alert('Please enter a workflow name before saving.');
      return;
    }

    // Emit full workflow to parent
    this.saveWorkflow.emit(JSON.parse(JSON.stringify(this.workflow)));
  }

  /** ================= NODE / INSPECTOR ================= */

  onNodeClick(node: Node): void {
    const idx = node.data?.originalIndex;
    if (idx === undefined) return;
    this.selectedNodeIndex = idx;
    this.populateInspectorFromRule(idx);
  }

  private initRuleForm(): void {
    this.ruleForm = this.fb.group({
      ruleName: ['', Validators.required],
      enabled: [true],
      errorMessage: [''],
      expression: [''],
      successEvent: [''],
      localParams: this.fb.array([]),
      actions: this.fb.group({
        onSuccess: this.fb.group({
          name: ['JsonOutput'],
          context: this.fb.group({
            Value: this.fb.group({
              outputKey: ['CalculatedValue'],
              Expression: ['CacheService.Get(globalVariable)'],
            }),
          }),
        }),
        onFailure: [null],
      }),
    });
  }

  get localParamsFA(): FormArray {
    return this.ruleForm.get('localParams') as FormArray;
  }

  private populateInspectorFromRule(i: number): void {
    const r = this.workflow!.rules[i];
    const lp = this.fb.array(
      (r.localParams || []).map((p) =>
        this.fb.group({ name: [p.name], expression: [p.expression] })
      )
    );
    const act = this.fb.group({
      onSuccess: this.fb.group({
        name: [r.actions?.onSuccess?.name || 'JsonOutput'],
        context: this.fb.group({
          Value: this.fb.group({
            outputKey: [
              Object.keys(
                r.actions?.onSuccess?.context?.Value || { CalculatedValue: {} }
              )[0],
            ],
            Expression: [
              Object.values(
                r.actions?.onSuccess?.context?.Value || {
                  CalculatedValue: {
                    Expression: 'CacheService.Get(globalVariable)',
                  },
                }
              )[0]['Expression'],
            ],
          }),
        }),
      }),
      onFailure: [r.actions?.onFailure || null],
    });
    this.ruleForm.setControl('localParams', lp);
    this.ruleForm.setControl('actions', act);
    this.ruleForm.patchValue(r);
  }

  saveInspectorToRule(): void {
    if (!this.workflow || this.selectedNodeIndex === null) return;
    const i = this.selectedNodeIndex;
    const v = this.ruleForm.value;
    const r = this.workflow.rules[i];

    if (!this.isMandatory(i)) {
      r.ruleName = v.ruleName;
      r.enabled = v.enabled;
    }

    Object.assign(r, {
      errorMessage: v.errorMessage,
      expression: v.expression,
      successEvent: v.successEvent,
      localParams: v.localParams,
    });

    if (this.isMND2(i)) {
      r.actions = {
        onSuccess: {
          name: v.actions.onSuccess.name,
          context: {
            Value: {
              [v.actions.onSuccess.context.Value.outputKey]: {
                Expression: v.actions.onSuccess.context.Value.Expression,
              },
            },
          },
        },
        onFailure: v.actions.onFailure,
      };
    }

    this.emitWorkflow();
    this.buildGraph();
  }

  clearInspector(): void {
    this.selectedNodeIndex = null;
    this.ruleForm.reset();
  }

  addLocalParam(): void {
    this.localParamsFA.push(this.fb.group({ name: [''], expression: [''] }));
  }

  removeLocalParam(i: number): void {
    this.localParamsFA.removeAt(i);
  }

  /** ================= DIALOGS ================= */

  openExpressionDialog(i: number): void {
    const ctrl = this.localParamsFA.at(i).get('expression');
    this.dialog.open(ExpressionEditorDialogComponent, {
      width: '900px',
      data: {
        control: ctrl,
        globals: this.workflow?.globalParams || [],
        locals: this.localParamsFA.controls
          .map((c, j) => ({ name: c.get('name')?.value || '' }))
          .filter((_, j) => j !== i),
        tableColumns: this.tableColumns,
      },
    });
  }

  openGlobalParamsDialog(): void {
    const ref = this.dialog.open(GlobalParamsDialogComponent, {
      width: '900px',
      data: {
        params: JSON.parse(
          JSON.stringify(this.workflow?.globalParams || [])
        ),
        availableTables: this.availableTables,
      },
    });

    ref.afterClosed().subscribe((r) => {
      if (r && this.workflow) {
        this.workflow.globalParams = r;
        this.emitWorkflow();
        this.buildGraph();
      }
    });
  }

  /** ================= HELPERS ================= */

  private emitWorkflow(): void {
    if (this.workflow)
      this.workflowUpdated.emit(JSON.parse(JSON.stringify(this.workflow)));
  }

  isMandatory(i: number): boolean {
    const r = this.workflow?.rules[i];
    return (
      r?.ruleName === this.mandatoryRuleMND1Name ||
      r?.ruleName === this.mandatoryRuleMND2Name
    );
  }

  isMND2(i: number): boolean {
    const r = this.workflow?.rules[i];
    return r?.ruleName === this.mandatoryRuleMND2Name;
  }
}
