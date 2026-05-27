import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlobalParamsDialogComponent } from './global-params-dialog.component';

describe('GlobalParamsDialogComponent', () => {
  let component: GlobalParamsDialogComponent;
  let fixture: ComponentFixture<GlobalParamsDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GlobalParamsDialogComponent]
    });
    fixture = TestBed.createComponent(GlobalParamsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
