import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlowchartEditorComponent } from './flowchart-editor.component';

describe('FlowchartEditorComponent', () => {
  let component: FlowchartEditorComponent;
  let fixture: ComponentFixture<FlowchartEditorComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [FlowchartEditorComponent]
    });
    fixture = TestBed.createComponent(FlowchartEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
