import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { photo } from '../../../core/data/catalog.data';
import { ToastService } from '../../../core/services/toast.service';
import { EG_MOBILE } from '../../checkout/checkout';
import { AuthShell } from '../auth-shell';

const passwordsMatch = (group: AbstractControl): ValidationErrors | null =>
  group.get('password')?.value === group.get('confirm')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthShell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './register.html',
  styleUrl: '../auth-form.scss',
})
export class Register {
  private router = inject(Router);
  private toast = inject(ToastService);
  protected readonly image = photo('1554062614-6da4fa67725a', 1000, 1250);

  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(EG_MOBILE)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
      confirm: ['', Validators.required],
      terms: [false, Validators.requiredTrue],
    },
    { validators: passwordsMatch },
  );

  protected err(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // shortcut: no auth backend yet; POST to /api/auth/register when it exists.
    this.toast.show(`تم إنشاء حسابك يا ${this.form.controls.name.value.split(' ')[0]}. مرحباً بك في عروبة.`);
    this.router.navigateByUrl('/');
  }
}
