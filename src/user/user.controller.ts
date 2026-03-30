import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe
} from '@nestjs/common';

import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { Roles } from 'src/guards/roles.decorator';
import { CreateUserDto } from 'src/dto/create-user.dto';
import { UpdateUserDto } from 'src/dto/update-user.dto';
import { Req } from '@nestjs/common';
@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  // 👑 CREATE USER public by any one

  @Post('register')
  create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
  }

  // 👑 GET ALL USERS (ADMIN ONLY)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  // 👑 GET USER BY ID (ADMIN ONLY)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.userService.findOne(id);
  }

    // 👑 UPDATE USER (ADMIN ONLY)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'user')
  @Patch(':id')
  update(@Param('id',ParseIntPipe) id: number, @Body() dto: UpdateUserDto, @Req() req) {
    return this.userService.update(id, dto, req.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'user')
  @Delete(':id')
  remove(@Param('id',ParseIntPipe) id: number, 
  @Req() req) {
    return this.userService.remove(id, req.user);
  }

}