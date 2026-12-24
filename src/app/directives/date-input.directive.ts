import { Directive, ElementRef, forwardRef, HostListener, Input, OnChanges, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';

// Project-wide date display. Change the separator here to switch every date box (e.g. '/' for dd/mm/yyyy).
export const DATE_SEPARATOR = '-';
export const DATE_PLACEHOLDER = `dd${DATE_SEPARATOR}mm${DATE_SEPARATOR}yyyy`;

// yyyy-mm-dd (or ISO with time, dd/mm/yyyy, dd-mm-yyyy, Date) -> dd-mm-yyyy for display; '' when not a date
export function toDisplayDate(value: any): string {
  const iso = toIsoDate(value);
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}${DATE_SEPARATOR}${m}${DATE_SEPARATOR}${y}`;
}

// Any accepted date form -> yyyy-mm-dd; null when it is not a real date (e.g. 31-02-2026)
export function toIsoDate(value: any): string | null {
  if (value === null || value === undefined || value === '') return null;
  let y: number, m: number, d: number;
  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    y = value.getFullYear();
    m = value.getMonth() + 1;
    d = value.getDate();
  } else {
    const text = String(value).trim();
    let match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    if (match) {
      [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
    } else {
      match = /^(\d{2})[\/\-.](\d{2})[\/\-.](\d{4})$/.exec(text);
      if (!match) return null;
      [d, m, y] = [Number(match[1]), Number(match[2]), Number(match[3])];
    }
  }
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const CALENDAR_ICON =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' fill='%2364748b' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z'/%3E%3C/svg%3E\")";
const ICON_ZONE = 30; // px at the right edge that open the calendar

/**
 * Every <input type="date" [(ngModel)]> shows and is typed as dd-mm-yyyy (the browser's own date box follows the
 * PC's locale, so it cannot be forced to dd-mm-yyyy). The model value stays yyyy-mm-dd, exactly as before, so
 * component code and API calls are unchanged. The calendar icon at the right opens the browser date picker.
 * Empty or incomplete input gives '' (same as a native date box). [min] / [max] are checked (errors min / max).
 */
@Directive({
  selector: 'input[type=date][ngModel]',
  standalone: true,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DateInputDirective), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => DateInputDirective), multi: true },
  ],
})
export class DateInputDirective implements ControlValueAccessor, Validator, OnInit, OnChanges, OnDestroy {
  @Input() min: string | null = null;
  @Input() max: string | null = null;

  private picker!: HTMLInputElement;
  private lastEmitted: string | null = null;
  private onChange: (v: any) => void = () => {};
  private onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};
  private unlisten: (() => void) | null = null;

  constructor(private el: ElementRef<HTMLInputElement>, private renderer: Renderer2) {}

  private get input() {
    return this.el.nativeElement;
  }

  ngOnInit() {
    const input = this.input;
    input.type = 'text';
    input.inputMode = 'numeric';
    input.maxLength = 10;
    input.autocomplete = 'off';
    if (!input.placeholder) input.placeholder = DATE_PLACEHOLDER;
    input.classList.add('emis-date-input');
    input.style.backgroundImage = CALENDAR_ICON;
    input.style.backgroundRepeat = 'no-repeat';
    input.style.backgroundPosition = 'right 8px center';
    input.style.backgroundSize = '14px 14px';
    input.style.paddingRight = '28px';

    // Hidden native date box, used only for its calendar popup
    const picker = this.renderer.createElement('input') as HTMLInputElement;
    picker.type = 'date';
    picker.tabIndex = -1;
    picker.setAttribute('aria-hidden', 'true');
    Object.assign(picker.style, {
      position: 'fixed', width: '1px', height: '1px', opacity: '0', pointerEvents: 'none', border: '0', padding: '0',
    });
    this.unlisten = this.renderer.listen(picker, 'change', () => {
      if (!picker.value) return;
      this.input.value = toDisplayDate(picker.value);
      this.emit(picker.value);
      this.onTouched();
    });
    this.renderer.appendChild(document.body, picker);
    this.picker = picker;
  }

  ngOnDestroy() {
    this.unlisten?.();
    this.picker?.remove();
  }

  ngOnChanges() {
    this.onValidatorChange();
  }

  writeValue(value: any): void {
    const iso = toIsoDate(value);
    this.lastEmitted = iso ?? (value ?? null);
    this.input.value = iso ? toDisplayDate(iso) : '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.input.disabled = disabled;
  }

  validate(_: AbstractControl): ValidationErrors | null {
    const text = this.input.value.trim();
    if (!text) return null;
    const iso = toIsoDate(text);
    if (!iso) return { date: true };
    const min = toIsoDate(this.min);
    const max = toIsoDate(this.max);
    if (min && iso < min) return { min: { min: this.min, actual: iso } };
    if (max && iso > max) return { max: { max: this.max, actual: iso } };
    return null;
  }

  // Digits only, separators added automatically: 24122026 -> 24-12-2026
  @HostListener('input')
  onInput() {
    const input = this.input;
    const digits = input.value.replace(/\D/g, '').slice(0, 8);
    let text = digits;
    if (digits.length > 4) text = `${digits.slice(0, 2)}${DATE_SEPARATOR}${digits.slice(2, 4)}${DATE_SEPARATOR}${digits.slice(4)}`;
    else if (digits.length > 2) text = `${digits.slice(0, 2)}${DATE_SEPARATOR}${digits.slice(2)}`;
    if (text !== input.value) input.value = text;
    this.emit(toIsoDate(text) ?? '');
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    const rect = this.input.getBoundingClientRect();
    if (event.clientX >= rect.right - ICON_ZONE) this.openPicker();
  }

  // Alt+Down or F4 opens the calendar from the keyboard
  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if ((event.altKey && event.key === 'ArrowDown') || event.key === 'F4') {
      event.preventDefault();
      this.openPicker();
    }
  }

  private openPicker() {
    const input = this.input;
    if (input.disabled || input.readOnly || !this.picker) return;
    const rect = input.getBoundingClientRect();
    this.picker.style.left = `${rect.left}px`;
    this.picker.style.top = `${rect.bottom}px`;
    this.picker.min = toIsoDate(this.min) || '';
    this.picker.max = toIsoDate(this.max) || '';
    this.picker.value = toIsoDate(input.value) || '';
    try {
      if (typeof this.picker.showPicker === 'function') this.picker.showPicker();
      else this.picker.click();
    } catch {
      this.picker.click();
    }
  }

  private emit(iso: string) {
    if (iso === this.lastEmitted) return;
    this.lastEmitted = iso;
    this.onChange(iso);
  }
}
