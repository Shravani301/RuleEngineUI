import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicCalculatorComponent } from './dynamic-calculator.component';

describe('DynamicCalculatorComponent', () => {
  let component: DynamicCalculatorComponent;
  let fixture: ComponentFixture<DynamicCalculatorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DynamicCalculatorComponent]
    });
    fixture = TestBed.createComponent(DynamicCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
