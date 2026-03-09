import { UserModel } from '../models/user.model';
import { IUser } from '../types/user.type';

export const findUserByEmail = (email: string) => {
  return UserModel.findOne({ email });
};

export const findUserByPhone = (phoneNumber: string) => {
  return UserModel.findOne({ phoneNumber });
};

export const createUser = (data: IUser) => {
  return UserModel.create(data);
};

export const updateUser = (id: string, data: Partial<IUser>) => {
  return UserModel.findByIdAndUpdate(id, data, { new: true });
};

export const findUserById = (id: string) => {
  return UserModel.findById(id);
};
