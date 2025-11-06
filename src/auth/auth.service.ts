import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    // Tìm user bằng username hoặc email
    let user = await this.usersService.findByUsername(username);

    if (!user) {
      user = await this.usersService.findByEmail(username);
    }

    if (!user) {
      return null;
    }

    // Validate password
    const isPasswordValid = await this.usersService.validatePassword(
      password,
      user.password_hash,
    );

    if (!isPasswordValid) {
      return null;
    }

    // Remove password from result
    const { password_hash, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.username, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload = {
      sub: user.user_id,
      username: user.username,
      email: user.email,
      user_type: user.user_type,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        user_type: user.user_type,
        is_verified: user.is_verified,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    // Check if passwords match
    if (registerDto.confirm_password) {
      if (registerDto.password !== registerDto.confirm_password) {
        throw new BadRequestException('Passwords do not match');
      }
      delete registerDto.confirm_password;
    }

    // Create user
    const user = await this.usersService.create(registerDto);

    // Generate JWT token
    const payload = {
      sub: user.user_id,
      username: user.username,
      email: user.email,
      user_type: user.user_type,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        user_type: user.user_type,
        is_verified: user.is_verified,
      },
    };
  }

  async getProfile(userId: string) {
    return await this.usersService.findOne(userId);
  }
}
