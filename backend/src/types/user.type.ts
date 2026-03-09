export interface IUser {
  _id?: string;
  name: string;
  email: string;
  phoneNumber?: string;
  password: string;
  role: 'user' | 'admin';
  loyaltyPoints?: number;
  profilePicture?: string | null;
  refreshToken?: string | null;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}
