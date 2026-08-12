import {
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/services/users.service';
import {
  comparePassword,
  compareToken,
  generateToken,
  hashToken,
} from '../../../common/utils/hash.util';
import {
  AuthenticatedUser,
  JwtPayload,
} from '../../../common/interfaces/jwt-payload.interface';
import {
  AuthResponseDto,
  AuthTokensDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyEmailDto,
} from '../dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const user = await this.usersService.createUser(dto);

    // Email sending will be wired via BullMQ in Phase 7
    this.logger.debug(`Verification email queued for ${user.email}`);

    const tokens = await this.issueTokens(user.id, user.email);
    return { user, tokens };
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<AuthenticatedUser | null> {
    const user = await this.usersService.findByEmailWithPassword(email);

    if (!user?.password) {
      return null;
    }

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      return null;
    }

    return { id: user._id.toString(), email: user.email };
  }

  async loginWithUser(user: AuthenticatedUser): Promise<AuthResponseDto> {
    const profile = await this.usersService.getProfile(user.id);
    const tokens = await this.issueTokens(user.id, user.email);
    return { user: profile, tokens };
  }

  async refreshTokensFromDto(refreshToken: string): Promise<AuthTokensDto> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }

    return this.refreshTokens(payload.sub, refreshToken);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const authenticated = await this.validateUser(dto.email, dto.password);

    if (!authenticated) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.loginWithUser(authenticated);
  }

  async refreshTokens(
    userId: string,
    refreshToken: string,
  ): Promise<AuthTokensDto> {
    const user = await this.usersService.findByIdWithSecrets(userId);

    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const isValid = await compareToken(refreshToken, user.refreshTokenHash);

    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return this.issueTokens(userId, user.email);
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.clearRefreshTokenHash(userId);
    // Refresh token blacklist via Redis will be added in Phase 8
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(dto.email);

    if (user) {
      const token = generateToken();
      const expires = new Date(Date.now() + 60 * 60 * 1000);

      await this.usersService.setPasswordResetToken(
        user._id.toString(),
        token,
        expires,
      );

      this.logger.debug(`Password reset email queued for ${dto.email}`);
    }

    return {
      message:
        'If an account with that email exists, a password reset link has been sent',
    };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    const user = await this.usersService.findByPasswordResetToken(dto.token);

    if (!user) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    await this.usersService.resetPassword(user._id.toString(), dto.newPassword);

    return { message: 'Password reset successfully' };
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<{ message: string }> {
    const user = await this.usersService.findByVerificationToken(dto.token);

    if (!user) {
      throw new UnauthorizedException('Invalid verification token');
    }

    await this.usersService.setEmailVerified(user._id.toString());

    return { message: 'Email verified successfully' };
  }

  async resendVerification(email: string): Promise<{ message: string }> {
    const user = await this.usersService.findByEmail(email);

    if (user && !user.isEmailVerified) {
      this.logger.debug(`Verification email re-queued for ${email}`);
    }

    return {
      message:
        'If an account with that email exists and is unverified, a verification email has been sent',
    };
  }

  private async issueTokens(
    userId: string,
    email: string,
  ): Promise<AuthTokensDto> {
    const accessPayload: JwtPayload = {
      sub: userId,
      email,
      type: 'access',
    };

    const refreshPayload: JwtPayload = {
      sub: userId,
      email,
      type: 'refresh',
    };

    const accessExpires = this.configService.get<string>('jwt.accessExpires')!;
    const refreshExpires = this.configService.get<string>('jwt.refreshExpires')!;

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: accessExpires as any,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: refreshExpires as any,
      }),
    ]);

    const refreshTokenHash = await hashToken(refreshToken);
    await this.usersService.setRefreshTokenHash(userId, refreshTokenHash);

    return {
      accessToken,
      refreshToken,
      expiresIn: accessExpires,
    };
  }
}
