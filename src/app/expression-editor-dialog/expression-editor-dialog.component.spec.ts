import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpressionEditorDialogComponent } from './expression-editor-dialog.component';

describe('ExpressionEditorDialogComponent', () => {
  let component: ExpressionEditorDialogComponent;
  let fixture: ComponentFixture<ExpressionEditorDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExpressionEditorDialogComponent]
    });
    fixture = TestBed.createComponent(ExpressionEditorDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
