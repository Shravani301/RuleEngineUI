import { Component, Inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-global-params-dialog',
  templateUrl: './global-params-dialog.component.html',
  styleUrls: ['./global-params-dialog.component.scss']
})
export class GlobalParamsDialogComponent {
  form: FormGroup;
  availableTables: string[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<GlobalParamsDialogComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: { params: { name: string; expression: string; table?: string }[]; availableTables: string[] }
  ) {
    this.availableTables = data.availableTables || [];
    this.form = this.fb.group({
      globalParams: this.fb.array(data.params.map(p => this.createParamGroup(p)))
    });
  }

  get globalParams(): FormArray {
    return this.form.get('globalParams') as FormArray;
  }

  createParamGroup(param?: any): FormGroup {
    const group = this.fb.group({
      name: [param?.name || '', Validators.required],
      table: [param?.table || '', Validators.required],
      expression: [param?.expression || '']
    });

    // Auto-update expression when table changes
    group.get('table')?.valueChanges.subscribe(tableName => {
      if (tableName) {
        const expr = `Utils.JsonNodeToArray(CacheService.Get("${tableName}"))`;
        group.get('expression')?.setValue(expr, { emitEvent: false });
      }
    });

    return group;
  }

  addParam() {
    this.globalParams.push(this.createParamGroup());
  }

  removeParam(index: number) {
    this.globalParams.removeAt(index);
  }

  save() {
    const params = this.globalParams.value.map((p: any) => ({
      name: p.name,
      expression: p.expression
    }));
    this.dialogRef.close(params);
  }

  cancel() {
    this.dialogRef.close();
  }
}
