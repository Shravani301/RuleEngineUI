import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CalculatorConfigService } from 'src/app/services/calculator-config.service';

@Component({
  selector: 'app-calculator-config-editor',
  templateUrl: './calculator-config-editor.component.html',
  styleUrls: ['./calculator-config-editor.component.scss'],
})
export class CalculatorConfigEditorComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  saving = false;
  id: number | null = null;
  mode: 'new' | 'edit' | 'view' = 'new'; // ✅ added

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private api: CalculatorConfigService,
    private snack: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    // ✅ detect mode from query param
    const idParam = this.route.snapshot.paramMap.get('id');
    const modeParam = this.route.snapshot.queryParamMap.get('mode');
    this.id = idParam ? Number(idParam) : null;
    this.mode = (modeParam as any) || (this.id ? 'edit' : 'new');

    this.form = this.fb.group({
      configName: ['', Validators.required],
      sections: this.fb.array([]),
    });

    if (this.id) this.load(this.id);
  }

  // ======== Helpers ========
  get sections(): FormArray<FormGroup> {
    return this.form.get('sections') as FormArray<FormGroup>;
  }

  getFields(ctrl: AbstractControl): FormArray<FormGroup> {
    return ctrl.get('fields') as FormArray<FormGroup>;
  }

  getOptions(ctrl: AbstractControl): FormArray {
    return ctrl.get('options') as FormArray;
  }

  // ======== Section CRUD ========
  addSection(): void {
    if (this.mode === 'view') return;
    this.sections.push(
      this.fb.group({
        key: ['', Validators.required],
        label: [''],
        type: ['object', Validators.required],
        repeatable: [false],
        fields: this.fb.array([]),
      })
    );
  }

  removeSection(i: number): void {
    if (this.mode === 'view') return;
    this.sections.removeAt(i);
  }
  

  // ======== Field CRUD ========
  addField(parent: FormArray<FormGroup>): void {
    if (this.mode === 'view') return;
    parent.push(
      this.fb.group({
        key: ['', Validators.required],
        label: [''],
        type: ['text', Validators.required],
        required: [false],
        validationType: ['none'],
        exactLength: [null],
        min: [null],
        max: [null],
        options: this.fb.array([]),
        fields: this.fb.array([]),
      })
    );
  }

  removeField(parent: FormArray<FormGroup>, i: number): void {
    if (this.mode === 'view') return;
    parent.removeAt(i);
  }

  // ======== Option CRUD ========
  addOption(field: AbstractControl): void {
    if (this.mode === 'view') return;
    this.getOptions(field).push(this.fb.control(''));
  }

  removeOption(field: AbstractControl, i: number): void {
    if (this.mode === 'view') return;
    this.getOptions(field).removeAt(i);
  }

  // ======== Nested Field CRUD ========
  addNestedField(field: AbstractControl): void {
    if (this.mode === 'view') return;
    this.getFields(field).push(
      this.fb.group({
        key: ['', Validators.required],
        label: [''],
        type: ['text', Validators.required],
        required: [false],
        validationType: ['none'],
        exactLength: [null],
        min: [null],
        max: [null],
        options: this.fb.array([]),
        fields: this.fb.array([]),
      })
    );
  }

  removeNestedField(field: AbstractControl, i: number): void {
    if (this.mode === 'view') return;
    this.getFields(field).removeAt(i);
  }

  // ======== Load existing config ========
  load(id: number): void {
    this.loading = true;
    this.api.get(id).subscribe({
      next: (rec: any) => {
        const record = rec.data || rec;
        this.loading = false;
        this.form.patchValue({ configName: record.configName });
        this.restoreSections(record.configJson?.sections || []);

        // ✅ disable form if view mode
        if (this.mode === 'view') {
          this.form.disable({ emitEvent: false });
        }
      },
      error: () => {
        this.loading = false;
        this.snack.open('Failed to load configuration', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  restoreSections(sections: any[]): void {
    sections.forEach((s) => {
      const sec = this.fb.group({
        key: [s.key],
        label: [s.label],
        type: [s.type],
        repeatable: [s.repeatable || false],
        fields: this.fb.array([]),
      });
      this.restoreFields(s.fields || [], this.getFields(sec));
      this.sections.push(sec);
    });
  }

  restoreFields(fields: any[], parent: FormArray<FormGroup>): void {
    fields.forEach((f) => {
      const fg = this.fb.group({
        key: [f.key],
        label: [f.label],
        type: [f.type],
        required: [f.required],
        validationType: [f.validationType || 'none'],
        exactLength: [f.exactLength || null],
        min: [f.min || null],
        max: [f.max || null],
        options: this.fb.array(f.options || []),
        fields: this.fb.array([]),
      });
      if (f.fields?.length) this.restoreFields(f.fields, this.getFields(fg));
      parent.push(fg);
    });
  }

  // ======== Save ========
  save(): void {
    if (this.mode === 'view') return; // ✅ block in view mode

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const body = {
      configName: this.form.value.configName,
      configJson: this.form.value,
      active: true,
    };

    this.saving = true;
    const req$ = this.id
      ? this.api.update(this.id, body)
      : this.api.create(body);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.snack.open('Saved Successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/calculator-configs']);
      },
      error: () => {
        this.saving = false;
        this.snack.open('Save failed', 'Close', { duration: 3000 });
      },
    });
  }
}
