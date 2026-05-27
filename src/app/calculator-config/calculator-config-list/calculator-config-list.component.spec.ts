import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculatorConfigListComponent } from './calculator-config-list.component';

describe('CalculatorConfigListComponent', () => {
  let component: CalculatorConfigListComponent;
  let fixture: ComponentFixture<CalculatorConfigListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CalculatorConfigListComponent]
    });
    fixture = TestBed.createComponent(CalculatorConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
