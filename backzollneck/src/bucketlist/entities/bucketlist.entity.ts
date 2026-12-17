import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Bucketlist {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  userId: number;

  @Column({ type: 'varchar', length: 150, nullable: false })
  title: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  category: string;

  @Column({ type: 'smallint', nullable: false, default: 3 })
  priority: number;

  @Column({ type: 'date', nullable: true })
  targetDate: string;

  @Column({ type: 'boolean', nullable: false, default: false })
  done: boolean;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'timestamp', nullable: false })
  createdAt: Date;
}
