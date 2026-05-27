import { Component } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss']
})
export class ConfirmDialogComponent {

     constructor(public dialogRef: MatDialogRef<ConfirmDialogComponent>) { }  // MatDialogRef is used here

  onConfirm(): void {
    this.dialogRef.close(true);  // User confirmed the action
  }

  onCancel(): void {
    this.dialogRef.close(false);  // User canceled the action
  }
}
