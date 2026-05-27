import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RuleListComponent } from './rule-list/rule-list.component';
import { RuleEditorComponent } from './rule-editor/rule-editor.component';
import { RuleDetailComponentComponent } from './rule-detail-component/rule-detail-component.component';
import { FlowchartEditorComponent } from './flowchart-editor/flowchart-editor.component';
import { DynamicCalculatorComponent } from './dynamic-calculator/dynamic-calculator.component';

const routes: Routes = [
  { path: '', redirectTo: 'rules', pathMatch: 'full' },

  { path: 'rules', component: RuleListComponent },
  { path: 'rules/new', component: RuleEditorComponent },
  { path: 'rules/edit/:id', component: RuleEditorComponent },
  { path: 'rules/view/:id', component: RuleDetailComponentComponent },

  { path: 'premium-calculator', component: DynamicCalculatorComponent },
  { path: 'flowchart', component: FlowchartEditorComponent },
  {
    path: 'calculator-configs',
    loadChildren: () =>
      import('./calculator-config/calculator-config.module').then(
        (m) => m.CalculatorConfigModule
      ),
  },
  { path: '**', redirectTo: 'rules' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
