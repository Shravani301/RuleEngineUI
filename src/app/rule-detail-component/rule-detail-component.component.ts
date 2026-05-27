import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RuleService } from '../services/rule.service';
import { ApiResponse } from '../Interfaces/ApiResponse';
import { FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { MetadataService } from '../services/metadata.service';

@Component({
  selector: 'app-rule-detail-component',
  templateUrl: './rule-detail-component.component.html',
  styleUrls: ['./rule-detail-component.component.scss']
})
export class RuleDetailComponentComponent implements OnInit {
  rule: any = {};
  loading = false;
  mode: 'form' | 'json' = 'form';   // view mode
  form: FormGroup;
  tables: string[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private ruleService: RuleService,
    private fb: FormBuilder,
    private metadataService: MetadataService
  ) {
    this.form = this.fb.group({
      workflowName: [''],
      rules: this.fb.array([]),
      globalParams: this.fb.array([])
    });
  }

  get globalParams(): FormArray { return this.form.get('globalParams') as FormArray; }
  get rules(): FormArray { return this.form.get('rules') as FormArray; }

  getLocalParams(ruleIndex: number): FormArray {
    return this.rules.at(ruleIndex).get('localParams') as FormArray;
  }

  ngOnInit(): void {
    this.metadataService.getPreloadedTables().subscribe({
      next: (result) => {
        this.tables = Object.keys(result);
      },
      error: (err) => {
        console.error('Failed to load tables:', err);
        this.tables = [];
      }
    });

    const id = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    this.mode = (this.activatedRoute.snapshot.queryParamMap.get('mode') === 'json') ? 'json' : 'form';

    if (id) {
      this.loadRule(id);
    }
  }

  loadRule(id: Number): void {
    this.loading = true;
    this.ruleService.get(id).subscribe({
      next: (response: ApiResponse) => {
        this.rule = response.data;
        if (this.mode === 'form') {
          this.populateForm(this.rule.workflowJson);
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading rule details:', err);
        this.loading = false;
      }
    });
  }

  populateForm(workflow: any) {
    if (!workflow) return;
    this.form.patchValue({ workflowName: workflow.workflowName || '' });

    // reset arrays
    this.rules.clear();
    this.globalParams.clear();

    (workflow.rules || []).forEach((r: any) => {
      this.rules.push(this.fb.group({
        ruleName: [r.ruleName],
        ruleCode: [r.ruleCode],
        enabled: [r.enabled],
        errorMessage: [r.errorMessage],
        expression: [r.expression],
        localParams: this.fb.array(
          (r.localParams || []).map((p: any) =>
            this.fb.group({ name: [p.name], expression: [p.expression] })
          )
        ),
        actions: this.fb.group({
          onSuccess: this.fb.group({
            name: [r?.actions?.onSuccess?.name || 'JsonOutput'],
            context: this.fb.group({
              Value: this.fb.group({
                outputKey: [r?.actions?.onSuccess?.context?.Value ? Object.keys(r.actions?.onSuccess?.context?.Value)[0] : 'CalculatedValue'],
                Expression: [r?.actions?.onSuccess?.context?.Value?.CalculatedValue?.Expression || 'CacheService.Get(globalVariable)']
              })
            })
          }),
          onFailure: [r?.actions?.onFailure || null]
        })
      }));
    });

    (workflow.globalParams || []).forEach((p: any) => {
      this.globalParams.push(this.fb.group({
        name: [p.name],
        table: [p.table],
        expression: [p.expression]
      }));
    });
  }
}