import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bucketlist } from './entities/bucketlist.entity';
import { CreateBucketlistDto, UpdateBucketlistDto } from './dto/bucketlist.dto';

@Injectable()
export class BucketlistService {
  constructor(
    @InjectRepository(Bucketlist) private bucketlistRepository: Repository<Bucketlist>,
  ) { }

  private validateTitle(title: unknown): string {
    if (typeof title !== 'string' || title.trim().length < 1 || title.trim().length > 150) {
      throw new BadRequestException('Fehler: Titel muss zwischen 1 und 150 Zeichen lang sein.');
    }
    return title.trim();
  }

  private validateOptionalText(value: unknown, max: number, name: string): string | null {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || value.length > max) {
      throw new BadRequestException(`Fehler: ${name} darf maximal ${max} Zeichen lang sein.`);
    }
    return value.trim() || null;
  }

  private validatePriority(priority: unknown): number {
    if (!Number.isInteger(priority) || (priority as number) < 1 || (priority as number) > 5) {
      throw new BadRequestException('Fehler: Priorität muss eine ganze Zahl zwischen 1 und 5 sein.');
    }
    return priority as number;
  }

  private validateDate(value: unknown): string | null {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || isNaN(new Date(value).getTime())) {
      throw new BadRequestException('Fehler: Zieldatum muss ein gültiges Datum (YYYY-MM-DD) sein.');
    }
    return value;
  }

  async getAll(userId: number): Promise<Bucketlist[]> {
    return this.bucketlistRepository.find({
      where: { userId },
      order: { done: 'ASC', priority: 'DESC', id: 'DESC' },
    });
  }

  async create(userId: number, dto: CreateBucketlistDto): Promise<Bucketlist> {
    const entry = this.bucketlistRepository.create({
      userId,
      title: this.validateTitle(dto.title),
      description: this.validateOptionalText(dto.description, 1000, 'Beschreibung'),
      category: this.validateOptionalText(dto.category, 50, 'Kategorie'),
      priority: dto.priority === undefined ? 3 : this.validatePriority(dto.priority),
      targetDate: this.validateDate(dto.targetDate),
      done: false,
      completedAt: null,
      createdAt: new Date(),
    });
    return this.bucketlistRepository.save(entry);
  }

  async update(userId: number, id: number, dto: UpdateBucketlistDto): Promise<Bucketlist> {
    const entry = await this.bucketlistRepository.findOne({ where: { id, userId } });
    if (!entry) {
      throw new NotFoundException('Eintrag nicht gefunden.');
    }

    if (dto.title !== undefined) entry.title = this.validateTitle(dto.title);
    if (dto.description !== undefined) entry.description = this.validateOptionalText(dto.description, 1000, 'Beschreibung');
    if (dto.category !== undefined) entry.category = this.validateOptionalText(dto.category, 50, 'Kategorie');
    if (dto.priority !== undefined) entry.priority = this.validatePriority(dto.priority);
    if (dto.targetDate !== undefined) entry.targetDate = this.validateDate(dto.targetDate);
    if (dto.done !== undefined) {
      if (typeof dto.done !== 'boolean') {
        throw new BadRequestException('Fehler: Status muss ein Boolean sein.');
      }
      if (dto.done !== entry.done) {
        entry.done = dto.done;
        entry.completedAt = dto.done ? new Date() : null;
      }
    }

    return this.bucketlistRepository.save(entry);
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.bucketlistRepository.delete({ id, userId });
    if (!result.affected) {
      throw new NotFoundException('Eintrag nicht gefunden.');
    }
  }
}
