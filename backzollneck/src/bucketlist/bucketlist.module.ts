import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BucketlistService } from './bucketlist.service';
import { BucketlistController } from './bucketlist.controller';
import { Bucketlist } from './entities/bucketlist.entity';

@Module({
  controllers: [BucketlistController],
  providers: [BucketlistService],
  imports: [
    TypeOrmModule.forFeature([Bucketlist]),
  ]
})
export class BucketlistModule {}
