// Docker: the app and the API share the same address, nginx forwards /api (see nginx.conf)
export const environment = {
  production: true,
  apiUrl: '/api',
  demoAccount: null as { email: string; password: string } | null,
};
