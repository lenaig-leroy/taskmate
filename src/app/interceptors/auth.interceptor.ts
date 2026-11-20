import { HttpInterceptorFn } from '@angular/common/http';

// Adds the JWT to every API request when the user is logged in
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem('token');
  if (!token) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
