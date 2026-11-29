import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  IUsersRepository,
  SafeUser,
  USERS_REPOSITORY,
} from './repositories/users.repository.interface';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
  ) {}

  async findAll(search?: string): Promise<SafeUser[]> {
    return this.usersRepository.findAll(search);
  }

  async findById(id: string): Promise<SafeUser> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(id: string, dto: UpdateUserDto): Promise<SafeUser> {
    await this.findById(id);
    return this.usersRepository.update(id, dto);
  }
}
