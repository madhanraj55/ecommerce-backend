import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, Role } from 'src/entity/user.entity';
import { UpdateUserDto } from 'src/dto/update-user.dto';
import { CreateUserDto } from 'src/dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
  ) {}

  // 🌐 REGISTER
  async create(dto: CreateUserDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = this.repo.create({
      username: dto.username,
      email: dto.email,
      password: hashedPassword,
      role: Role.User,
    });

    return this.sanitize(await this.repo.save(user));
  }

  // 👑 ADMIN
  async findAll() {
    const users = await this.repo.find();
    return users.map((user) => this.sanitize(user));
  }

  async findOne(id: number) {
    const user = await this.repo.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    return this.sanitize(user);
  }

  // 🔐 UPDATE (ADMIN + OWN USER)
  async update(id: number, dto: UpdateUserDto, currentUser: any) {
  const user = await this.repo.findOne({ where: { id } });

  if (!user) {
    throw new NotFoundException(`User with id ${id} not found`);
  }

  // 🔒 Only admin OR owner
  if (currentUser.role !== 'admin' && currentUser.id !== id) {
    throw new ForbiddenException('You can update only your account');
  }

  const { password, ...rest } = dto;

  let updateData: any = { ...rest };

  // 🔐 hash password
  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }

  Object.assign(user, updateData);

  const updatedUser = await this.repo.save(user);

  return this.sanitize(updatedUser);
}

  // 🔐 DELETE (ADMIN + OWN USER)
  async remove(id: number, currentUser: any) {
    const user = await this.repo.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    // 🔒 Only admin OR owner
    if (currentUser.role !== 'admin' && currentUser.id !== id) {
      throw new ForbiddenException('You can delete only your account');
    }

    // 🚨 IMPORTANT: Admin cannot delete own account
    if (currentUser.role === 'admin' && currentUser.id === id) {
      throw new ForbiddenException('Admin cannot delete their own account');
    }

    await this.repo.delete(id);

    return {
      message: 'User deleted successfully',
      id,
    };
  }

  // 🔍 helpers
  findByUsername(username: string) {
    return this.repo.findOne({ where: { username } });
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  // 🔐 hide password
  private sanitize(user: User) {
    const { password, ...safeUser } = user;
    return safeUser;
  }
}