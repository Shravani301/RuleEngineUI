import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  FormControl,
  Validators,
} from '@angular/forms';
import { CalculatorConfigService } from '../services/calculator-config.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiResponse } from '../Interfaces/ApiResponse';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-dynamic-calculator',
  templateUrl: './dynamic-calculator.component.html',
  styleUrls: ['./dynamic-calculator.component.scss'],
})
export class DynamicCalculatorComponent implements OnInit {
  form!: FormGroup;
  config: any;
  loading = false;
  workflows: string[] = [];
  selectedWorkflow = '';
  result: any = null;

  constructor(
    private fb: FormBuilder,
    private configService: CalculatorConfigService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    // 👇 load config name directly from environment
    const configName = environment.defaultCalculatorConfig;
    if (configName) {
      this.loadConfiguration(configName);
    } else {
      this.snack.open('No default configuration specified!', 'Close', {
        duration: 3000,
      });
    }
  }

  // /** Load available workflow names */
  // loadWorkflowNames(): void {
  //   this.loading = true;
  //   this.configService.getAllConfigNames().subscribe({
  //     next: (names: string[]) => {
  //       this.workflows = names;
  //       this.loading = false;
  //     },
  //     error: () => {
  //       this.loading = false;
  //       this.snack.open('Failed to load configuration names', 'Close', {
  //         duration: 3000,
  //       });
  //     },
  //   });
  // }

    private loadConfiguration(configName: string): void {
    this.loading = true;
    this.configService.getByName(configName).subscribe({
      next: (res: ApiResponse<any>) => {
        const configJson = res?.data?.configJson;
        if (!configJson?.sections) {
          this.snack.open('Invalid configuration structure', 'Close', {
            duration: 3000,
          });
          this.loading = false;
          return;
        }
        this.config = configJson;
        this.form = this.buildFormFromConfig(this.config.sections);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snack.open('Failed to load configuration', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  /** On config selection */
  onWorkflowChange(configName: string): void {
    if (!configName) return;
    this.loading = true;

    this.configService.getByName(configName).subscribe({
      next: (res: ApiResponse<any>) => {
        const configJson = res?.data?.configJson;
        if (!configJson?.sections) {
          this.snack.open('Invalid configuration structure', 'Close', {
            duration: 3000,
          });
          this.loading = false;
          return;
        }

        this.config = configJson;
        this.form = this.buildFormFromConfig(this.config.sections);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snack.open('Failed to load configuration', 'Close', {
          duration: 3000,
        });
      },
    });
  }

  /** 🔹 Build main form recursively */
  buildFormFromConfig(sections: any[]): FormGroup {
    const group: Record<string, any> = {};

    sections.forEach((section) => {
      if (section.repeatable) {
        group[section.key] = this.fb.array([this.buildSection(section)]);
      } else {
        group[section.key] = this.buildSection(section);
      }
    });

    return this.fb.group(group);
  }

  /** 🔹 Build nested sections */
  private buildSection(section: any): FormGroup {
    const group: Record<string, any> = {};
    (section.fields || []).forEach((field: any) => {
      if (field.type === 'object') {
        group[field.key] = this.buildSection(field);
      } else if (field.type === 'array') {
        group[field.key] = this.fb.array([this.buildSection(field)]);
      } else {
        group[field.key] = this.createFormControl(field);
      }
    });
    return this.fb.group(group);
  }

  /** 🔹 Build control with validators */
  createFormControl(field: any): FormControl {
    const validators = [];

    if (field.required) validators.push(Validators.required);

    if (field.min != null && field.type === 'number')
      validators.push(Validators.min(field.min));

    if (field.max != null && field.type === 'number')
      validators.push(Validators.max(field.max));

    switch (field.validationType) {
      case 'letters':
        validators.push(Validators.pattern(/^[A-Za-z\s]*$/));
        break;
      case 'numbers':
        validators.push(Validators.pattern(/^\d*$/));
        break;
      case 'alphanumeric':
        validators.push(Validators.pattern(/^[A-Za-z0-9\s]*$/));
        break;
      default:
        break;
    }

    if (field.exactLength != null) {
      validators.push(Validators.minLength(field.exactLength));
      validators.push(Validators.maxLength(field.exactLength));
    }

    return this.fb.control('', validators);
  }

  /** 🔹 Restrict invalid key presses live */
  restrictInput(event: KeyboardEvent, type: string): void {
    const char = event.key;

    if (['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'].includes(char))
      return;

    if (type === 'letters' && !/^[A-Za-z\s]$/.test(char)) event.preventDefault();
    else if (type === 'numbers' && !/^\d$/.test(char)) event.preventDefault();
    else if (type === 'alphanumeric' && !/^[A-Za-z0-9\s]$/.test(char))
      event.preventDefault();
  }

  /** 🔹 Helpers */
  getFormArray(key: string): FormArray {
    return this.form.get(key) as FormArray;
  }

  getArrayItems(group: FormGroup, key: string): FormArray {
    return group.get(key) as FormArray;
  }

  addRepeatableSection(sectionKey: string): void {
    const section = this.findSection(this.config.sections, sectionKey);
    if (!section) return;
    this.getFormArray(sectionKey).push(this.buildSection(section));
  }

  removeRepeatableSection(sectionKey: string, index: number): void {
    const arr = this.getFormArray(sectionKey);
    if (arr && arr.length > 1) arr.removeAt(index);
  }

  addToArray(key: string, group: FormGroup): void {
    const field = this.findSection(this.config.sections, key);
    if (!field) return;
    const arr = group.get(key) as FormArray;
    arr.push(this.buildSection(field));
  }

  removeFromArray(key: string, index: number, group: FormGroup): void {
    const arr = group.get(key) as FormArray;
    if (arr && arr.length > 1) arr.removeAt(index);
  }

  private findSection(sections: any[], key: string): any {
    for (const section of sections) {
      if (section.key === key) return section;
      if (section.fields?.length) {
        const found = this.findSection(section.fields, key);
        if (found) return found;
      }
    }
    return null;
  }

buildPreview(): any {
  if (!this.config || !this.form) return {};
  return {
    WorkflowName: this.config?.configName || environment.defaultCalculatorConfig,
    InputJson: this.form.value,
  };
}


  /** 🔹 Submit form */
onSubmit(): void {
  if (this.form.invalid) {
    this.snack.open('Please fill all required fields', 'Close', { duration: 2000 });
    return;
  }

  // 🔹 Use the config name as WorkflowName
  const payload = {
    WorkflowName: this.config?.configName || environment.defaultCalculatorConfig,
    InputJson: this.form.value,
  };

  console.log('🧩 Final Request Payload:', payload);

  this.result = payload;
  this.snack.open('Calculation submitted successfully!', 'Close', { duration: 2000 });
}

}
