import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CalculatorConfigService } from '../../services/calculator-config.service';
import { CalculatorConfigRecord } from '../../models/calculator-config.model';
import { ConfirmDeleteDialogComponent } from '../confirm-delete-dialog/confirm-delete-dialog.component';

@Component({
  selector: 'app-calculator-config-list',
  templateUrl: './calculator-config-list.component.html',
  styleUrls: ['./calculator-config-list.component.scss'],
})
export class CalculatorConfigListComponent implements OnInit {
  loading = false;
  rows: CalculatorConfigRecord[] = [];
  page = 1;
  size = 10;
  totalPages = 1;
  totalCount = 0;

  constructor(
    private api: CalculatorConfigService,
    private snack: MatSnackBar,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load() {
    this.loading = true;
    this.api.list(this.page, this.size).subscribe({
      next: (res) => {
        this.rows = res.configs || [];
        this.totalPages = res.totalPages || 1;
        this.totalCount = res.totalCount || 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snack.open('⚠️ Failed to load configs', 'Close', { duration: 3000 });
      },
    });
  }

  create() {
    this.router.navigate(['/calculator-configs/new']);
  }

  edit(r: CalculatorConfigRecord) {
    this.router.navigate(['/calculator-configs', r.id]);
  }

view(r: CalculatorConfigRecord) {
  this.router.navigate(['/calculator-configs', r.id], {
    queryParams: { mode: 'view' },
  });
}


  delete(r: CalculatorConfigRecord) {
    const ref = this.dialog.open(ConfirmDeleteDialogComponent, {
      width: '350px',
      data: { message: `Delete config "${r.configName}"?` },
    });

    ref.afterClosed().subscribe((result) => {
      if (result === 'ok') {
        this.api.delete(r.id).subscribe({
          next: () => {
            this.snack.open('✅ Configuration deleted', 'Close', { duration: 2000 });
            this.load();
          },
          error: () => {
            this.snack.open('❌ Failed to delete configuration', 'Close', { duration: 3000 });
          },
        });
      }
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.load();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.load();
    }
  }
}
