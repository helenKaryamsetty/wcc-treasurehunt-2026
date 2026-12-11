import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzSAIeplb4JCdl6oKEfYcrXX2zNpE1Ivl9qODVkNGb_q01YBIvuec0xHsFpz1xAuyPy/exec';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'wcc-treasurehunt-2026';
  flakes = Array.from({ length: 40 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i * 0.45) % 10,
    duration: 8 + ((i * 7) % 8),
    size: 8 + ((i * 5) % 14)
  }));
  bulbs = Array.from({ length: 12 }, (_, i) => i);

  submitting = false;
  submitted = false;
  error = '';

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    location: ['', [Validators.required]]
  });

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.error = '';
    try {
      // text/plain avoids a CORS preflight; Apps Script still receives the body
      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(this.form.getRawValue())
      });
      this.submitted = true;
    } catch {
      this.error = 'Oops! The sleigh got stuck. Please try again.';
    } finally {
      this.submitting = false;
    }
  }

  reset() {
    this.form.reset();
    this.submitted = false;
  }
}
