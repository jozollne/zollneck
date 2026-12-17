export class CreateBucketlistDto {
  title: string;
  description?: string;
  category?: string;
  priority?: number;
  targetDate?: string;
}

export class UpdateBucketlistDto {
  title?: string;
  description?: string;
  category?: string;
  priority?: number;
  targetDate?: string | null;
  done?: boolean;
}
