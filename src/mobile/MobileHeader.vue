<template>
  <header class="mobile-header">
    <div class="header-top">
      <div class="header-left">
        <h1 class="app-title">
          <span class="logo-icon">🌳</span>
          MStroy TreeView
        </h1>
        <div class="device-badge" v-if="deviceInfo.platform">
          {{ deviceInfo.platform }}
        </div>
      </div>

      <div class="header-right">
        <button
          class="mobile-btn mobile-btn-primary"
          @click="triggerFileUpload"
          :disabled="viewMode === 'edit'"
          title="Добавить датасет"
        >
          <span class="btn-icon">📁</span>
          <span class="btn-text">+</span>
        </button>
        <input
          ref="fileInput"
          type="file"
          accept=".json"
          style="display: none"
          @change="handleFileChange"
        />
      </div>
    </div>

    <div class="header-bottom">
      <div class="dataset-controls">
        <!-- Dataset Selector -->
        <div class="dataset-selector" v-if="datasets.length > 0">
          <select
            :value="currentDataset ? datasets.indexOf(currentDataset) : -1"
            @change="handleDatasetChange"
            class="mobile-select"
          >
            <option value="-1" disabled>Выберите файл</option>
            <option
              v-for="(dataset, index) in datasets"
              :key="index"
              :value="index"
            >
              {{ truncateName(dataset.name) }}
              <span v-if="!dataset.saved">⚠️</span>
            </option>
          </select>

          <!-- Remove Dataset Button -->
          <button
            v-if="viewMode === 'edit' && currentDataset"
            class="mobile-btn mobile-btn-danger mobile-btn-small"
            @click="handleRemoveDataset"
            title="Удалить датасет"
          >
            ✕
          </button>
        </div>

        <!-- Mode Toggle -->
        <button
          class="mobile-btn mobile-btn-secondary"
          @click="$emit('toggle-mode')"
          :disabled="!currentDataset"
          :class="{ active: viewMode === 'edit' }"
        >
          <span class="btn-icon">{{ viewMode === "view" ? "👁️" : "✏️" }}</span>
          <span class="btn-text">{{
            viewMode === "view" ? "Просмотр" : "Редактирование"
          }}</span>
        </button>
      </div>

      <!-- Network Status -->
      <div class="network-status" v-if="networkStatus.type">
        <span class="network-icon" :class="networkStatusClass">
          {{ networkStatusIcon }}
        </span>
        <span class="network-text">{{ networkStatusText }}</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { FileDataset, ViewMode } from "@/types";

interface DeviceInfo {
  platform?: string;
  version?: string;
  model?: string;
}

interface NetworkStatus {
  type?: string;
  isOnline?: boolean;
}

interface Props {
  datasets: FileDataset[];
  currentDataset: FileDataset | null;
  viewMode: ViewMode;
  deviceInfo: DeviceInfo;
  networkStatus: NetworkStatus;
}

interface Emits {
  (e: "add-dataset", file: File): void;
  (e: "switch-dataset", index: number): void;
  (e: "toggle-mode"): void;
  (e: "remove-dataset", index: number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const fileInput = ref<HTMLInputElement | null>(null);

// Вычисляемые свойства для сетевого статуса
const networkStatusClass = computed(() => {
  if (!props.networkStatus.isOnline) return "offline";
  switch (props.networkStatus.type) {
    case "wifi":
      return "wifi";
    case "cellular":
      return "cellular";
    case "4g":
    case "lte":
      return "cellular";
    case "3g":
    case "2g":
      return "cellular-slow";
    default:
      return "unknown";
  }
});

const networkStatusIcon = computed(() => {
  if (!props.networkStatus.isOnline) return "📵";
  switch (props.networkStatus.type) {
    case "wifi":
      return "📶";
    case "cellular":
    case "4g":
    case "lte":
      return "📱";
    case "3g":
    case "2g":
      return "📶";
    default:
      return "🔗";
  }
});

const networkStatusText = computed(() => {
  if (!props.networkStatus.isOnline) return "Офлайн";
  switch (props.networkStatus.type) {
    case "wifi":
      return "Wi-Fi";
    case "cellular":
      return "Сотовая связь";
    case "4g":
    case "lte":
      return "4G";
    case "3g":
      return "3G";
    case "2g":
      return "2G";
    default:
      return "Онлайн";
  }
});

// Методы
const triggerFileUpload = () => {
  fileInput.value?.click();
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    emit("add-dataset", file);
    // Очищаем input, чтобы можно было выбрать тот же файл снова
    target.value = "";
  }
};

const handleDatasetChange = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  const index = parseInt(target.value);
  if (index >= 0) {
    emit("switch-dataset", index);
  }
};

