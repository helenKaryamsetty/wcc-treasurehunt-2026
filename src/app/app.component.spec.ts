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
});
