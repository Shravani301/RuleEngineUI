import { Component, OnInit } from '@angular/core';
import { RuleService } from '../services/rule.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-rule-list',
  templateUrl: './rule-list.component.html',
  styleUrls: ['./rule-list.component.scss']
})
export class RuleListComponent implements OnInit {
  rules: any[] = [];
  loading = false;
  page = 1;
  size = 10;
  totalPages = 1;
  totalCount = 0;

  constructor(
    private ruleService: RuleService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.ruleService.getAll(this.page, this.size).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.rules = response.data.rules || [];
          this.totalCount = response.data.totalCount || 0;
          this.totalPages = response.data.totalPages || 1;
        } else {
          this.rules = [];
          this.totalCount = 0;
          this.totalPages = 1;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading rules:', err);
        this.loading = false;
      }
    });
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
      this.load();
    }
  }

  prevPage(): void {
    if (this.page > 1) {
      this.page--;
      this.load();
    }
  }

view(id: number, mode: 'form' | 'json' | 'flowchart'): void {
  if (mode === 'flowchart') {
    this.router.navigate(['/rules/edit', id], { queryParams: { mode: 'flowchart', viewOnly: true } });
  } else {
    this.router.navigate(['/rules/view', id], { queryParams: { mode } });
  }
}

goToCalculatorConfigs(): void {
  this.router.navigate(['/calculator-configs']);
}


edit(id: number, mode: 'form' | 'json' | 'flowchart'): void {
  this.router.navigate(['/rules/edit', id], { queryParams: { mode } });
}

createNew(mode: 'form' | 'json' | 'flowchart'): void {
  this.router.navigate(['/rules/new'], { queryParams: { mode } });
}
  delete(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.ruleService.delete(id).subscribe({
          next: () => {
            this.rules = this.rules.filter(rule => rule.id !== id);
            this.totalCount--;
            if (this.rules.length === 0 && this.page > 1) {
              this.page--;
              this.load();
            }
          },
          error: (err) => {
            console.error('Error deleting rule:', err);
          }
        });
      }
    });
  }

  goToPremiumCalculator(): void {
    this.router.navigate(['/premium-calculator']);
  }

 
}
