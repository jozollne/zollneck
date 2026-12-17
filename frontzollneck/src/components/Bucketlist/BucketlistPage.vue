<script setup lang="ts">
import { useBucketlistStore } from '@/stores/BucketlistStore';
import { useToast } from 'primevue/usetoast';
import { computed, onMounted, ref } from 'vue';
import { FilterMatchMode } from 'primevue/api';
import type { BucketlistEntry } from '../Objects/BucketlistObject';

const toast = useToast();
const bucketlistStore = useBucketlistStore();

const title = ref('');
const description = ref('');
const category = ref('');
const priority = ref(3);
const targetDate = ref<Date>();
const loading = ref(false);
const showListConst = ref(false);
const filters = ref();
filters.value = {
    global: { value: '', matchMode: FilterMatchMode.CONTAINS }
};

onMounted(async () => {
    try {
        await bucketlistStore.getAll();
    } catch (error: any) {
        handleError(error);
    }
});

const filteredEntries = computed(() => {
    const search = (filters.value?.global?.value ?? '').toLowerCase();
    if (!search) return bucketlistStore.entries;

    return bucketlistStore.entries.filter((entry: BucketlistEntry) =>
        entry.title.toLowerCase().includes(search) ||
        entry.description?.toLowerCase().includes(search) ||
        entry.category?.toLowerCase().includes(search) ||
        (entry.targetDate && formatDate(entry.targetDate).includes(search))
    );
});

const doneCount = computed(() => bucketlistStore.entries.filter((e: BucketlistEntry) => e.done).length);

const clearFilter = () => {
    filters.value.global.value = '';
};

function handleError(error: any) {
    const status = error.response?.status;
    if (status == 401) {
        toast.add({ severity: 'error', summary: 'Session ungültig!', detail: 'Die Sitzung ist abgelaufen. Melde dich erneut an.', life: 7000 });
    } else if (status == 403) {
        toast.add({ severity: 'error', summary: 'Fehler!', detail: 'Du hast keine Rechte für die Bucketlist ;(', life: 7000 });
    } else {
        toast.add({ severity: 'error', summary: 'Fehler!', detail: error.response?.data?.message ?? 'Unbekannter Fehler.', life: 7000 });
    }
}

