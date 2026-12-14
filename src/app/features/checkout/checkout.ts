import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { Breadcrumb } from '../../shared/components/breadcrumb';
import { EmptyState } from '../../shared/components/empty-state';
import { Icon } from '../../shared/components/icon';
import { EgpPipe } from '../../shared/pipes/egp.pipe';

export const EG_MOBILE = /^01[0125]\d{8}$/;

const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة',
  'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط',
  'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'مطروح', 'شمال سيناء', 'جنوب سيناء', 'الوادي الجديد',
];

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, Breadcrumb, EmptyState, Icon, EgpPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout {
  protected cart = inject(CartService);
  protected readonly governorates = GOVERNORATES;
  protected readonly placedOrder = signal<{ number: string; total: number; name: string } | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(EG_MOBILE)]],
    governorate: ['', Validators.required],
    area: ['', Validators.required],
    address: ['', [Validators.required, Validators.minLength(10)]],
    notes: [''],
  });

  protected showError(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  protected placeOrder(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      document.querySelector<HTMLElement>('.checkout :is(input, select, textarea).ng-invalid')?.focus();
      return;
    }
    // shortcut: order is confirmed locally only; POST {items, form.value} to /api/orders when the backend exists.
    this.placedOrder.set({
      number: `AR-${Date.now().toString().slice(-6)}`,
      total: this.cart.total(),
      name: this.form.controls.name.value.split(' ')[0],
    });
    this.cart.clear();
    window.scrollTo({ top: 0 });
  }
}
