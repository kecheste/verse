import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import {
  comparePassword,
  generateToken,
  hashPassword,
} from '../../../common/utils/hash.util';
import { UsersRepository } from '../repositories/users.repository';
import { UserDocument } from '../schemas/user.schema';
import { UserEntity } from '../entities/user.entity';
import { toUserEntity } from '../mappers/user.mapper';
import { ChangePasswordDto, UpdateProfileDto } from '../dto/user.dto';

export interface CreateUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

@Injectable()
export class UsersService extends BaseService<UserDocument> {
  constructor(private readonly usersRepository: UsersRepository) {
    super(usersRepository);
  }

  protected get entityName(): string {
    return 'User';
  }

  async createUser(input: CreateUserInput): Promise<UserEntity> {
    const existing = await this.usersRepository.findByEmail(input.email);

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await hashPassword(input.password);
    const emailVerificationToken = generateToken();

    const user = await this.usersRepository.create({
      email: input.email.toLowerCase(),
      password: hashedPassword,
      firstName: input.firstName,
      lastName: input.lastName,
      emailVerificationToken,
      isEmailVerified: false,
    });

    return toUserEntity(user);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.usersRepository.findByEmail(email);
  }

  async findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.usersRepository.findByEmailWithPassword(email);
  }

  async findByIdWithSecrets(id: string): Promise<UserDocument | null> {
    return this.usersRepository.findByIdWithSecrets(id);
  }

  async getProfile(userId: string): Promise<UserEntity> {
    const user = await this.findByIdOrFail(userId);
    return toUserEntity(user);
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await this.usersRepository.findMany();
    return users.map(toUserEntity);
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserEntity> {
    const user = await this.usersRepository.updateById(userId, {
      ...(dto.firstName && { firstName: dto.firstName }),
      ...(dto.lastName && { lastName: dto.lastName }),
    });

    if (!user) {
      throw new ConflictException('User not found');
    }

    return toUserEntity(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.usersRepository.findByIdWithSecrets(userId);

    if (!user?.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await comparePassword(dto.currentPassword, user.password);

    if (!isValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const hashedPassword = await hashPassword(dto.newPassword);

    await this.usersRepository.updateById(userId, {
      password: hashedPassword,
      refreshTokenHash: undefined,
    });
  }

  async setRefreshTokenHash(userId: string, hash: string): Promise<void> {
    await this.usersRepository.updateById(userId, { refreshTokenHash: hash });
  }

  async clearRefreshTokenHash(userId: string): Promise<void> {
    await this.usersRepository.updateById(userId, {
      refreshTokenHash: undefined,
    });
  }

  async setEmailVerified(userId: string): Promise<UserEntity> {
    const user = await this.usersRepository.updateById(userId, {
      isEmailVerified: true,
      emailVerificationToken: undefined,
    });

    if (!user) {
      throw new ConflictException('User not found');
    }

    return toUserEntity(user);
  }

  async findByVerificationToken(token: string): Promise<UserDocument | null> {
    return this.usersRepository.findByVerificationToken(token);
  }

  async findByPasswordResetToken(token: string): Promise<UserDocument | null> {
    return this.usersRepository.findByPasswordResetToken(token);
  }

  async setPasswordResetToken(
    userId: string,
    token: string,
    expires: Date,
  ): Promise<void> {
    await this.usersRepository.updateById(userId, {
      passwordResetToken: token,
      passwordResetExpires: expires,
    });
  }

  async resetPassword(userId: string, newPassword: string): Promise<void> {
    const hashedPassword = await hashPassword(newPassword);

    await this.usersRepository.updateById(userId, {
      password: hashedPassword,
      passwordResetToken: undefined,
      passwordResetExpires: undefined,
      refreshTokenHash: undefined,
    });
  }

  toEntity(user: UserDocument): UserEntity {
    return toUserEntity(user);
  }
}
