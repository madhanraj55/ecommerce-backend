import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';

import { ProductService } from './product.service';
import { JwtAuthGuard } from 'src/guards/jwt-auth.guard';
import { RolesGuard } from 'src/guards/roles.guard';
import { Roles } from 'src/guards/roles.decorator';

@Controller('products')
export class ProductController {
  constructor(private productService: ProductService) {}

  // ✅ GET ALL (user + admin)
  @UseGuards(JwtAuthGuard)
  @Get()
  getAll() {
    return this.productService.findAll();
  }

  // ✅ GET BY ID (FIXED)
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  // 🔒 ADMIN ONLY - CREATE
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  create(@Body() dto: any) {
    return this.productService.create(dto);
  }

  // 🔒 ADMIN ONLY - UPDATE
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: any) {
    return this.productService.update(+id, dto);
  }

  // 🔒 ADMIN ONLY - DELETE
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.productService.delete(+id);
  }
}

