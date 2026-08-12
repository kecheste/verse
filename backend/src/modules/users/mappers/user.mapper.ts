import { UserDocument } from '../schemas/user.schema';
import { UserEntity } from '../entities/user.entity';

export const toUserEntity = (user: UserDocument & { createdAt?: Date; updatedAt?: Date }): UserEntity => ({
  id: user._id.toString(),
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt as Date,
  updatedAt: user.updatedAt as Date,
});
