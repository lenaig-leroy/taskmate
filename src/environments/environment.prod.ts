// Online demo (npm run build): the API on Render, and the demo account shown on the login page
export const environment = {
  production: true,
  // Set when the API is created on Render
  apiUrl: 'https://taskmate-api.onrender.com/api',
  demoAccount: { email: 'john@example.com', password: 'secret' } as {
    email: string;
    password: string;
  } | null,
};
