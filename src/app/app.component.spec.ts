import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'wcc-treasurehunt-2026' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('wcc-treasurehunt-2026');
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Treasure Hunt');
  });

  it('should accept only phone numbers with exactly 10 digits', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const phone = fixture.componentInstance.form.controls.phone;

    phone.setValue('1234567890');
    expect(phone.valid).toBeTrue();

    phone.setValue('123456789');
    expect(phone.invalid).toBeTrue();

    phone.setValue('12345678901');
    expect(phone.invalid).toBeTrue();

    phone.setValue('12345abc90');
    expect(phone.invalid).toBeTrue();
  });

  it('requires a PNG or JPEG screenshot no larger than 2 MB', () => {
    const app = TestBed.createComponent(AppComponent).componentInstance;
    const screenshot = app.form.controls.screenshot;

    expect(screenshot.invalid).toBeTrue();
    screenshot.setValue(new File(['proof'], 'proof.png', { type: 'image/png' }));
    expect(screenshot.valid).toBeTrue();
    screenshot.setValue(new File(['proof'], 'proof.pdf', { type: 'application/pdf' }));
    expect(screenshot.invalid).toBeTrue();
    screenshot.setValue(new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' }));
    expect(screenshot.invalid).toBeTrue();
  });

  it('does not submit without a screenshot', async () => {
    const app = TestBed.createComponent(AppComponent).componentInstance;
    const fetchSpy = spyOn(window, 'fetch');
    app.form.patchValue({ name: 'Jane', phone: '1234567890', location: 'Town' });

    await app.submit();

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(app.form.controls.screenshot.touched).toBeTrue();
    expect(app.submitted).toBeFalse();
  });

  it('reports an error when the registration service does not save the submission', async () => {
    const app = TestBed.createComponent(AppComponent).componentInstance;
    spyOn(window, 'fetch').and.resolveTo(new Response('{}', { status: 502 }));
    app.form.patchValue({
      name: 'Jane', phone: '1234567890', location: 'Town',
      screenshot: new File(['proof'], 'proof.png', { type: 'image/png' })
    });

    await app.submit();

    expect(app.submitted).toBeFalse();
    expect(app.error).toContain('could not save');
  });
});
