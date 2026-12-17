import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { BucketlistService } from './bucketlist.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { CreateBucketlistDto, UpdateBucketlistDto } from './dto/bucketlist.dto';

@Controller('bucketlist')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('bucketlist')
export class BucketlistController {
  constructor(private readonly bucketlistService: BucketlistService) { }

  @Get()
  getAll(@Req() req: any) {
    return this.bucketlistService.getAll(req.user.userId);
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateBucketlistDto) {
    return this.bucketlistService.create(req.user.userId, dto);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBucketlistDto) {
    return this.bucketlistService.update(req.user.userId, id, dto);
  }

  @Delete(':id')
  async remove(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    await this.bucketlistService.remove(req.user.userId, id);
    return { success: true };
  }
}
