export interface LoginUser { email: string; password: string; }
export interface RegisterUser { firstName: string; lastName: string; email: string; password: string; }
export interface AuthResponse { accessToken: string; refreshToken: string; }

export interface UserDetails {
  phoneNumber: string | null;
  address: string | null;
  dob: string | null;
  pictureUrl: string | null;
}

export interface UserMe {
  id: number;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  details: UserDetails;
}

export interface UpdateUser {
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  address?: string | null;
  dob?: string | null;
  pictureUrl?: string | null;
}

export interface ChangePassword {
  currentPassword: string;
  newPassword: string;
}
