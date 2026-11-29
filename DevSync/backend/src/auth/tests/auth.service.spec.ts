import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { JwtService } from '@nestjs/jwt';
import { USERS_REPOSITORY } from '../../users/repositories/users.repository.interface';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let authService: AuthService;
  let mockUsersRepo: any;
  let mockJwtService: any;

  beforeEach(async () => {
    mockUsersRepo = {
      findByEmail: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
    };
    mockJwtService = {
      sign: jest.fn().mockReturnValue('mock_jwt_token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: USERS_REPOSITORY, useValue: mockUsersRepo },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  describe('register', () => {
    it('should throw ConflictException if user already exists', async () => {
      mockUsersRepo.findByEmail.mockResolvedValue({ id: 'existing-id' });
      await expect(
        authService.register({
          name: 'Existing',
          email: 'test@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should create new user and return token', async () => {
      mockUsersRepo.findByEmail.mockResolvedValue(null);
      mockUsersRepo.create.mockResolvedValue({
        id: 'new-id',
        email: 'test@example.com',
        name: 'New User',
        role: 'DEVELOPER',
      });

      const res = await authService.register({
        name: 'New User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(res.accessToken).toBe('mock_jwt_token');
      expect(res.user.name).toBe('New User');
    });
  });

  describe('login', () => {
    it('should throw UnauthorizedException if email not found', async () => {
      mockUsersRepo.findByEmail.mockResolvedValue(null);
      await expect(
        authService.login({
          email: 'unknown@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException on invalid password', async () => {
      const hash = await bcrypt.hash('correct_password', 10);
      mockUsersRepo.findByEmail.mockResolvedValue({
        id: 'u1',
        email: 'u1@example.com',
        passwordHash: hash,
      });

      await expect(
        authService.login({
          email: 'u1@example.com',
          password: 'wrong_password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