function toIsoDate(date?: Date): string | undefined {
    if (!date) return undefined;
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatDate(dateString: string | null): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

const addEntry = async () => {
    try {
        loading.value = true;
        await bucketlistStore.addEntry(
            title.value,
            description.value || undefined,
            category.value || undefined,
            priority.value,
            toIsoDate(targetDate.value)
        );
        toast.add({ severity: 'success', summary: 'Eintrag hinzugefügt!', detail: `"${title.value}" steht jetzt auf deiner Bucketlist.`, life: 4000 });
        title.value = '';
        description.value = '';
        category.value = '';
        priority.value = 3;
        targetDate.value = undefined;
    } catch (error: any) {
        handleError(error);
    } finally {
        loading.value = false;
    }
};

const toggleDone = async (entry: BucketlistEntry) => {
    try {
        await bucketlistStore.setDone(entry.id, !entry.done);
        if (!entry.done) {
            toast.add({ severity: 'success', summary: 'Abgehakt!', detail: `"${entry.title}" erledigt.`, life: 4000 });
        }
    } catch (error: any) {
        handleError(error);
    }
};

const deleteEntry = async (entry: BucketlistEntry) => {
    try {
        await bucketlistStore.deleteEntry(entry.id);
        toast.add({ severity: 'info', summary: 'Gelöscht', detail: `"${entry.title}" wurde entfernt.`, life: 3000 });
    } catch (error: any) {
        handleError(error);
    }
};

const showList = () => {
    showListConst.value = true;
};
</script>

<template>
    <Dialog v-model:visible="showListConst" modal class="w-11">
        <template #header>
            <div class="flex flex-wrap gap-3 align-items-center justify-content-between w-full">
                <Button type="button" icon="pi pi-filter-slash" label="Clear" outlined @click="clearFilter" />
                <div class="hidden md:block text-sm xl:text-3xl font-bold">
                    ✅ {{ doneCount }} / {{ bucketlistStore.entries.length }} erledigt
                </div>
                <InputText v-model="filters.global.value" placeholder="Filter" class="w-6 lg:w-2" />
            </div>
        </template>

        <DataTable :value="filteredEntries" stripedRows scrollable scrollHeight="60vh" resizableColumns
            columnResizeMode="fit">

            <Column header="Status" style="width: 5rem">
                <template #body="{ data }">
                    <Button :icon="data.done ? 'pi pi-check-circle' : 'pi pi-circle'"
                        :severity="data.done ? 'success' : 'secondary'" text rounded @click="toggleDone(data)" />
                </template>
            </Column>

            <Column sortable field="title" header="Titel">
                <template #body="{ data }">
                    <span :class="{ 'line-through text-500': data.done }">{{ data.title }}</span>
                </template>
            </Column>

            <Column sortable field="category" header="Kategorie">
                <template #body="{ data }">
                    {{ data.category || '-' }}
                </template>
            </Column>

            <Column sortable field="description" header="Beschreibung">
                <template #body="{ data }">
                    {{ data.description || '-' }}
                </template>
            </Column>

            <Column sortable field="priority" header="Priorität">
                <template #body="{ data }">
                    <Rating v-model="data.priority" readonly :cancel="false" />
                </template>
            </Column>

            <Column sortable field="targetDate" header="Zieldatum">
                <template #body="{ data }">
                    {{ formatDate(data.targetDate) }}
                </template>
            </Column>

            <Column sortable field="completedAt" header="Erledigt am">
                <template #body="{ data }">
                    {{ formatDate(data.completedAt) }}
                </template>
            </Column>

            <Column style="width: 5rem">
                <template #body="{ data }">
                    <Button icon="pi pi-trash" severity="danger" text rounded @click="deleteEntry(data)" />
                </template>
            </Column>
        </DataTable>
    </Dialog>

    <div class="flex align-items-center justify-content-center" style="height: 84vh">
        <div class="card p-4 shadow-4 border-round col-12 col-md-8 col-lg-6">
            <div class="flex align-items-center justify-content-center gap-5 text-center">
                <h1>Bucketlist</h1>
                <Rating v-model="priority" :cancel="false" />
            </div>

            <form @submit.prevent="addEntry">
                <div class="md:flex align-items-center justify-content-center gap-2">
                    <span class="p-float-label w-full mb-4">
                        <InputText v-model="title" id="title" class="w-full" maxlength="150"></InputText>
                        <label for="title">Titel</label>
                    </span>
                    <span class="p-float-label md:w-4 mb-4">
                        <InputText v-model="category" id="category" class="w-full" maxlength="50"></InputText>
                        <label for="category">Kategorie</label>
                    </span>
                </div>

                <div class="md:flex align-items-center justify-content-center gap-2">
                    <span class="p-float-label w-full mb-4">
                        <InputText v-model="description" id="description" class="w-full" maxlength="1000"></InputText>
                        <label for="description">Beschreibung</label>
                    </span>
                    <span class="p-float-label w-full mb-4">
                        <Calendar id="targetDate" v-model="targetDate" dateFormat="dd.mm.yy" touchUI class="w-full" />
                        <label for="targetDate">Zieldatum</label>
                    </span>
                </div>

                <div class="flex align-items-center justify-content-center mb-3">
                    <Button type="submit" :disabled="!title.trim()" label="Hinzufügen" icon="pi pi-plus"
                        class="md:w-11 mr-2" :loading="loading"></Button>

                    <Button @click="showList" label="Liste" icon="pi pi-list" class=""></Button>
                </div>
            </form>
        </div>
    </div>
</template>

<style scoped>
.card {
    background-color: var(--surface-b);
}
</style>
