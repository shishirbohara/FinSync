import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { Category, SpaceRole } from '@prisma/client';
import { GetCategoriesDto } from './dto/get-categories.dto';
import { PaginatedResult } from 'src/common/types/pagination.types';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    spaceId: string,
    userId: string,
    dto: CreateCategoryDto,
  ): Promise<Category> {
    await this.verifySpaceMembership(spaceId, userId, true);

    const existing = await this.prisma.category.findFirst({
      where: {
        name: { equals: dto.name, mode: 'insensitive' },
        spaceId,
      },
    });

    if (existing) {
      throw new ConflictException('Category with this name already exists');
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        spaceId,
      },
    });
  }

  async findAll(
    spaceId: string,
    userId: string,
    dto: GetCategoriesDto,
  ): Promise<PaginatedResult<Category>> {
    await this.verifySpaceMembership(spaceId, userId);

    const { limit, page } = dto;
    const skip = (page - 1) * limit;

    const [categories, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        where: { spaceId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.category.count({ where: { spaceId } }),
    ]);

    return { data: categories, total, limit, page };
  }

  // async findOne(id: string): Promise<Category> {
  //   const category = await this.prisma.category.findUnique({
  //     where: {
  //       id,
  //     },
  //   });

  //   if (!category) {
  //     throw new NotFoundException('Category not found');
  //   }

  //   return category;
  // }

  // async update(
  //   id: string,
  //   updateCategoryDto: UpdateCategoryDto,
  // ): Promise<Category> {
  //   const category = await this.prisma.category.findUnique({
  //     where: {
  //       id,
  //     },
  //   });

  //   if (!category) {
  //     throw new NotFoundException(`Category with id ${id} not found`);
  //   }

  //   const updateCategory = await this.prisma.category.update({
  //     where: {
  //       id,
  //     },
  //     data: {
  //       name: updateCategoryDto.name,
  //     },
  //   });

  //   return updateCategory;
  // }

  // async remove(id: string): Promise<Category> {
  //   const category = await this.prisma.category.findUnique({
  //     where: {
  //       id,
  //     },
  //   });

  //   if (!category) {
  //     throw new NotFoundException(`Category with id ${id} not found`);
  //   }

  //   const deleteCategory = await this.prisma.category.delete({
  //     where: {
  //       id,
  //     },
  //   });

  //   return deleteCategory;
  // }

  private async verifySpaceMembership(
    spaceId: string,
    userId: string,
    requireAdmin = false,
  ) {
    const spaceUser = await this.prisma.spaceUser.findUnique({
      where: { userId_spaceId: { userId, spaceId } },
    });

    if (!spaceUser) {
      throw new NotFoundException('Space not found');
    }

    if (requireAdmin && spaceUser.role !== SpaceRole.ADMIN) {
      throw new ForbiddenException('Only admins can manage categories');
    }

    return spaceUser;
  }
}
