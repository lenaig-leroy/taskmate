// Online demo (npm run build): the API on Render, and the demo account shown on the login page
export const environment = {
  production: true,
  apiUrl: 'https://taskmate-api-rk68.onrender.com/api',
  demoAccount: { email: 'john@example.com', password: 'secret' } as {
    email: string;
    password: string;
  } | null,
};
