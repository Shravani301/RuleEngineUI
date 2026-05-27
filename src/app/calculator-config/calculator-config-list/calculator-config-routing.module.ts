import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CalculatorConfigListComponent } from '../calculator-config-list/calculator-config-list.component';
import { CalculatorConfigEditorComponent } from '../calculator-config-editor/calculator-config-editor.component';

const routes: Routes = [
  { path: '', component: CalculatorConfigListComponent },
  { path: 'new', component: CalculatorConfigEditorComponent },
  { path: ':id', component: CalculatorConfigEditorComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CalculatorConfigRoutingModule {}
