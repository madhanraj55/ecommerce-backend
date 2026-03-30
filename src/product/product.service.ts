import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entity/product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private repo: Repository<Product>,
  ) {}


  create(dto: any) {
    const product = this.repo.create(dto);
    return this.repo.save(product);
  }

  findAll() {
    return this.repo.find();
  }

  // 📥 GET ONE (IMPORTANT)
  async findOne(id: number) {
    const product = await this.repo.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    return product;
  }

  // ✏ UPDATE (SAFE)
  async update(id: number, dto: any) {
    const product = await this.repo.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    await this.repo.update(id, dto);

    return this.repo.findOne({ where: { id } });
  }

  // ❌ DELETE (SAFE)
  async delete(id: number) {
    const product = await this.repo.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }

    await this.repo.delete(id);

    return {
      message: 'Product deleted successfully',
      id,
    };
  }
}