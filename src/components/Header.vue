<template>
    <header class="header">
        <div class="header-content">
            <div class="header-left">
                <h1 class="app-title">MStroy TreeView</h1>
            </div>

            <div class="header-center">
                <button
                    class="btn btn-primary"
                    data-testid="add-dataset-btn"
                    @click="triggerFileUpload"
                    :disabled="viewMode === 'edit'"
                >
                    Добавить датасет
                </button>
                <input
                    ref="fileInput"
                    type="file"
                    accept=".json"
                    style="display: none"
                    @change="handleFileChange"
                />
            </div>

            <div class="header-right">
                <div class="dataset-selector" v-if="datasets.length > 0">
                    <select
                        :value="
                            currentDataset
                                ? datasets.indexOf(currentDataset)
                                : -1
                        "
                        @change="handleDatasetChange"
                        class="dataset-select"
                    >
                        <option value="-1" disabled>Выберите датасет</option>
                        <option
                            v-for="(dataset, index) in datasets"
                            :key="index"
                            :value="index"
                        >
                            {{ dataset.name }}
                            <span v-if="!dataset.saved" class="warning-icon"
                                >⚠️</span
                            >
                        </option>
                    </select>

                    <button
                        v-if="viewMode === 'edit' && currentDataset"
                        class="btn btn-danger btn-small"
                        @click="handleRemoveDataset"
                        title="Удалить датасет"
                    >
                        ✕
                    </button>
                </div>

                <button
                    class="btn btn-secondary"
                    data-testid="toggle-mode-btn"
                    @click="$emit('toggle-mode')"
                    :disabled="!currentDataset"
                >
                    {{ viewMode === "view" ? "Редактирование" : "Просмотр" }}
                </button>
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { FileDataset, ViewMode } from '@/types';

interface Props {
    datasets: FileDataset[];
    currentDataset: FileDataset | null;
    viewMode: ViewMode;
}

interface Emits {
    (e: 'add-dataset', file: File): void;
    (e: 'switch-dataset', index: number): void;
    (e: 'toggle-mode'): void;
    (e: 'remove-dataset', index: number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const fileInput = ref<HTMLInputElement | null>(null);

const triggerFileUpload = () => {
    fileInput.value?.click();
};

const handleFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
        emit('add-dataset', file);
        // Clear the input so the same file can be selected again
        target.value = '';
    }
};

const handleDatasetChange = (event: Event) => {
    const target = event.target as HTMLSelectElement;
    const index = parseInt(target.value);
    if (index >= 0) {
        emit('switch-dataset', index);
    }
};

const handleRemoveDataset = () => {
    if (props.currentDataset) {
        const index = props.datasets.indexOf(props.currentDataset);
        if (index >= 0) {
            if (confirm(`Удалить датасет "${props.currentDataset.name}"?`)) {
                emit('remove-dataset', index);
            }
        }
    }
};
</script>

<style scoped>
.header {
    background: #2c3e50;
    color: white;
    padding: 0 20px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-content {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 64px;
    gap: 20px;
}

.app-title {
    font-size: 20px;
    font-weight: 600;
    margin: 0;
}

.header-center {
    flex: 1;
    display: flex;
    justify-content: center;
}

.header-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

.btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    white-space: nowrap;
}

.btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-primary {
    background: #3498db;
    color: white;
}

.btn-primary:hover:not(:disabled) {
    background: #2980b9;
}

.btn-secondary {
    background: #95a5a6;
    color: white;
}

.btn-secondary:hover:not(:disabled) {
    background: #7f8c8d;
}

.btn-danger {
    background: #e74c3c;
    color: white;
}

.btn-danger:hover:not(:disabled) {
    background: #c0392b;
}

.btn-small {
    padding: 4px 8px;
    font-size: 12px;
}

.dataset-selector {
    display: flex;
    align-items: center;
    gap: 8px;
}

.dataset-select {
    padding: 6px 12px;
    border: 1px solid #bdc3c7;
    border-radius: 4px;
    background: white;
    color: #2c3e50;
    font-size: 14px;
    min-width: 200px;
    max-width: 300px;
}

.dataset-select:focus {
    outline: none;
    border-color: #3498db;
    box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.warning-icon {
    margin-left: 4px;
    font-size: 12px;
}

/* Mobile responsiveness */
@media (max-width: 768px) {
    .header-content {
        flex-direction: column;
        height: auto;
        padding: 12px 0;
        gap: 12px;
    }

    .header-left,
    .header-center,
    .header-right {
        width: 100%;
        justify-content: center;
    }

    .dataset-select {
        min-width: 150px;
        max-width: 200px;
    }

    .app-title {
        font-size: 18px;
        text-align: center;
    }
}

@media (max-width: 480px) {
    .header {
        padding: 0 12px;
    }

    .header-right {
        flex-direction: column;
        gap: 8px;
    }

    .btn {
        width: 100%;
        max-width: 200px;
    }

    .dataset-selector {
        width: 100%;
        justify-content: center;
    }
}
</style>
