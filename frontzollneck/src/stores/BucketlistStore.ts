import { defineStore } from 'pinia';
import axios from 'axios';
import type { BucketlistEntry } from '@/components/Objects/BucketlistObject';

const authHeaders = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('userToken')}`
    }
});

export const useBucketlistStore = defineStore('bucketlist', {
    state: () => ({
        entries: [] as BucketlistEntry[],
    }),
    actions: {
        async getAll() {
            const response = await axios.get(`https://zollneck.de/api/bucketlist`, authHeaders());
            this.entries = response.data;
        },

        async addEntry(title: string, description?: string, category?: string, priority?: number, targetDate?: string) {
            const response = await axios.post(`https://zollneck.de/api/bucketlist`, {
                title,
                description,
                category,
                priority,
                targetDate,
            }, authHeaders());
            await this.getAll();
            return response.data;
        },

        async setDone(id: number, done: boolean) {
            const response = await axios.patch(`https://zollneck.de/api/bucketlist/${id}`, { done }, authHeaders());
            await this.getAll();
            return response.data;
        },

        async deleteEntry(id: number) {
            const response = await axios.delete(`https://zollneck.de/api/bucketlist/${id}`, authHeaders());
            await this.getAll();
            return response.data;
        },
    }
});
