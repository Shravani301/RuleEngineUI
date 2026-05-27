import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-expression-editor',
  templateUrl: './expression-editor.component.html',
  styleUrls: ['./expression-editor.component.scss']
})
export class ExpressionEditorComponent {
  @Input() control!: AbstractControl | null;
  @Input() availableGlobals: any[] = [];
  @Input() availableLocals: any[] = [];
  @Input() availableFunctions: string[] = ['Utils.ParseJson()', 'CacheService.Get()', 'Utils.Stringify()'];

  insertAtCursor(text: string) {
    if (!this.control) return;

    const textarea: HTMLTextAreaElement | null = document.querySelector('textarea.expression-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentValue = this.control.value || '';

    const newValue = currentValue.substring(0, start) + text + currentValue.substring(end);
    this.control.setValue(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
    }, 0);
  }

  onValueChange(value: string) {
    if (!this.control) return;
    this.control.setValue(value);
  }
}
