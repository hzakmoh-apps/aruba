import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';

const t = (title: string) => `${title} | Aruba`;

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', title: 'Aruba | أناقة تبدأ من خطواتك', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
      { path: 'shop', title: t('تسوق كل الأحذية'), loadComponent: () => import('./features/products/shop/shop').then((m) => m.Shop) },
      { path: 'category/:slug', loadComponent: () => import('./features/products/shop/shop').then((m) => m.Shop) },
      { path: 'product/:slug', loadComponent: () => import('./features/products/product-detail/product-detail').then((m) => m.ProductDetail) },
      { path: 'cart', data: { noindex: true }, title: t('سلة التسوق'), loadComponent: () => import('./features/cart/cart').then((m) => m.Cart) },
      { path: 'checkout', data: { noindex: true }, title: t('إتمام الطلب'), loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout) },
      { path: 'wishlist', data: { noindex: true }, title: t('المفضلة'), loadComponent: () => import('./features/wishlist/wishlist').then((m) => m.Wishlist) },
      { path: 'search', data: { noindex: true }, title: t('بحث'), loadComponent: () => import('./features/search/search').then((m) => m.Search) },
      { path: 'login', data: { noindex: true }, title: t('تسجيل الدخول'), loadComponent: () => import('./features/auth/login/login').then((m) => m.Login) },
      { path: 'register', data: { noindex: true }, title: t('إنشاء حساب'), loadComponent: () => import('./features/auth/register/register').then((m) => m.Register) },
      { path: 'forgot-password', data: { noindex: true }, title: t('نسيت كلمة المرور'), loadComponent: () => import('./features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword) },
      { path: '**', data: { noindex: true }, title: t('الصفحة غير موجودة'), loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound) },
    ],
  },
];
