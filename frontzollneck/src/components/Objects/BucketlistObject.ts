export interface BucketlistEntry {
    id: number;
    title: string;
    description: string | null;
    category: string | null;
    priority: number;
    targetDate: string | null;
    done: boolean;
    completedAt: string | null;
    createdAt: string;
}
