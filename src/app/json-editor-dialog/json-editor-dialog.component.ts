import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface JsonEditorDialogData {
  workflow: any;
  isNew?: boolean;  // optional flag
}
@Component({
  selector: 'app-json-editor-dialog',
  templateUrl: './json-editor-dialog.component.html',
  styleUrls: ['./json-editor-dialog.component.scss']
})
export class JsonEditorDialogComponent {
  jsonString: string;
  error: string | null = null;
isNew: boolean = false;
  title: string = '';
  actionLabel: string = '';

   constructor(
    public dialogRef: MatDialogRef<JsonEditorDialogComponent>,
    // ✅ Use the new interface type here
    @Inject(MAT_DIALOG_DATA) public data: JsonEditorDialogData
  ) {
    this.isNew = !!data.isNew;
    this.title = this.isNew ? 'New Workflow as JSON' : 'Edit Workflow as JSON';
    this.actionLabel = this.isNew ? 'Create' : 'Update';
    this.jsonString = data.workflow
      ? JSON.stringify(data.workflow, null, 2)
      : JSON.stringify(
          {
            workflowName: '',
            ruleExpressionType: 0,
            globalParams: [],
            rules: [
              {
                ruleName: 'MND1: Mandatory Create Output Don\'t Touch this(UF)',
                enabled: true,
                errorMessage: null,
                ruleCode: null,
                ruleExpressionType: 'LambdaExpression',
                localParams: [
                  { name: 'finalOutput', expression: 'CacheService.Set(globalVariable,Utils.ParseJson("{}"))' }
                ],
                expression: 'true',
                actions: null
              }
            ]
          },
          null,
          2
        );
  }

  close(): void {
    this.dialogRef.close();
  }

  save(): void {
    try {
      const parsedJson = JSON.parse(this.jsonString);
      this.error = null;
      this.dialogRef.close(parsedJson);
    } catch (e) {
      this.error = 'Invalid JSON. Please fix and try again.';
    }
  }
}