const handleRemoveDataset = () => {
  if (props.currentDataset) {
    const index = props.datasets.indexOf(props.currentDataset);
    if (index >= 0) {
      if (confirm(`Удалить датасет "${props.currentDataset.name}"?`)) {
        emit("remove-dataset", index);
      }
    }
  }
};

const truncateName = (name: string): string => {
  if (name.length <= 20) return name;
  return name.substring(0, 17) + "...";
};
</script>

<style scoped>
.mobile-header {
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  color: white;
  padding: 8px 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.app-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.logo-icon {
  font-size: 20px;
}

.device-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-bottom {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dataset-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dataset-selector {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.mobile-select {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 14px;
  min-width: 0;
  backdrop-filter: blur(10px);
}

.mobile-select:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.3);
}

.mobile-select option {
  background: #2c3e50;
  color: white;
}

.mobile-btn {
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
  min-width: 44px;
  min-height: 44px;
  justify-content: center;
}

.mobile-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.mobile-btn-primary {
  background: #3498db;
  color: white;
}

.mobile-btn-primary:hover:not(:disabled) {
  background: #2980b9;
  transform: translateY(-1px);
}

.mobile-btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.mobile-btn-secondary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.2);
}

.mobile-btn-secondary.active {
  background: #e67e22;
  border-color: #e67e22;
}

.mobile-btn-danger {
  background: #e74c3c;
  color: white;
}

.mobile-btn-danger:hover:not(:disabled) {
  background: #c0392b;
}

.mobile-btn-small {
  padding: 6px 8px;
  font-size: 12px;
  min-width: 32px;
  min-height: 32px;
}

.btn-icon {
  font-size: 16px;
}

.btn-text {
  font-size: 12px;
}

.network-status {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 4px;
  font-size: 11px;
  align-self: flex-start;
}

.network-icon {
  font-size: 12px;
}

.network-icon.offline {
  color: #e74c3c;
}

.network-icon.wifi {
  color: #2ecc71;
}

.network-icon.cellular {
  color: #3498db;
}

.network-icon.cellular-slow {
  color: #f39c12;
}

.network-text {
  font-weight: 500;
}

/* Mobile responsive adjustments */
@media (max-width: 480px) {
  .mobile-header {
    padding: 6px 12px;
  }

  .app-title {
    font-size: 16px;
  }

  .logo-icon {
    font-size: 18px;
  }

  .device-badge {
    display: none;
  }

  .header-bottom {
    gap: 6px;
  }

  .dataset-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
  }

  .dataset-selector {
    width: 100%;
  }

  .mobile-btn {
    padding: 6px 10px;
    font-size: 13px;
    min-height: 40px;
  }

  .btn-text {
    display: none;
  }

  .mobile-btn-secondary .btn-text {
    display: inline;
  }
}

/* Extra small screens */
@media (max-width: 360px) {
  .mobile-header {
    padding: 4px 8px;
  }

  .app-title {
    font-size: 14px;
  }

  .mobile-btn {
    padding: 4px 8px;
    min-height: 36px;
    font-size: 12px;
  }

  .mobile-select {
    font-size: 13px;
    padding: 6px 10px;
  }
}

/* Landscape orientation */
@media (orientation: landscape) and (max-height: 500px) {
  .mobile-header {
    padding: 4px 12px;
  }

  .header-top {
    margin-bottom: 6px;
  }

  .header-bottom {
    gap: 4px;
  }

  .app-title {
    font-size: 14px;
  }

  .mobile-btn {
    padding: 4px 8px;
    min-height: 32px;
    font-size: 11px;
  }
}

/* Touch-friendly improvements */
@media (pointer: coarse) {
  .mobile-btn {
    min-height: 48px;
    min-width: 48px;
  }

  .mobile-btn-small {
    min-height: 40px;
    min-width: 40px;
  }

  .mobile-select {
    min-height: 44px;
  }
}
</style>
