import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from '../state/session.store';
import { Role } from '../models/models';

export const authGuard: CanActivateFn = () => {
  const session = inject(SessionStore);
  const router = inject(Router);
  return session.isLoggedIn() ? true : router.parseUrl('/login');
};

export const roleGuard: CanActivateFn = (route) => {
  const session = inject(SessionStore);
  const router = inject(Router);
  const required = route.data['role'] as Role;
  if (!session.isLoggedIn()) { return router.parseUrl('/login'); }
  return session.role() === required ? true : router.parseUrl('/login');
};
