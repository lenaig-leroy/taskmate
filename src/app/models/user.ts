// The API never sends the password back
export interface User {
  id?: number;
  username: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
}
