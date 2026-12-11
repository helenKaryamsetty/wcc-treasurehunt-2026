import { Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

const MAX_SCREENSHOT_SIZE = 2 * 1024 * 1024;
// Google Sheets rejects inserted images above ~1 million pixels, so any size is accepted
// and only oversized ones are scaled down (aspect ratio kept) before upload.
const SCREENSHOT_MAX_PIXELS = 900_000;

function screenshotValidator(control: AbstractControl<File | null>): ValidationErrors | null {
  const file = control.value;
  if (!file) return { required: true };
  if (!['image/png', 'image/jpeg'].includes(file.type)) return { type: true };
  if (!file.size || file.size > MAX_SCREENSHOT_SIZE) return { size: true };
  return null;
}

async function readScreenshot(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, Math.sqrt(SCREENSHOT_MAX_PIXELS / (bitmap.width * bitmap.height)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const jpeg = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
  if (!jpeg) throw new Error('Could not read screenshot');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(jpeg);
  });
}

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
  fileName = '';
  copied = '';

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    location: ['', [Validators.required]],
    screenshot: this.fb.control<File | null>(null, screenshotValidator)
  });

  selectScreenshot(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.fileName = file?.name ?? '';
    this.form.controls.screenshot.setValue(file);
    this.form.controls.screenshot.markAsTouched();
  }

  async copy(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.copied = key;
      setTimeout(() => (this.copied = ''), 1500);
    } catch {
      this.copied = '';
    }
  }

  async submit() {
    if (this.submitting) return;
    const screenshot = this.form.controls.screenshot.value;
    if (this.form.invalid || !screenshot) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.error = '';
    try {
      const { name, phone, location } = this.form.getRawValue();
      const result = await fetch('/api/registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, phone, location,
          screenshot: { type: 'image/jpeg', data: await readScreenshot(screenshot) }
        })
      });
      if (!result.ok || (await result.json()).result !== 'success') {
        throw new Error('Registration was not saved');
      }
      this.submitted = true;
    } catch (error) {
      console.error('Registration failed:', error);
      this.error = 'We could not save your registration. Please try again.';
    } finally {
      this.submitting = false;
    }
  }

  reset() {
    this.form.reset();
    this.fileName = '';
    this.submitted = false;
  }
}
