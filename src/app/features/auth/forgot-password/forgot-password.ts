import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { photo } from '../../../core/data/catalog.data';
import { AuthShell } from '../auth-shell';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, AuthShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell heading="نسيت كلمة المرور" [image]="image" quote="نعيدك لحسابك في دقيقة."
                    sub="اكتب البريد الإلكتروني المسجل وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.">
      @if (sentTo(); as addr) {
        <div class="sent" role="status">
          أرسلنا رابط إعادة التعيين إلى <strong class="latin">{{ addr }}</strong>. الرابط صالح لمدة ساعة. لم يصلك؟ راجع مجلد الرسائل غير المرغوب فيها.
        </div>
        <p class="alt"><a routerLink="/login">العودة لتسجيل الدخول</a></p>
      } @else {
        <form (submit)="$event.preventDefault(); submit()" novalidate>
          <div class="field">
            <label for="fp-email">البريد الإلكتروني</label>
            <input id="fp-email" type="email" [formControl]="email" autocomplete="email" inputmode="email"
                   [attr.aria-invalid]="email.invalid && email.touched" aria-describedby="fp-err" />
            <span id="fp-err" class="error">@if (email.invalid && email.touched) { اكتب بريداً إلكترونياً صحيحاً. }</span>
          </div>
          <button type="submit" class="btn btn--primary btn--block">إرسال رابط إعادة التعيين</button>
        </form>
        <p class="alt">تذكرتها؟ <a routerLink="/login">تسجيل الدخول</a></p>
      }
    </app-auth-shell>
  `,
  styleUrl: '../auth-form.scss',
})
export class ForgotPassword {
  protected readonly image = photo('1520639888713-7851133b1ed0', 1000, 1250);
  protected readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] });
  protected readonly sentTo = signal<string | null>(null);

  protected submit(): void {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    // shortcut: no mail backend yet; POST to /api/auth/forgot-password when it exists.
    this.sentTo.set(this.email.value);
  }
}
