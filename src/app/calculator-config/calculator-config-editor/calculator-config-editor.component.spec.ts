import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculatorConfigEditorComponent } from './calculator-config-editor.component';

describe('CalculatorConfigEditorComponent', () => {
  let component: CalculatorConfigEditorComponent;
  let fixture: ComponentFixture<CalculatorConfigEditorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CalculatorConfigEditorComponent]
    });
    fixture = TestBed.createComponent(CalculatorConfigEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
