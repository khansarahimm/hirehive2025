export interface SignUpData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: "job_seeker" | "vendor";
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
}

export interface LoginData {
  email: string;
  password: string;
}
