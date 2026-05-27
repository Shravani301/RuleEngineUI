import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';


import { MaterialModule } from './shared/material.module';
import { NgxGraphModule } from '@swimlane/ngx-graph';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// ✅ Application Components
import { RuleListComponent } from './rule-list/rule-list.component';
import { RuleEditorComponent } from './rule-editor/rule-editor.component';
import { ExpressionEditorComponent } from './expression-editor/expression-editor.component';
import { RuleDetailComponentComponent } from './rule-detail-component/rule-detail-component.component';
import { ExpressionEditorDialogComponent } from './expression-editor-dialog/expression-editor-dialog.component';
import { JsonEditorDialogComponent } from './json-editor-dialog/json-editor-dialog.component';
import { FlowchartEditorComponent } from './flowchart-editor/flowchart-editor.component';
import { GlobalParamsDialogComponent } from './global-params-dialog/global-params-dialog.component';
import { DynamicCalculatorComponent } from './dynamic-calculator/dynamic-calculator.component';

@NgModule({
  declarations: [
    AppComponent,
    RuleListComponent,
    RuleEditorComponent,
    ExpressionEditorComponent,
    RuleDetailComponentComponent,
    ExpressionEditorDialogComponent,
    JsonEditorDialogComponent,
    FlowchartEditorComponent,
    GlobalParamsDialogComponent,
    DynamicCalculatorComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    BrowserAnimationsModule,

    // ✅ Shared Material module with all mat-* components
    MaterialModule,

    // ✅ External libraries
    NgxGraphModule,
    MonacoEditorModule.forRoot({
      baseUrl: 'assets/monaco'
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
