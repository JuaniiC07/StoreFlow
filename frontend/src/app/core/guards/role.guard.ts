import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isLoggedIn()) {
      router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    const user = authService.user();
    if (!user) {
      router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    // Normaliza el rol: acepta tanto string ('ADMIN') como objeto ({ id, name: 'ADMIN' })
    const rawRole = user?.role;
    const userRole = typeof rawRole === 'string' ? rawRole : (rawRole as any)?.name;

    if (userRole && allowedRoles.includes(userRole)) {
      return true;
    }

    // Si es un cliente tratando de acceder a zonas administrativas, lo redirigimos a la tienda
    if (userRole === 'CLIENT') {
      router.navigate(['/shop/catalog']);
      return false;
    }

    router.navigate(['/unauthorized']);
    return false;
  };
};