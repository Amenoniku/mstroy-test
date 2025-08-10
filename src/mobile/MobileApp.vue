<template>
  <div id="mobile-app">
    <!-- Mobile Header -->
    <MobileHeader
      :datasets="datasets"
      :current-dataset="currentDataset"
      :view-mode="viewMode"
      :device-info="deviceInfo"
      :network-status="networkStatus"
      @add-dataset="handleAddDataset"
      @switch-dataset="handleSwitchDataset"
      @toggle-mode="handleToggleMode"
      @remove-dataset="handleRemoveDataset"
    />

    <!-- Status Bar -->
    <div class="status-bar" v-if="showStatusBar">
      <div class="status-item">
        <span class="status-icon">📱</span>
        <span>{{ deviceInfo.platform || 'Unknown' }}</span>
      </div>
      <div class="status-item">
        <span class="status-icon">📶</span>
        <span>{{ networkStatus.type || 'Unknown' }}</span>
      </div>
      <div class="status-item" v-if="savedFileCount > 0">
        <span class="status-icon">💾</span>
        <span>{{ savedFileCount }} сохранено</span>
      </div>
    </div>

    <!-- Main Content -->
    <main class="mobile-main-content">
      <div v-if="!currentDataset" class="no-data-screen">
        <div class="no-data-content">
          <div class="mobile-icon">📊</div>
          <h2>Файлы с данными еще не загружены</h2>
          <p>Нажмите "+" для загрузки файла с данными</p>
          <p class="mobile-hint">
            Совет: В мобильном приложении файлы сохраняются автоматически
          </p>
        </div>
      </div>

      <MobileTreeTable
        v-else
        :tree-store="treeStore"
        :view-mode="viewMode"
        :is-mobile="true"
        @item-updated="handleItemUpdated"
        @item-added="handleItemAdded"
        @item-removed="handleItemRemoved"
      />
    </main>

    <!-- Mobile Footer -->
    <div class="mobile-footer" v-if="currentDataset">
      <div class="footer-stats">
        <span>{{ treeStore.getAll().length }} элементов</span>
        <span>{{ treeStore.getRootItems().length }} корневых</span>
        <span>{{ currentDataset.saved ? '💾' : '⚠️' }} {{ currentDataset.saved ? 'Сохранено' : 'Не сохранено' }}</span>
      </div>
    </div>

    <!-- Loading Overlay -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>{{ loadingMessage }}</p>
    </div>

    <!-- Toast Notifications -->
    <div v-if="toast.show" class="toast" :class="toast.type">
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import MobileHeader from './MobileHeader.vue';
import MobileTreeTable from './MobileTreeTable.vue';
import { TreeStore } from '@/classes/TreeStore';
import { TreeItem, FileDataset, ViewMode } from '@/types';

// Информация об устройстве и сети Cordova
interface DeviceInfo {
  platform?: string;
  version?: string;
  model?: string;
  uuid?: string;
}

interface NetworkStatus {
  type?: string;
  isOnline?: boolean;
}

interface Toast {
  show: boolean;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

// Reactive state
const datasets = ref<FileDataset[]>([]);
const currentDatasetIndex = ref<number>(-1);
const viewMode = ref<ViewMode>('view');
const treeStore = ref<TreeStore>(new TreeStore());
const deviceInfo = ref<DeviceInfo>({});
const networkStatus = ref<NetworkStatus>({});
const isLoading = ref(false);
const loadingMessage = ref('');
const showStatusBar = ref(true);
const toast = ref<Toast>({
  show: false,
  message: '',
  type: 'info'
});

// Computed properties
const currentDataset = computed(() =>
  currentDatasetIndex.value >= 0 ? datasets.value[currentDatasetIndex.value] : null
);

const savedFileCount = computed(() => {
  return datasets.value.filter(d => d.saved).length;
});

// Cordova device ready handler
let deviceReadyHandler: (() => void) | null = null;
let networkChangeHandler: (() => void) | null = null;

onMounted(() => {
  console.log('MobileApp mounted');

  // Check if Cordova is available
  if (window.cordova) {
    deviceReadyHandler = onDeviceReady;
    document.addEventListener('deviceready', deviceReadyHandler, false);
  } else {
    // Browser fallback
    initializeApp();
  }
});

onUnmounted(() => {
  if (deviceReadyHandler) {
    document.removeEventListener('deviceready', deviceReadyHandler);
  }
  if (networkChangeHandler) {
    document.removeEventListener('offline', networkChangeHandler);
    document.removeEventListener('online', networkChangeHandler);
  }
});

function onDeviceReady() {
  console.log('Cordova device ready');

  // Get device information
  if (window.device) {
    deviceInfo.value = {
      platform: window.device.platform,
      version: window.device.version,
      model: window.device.model,
      uuid: window.device.uuid
    };
  }

  // Setup network monitoring
  setupNetworkMonitoring();

  // Initialize app
  initializeApp();

  showToast('Приложение готово к работе', 'success');
}

function setupNetworkMonitoring() {
  function updateNetworkStatus() {
    if (navigator.connection) {
      networkStatus.value = {
        type: navigator.connection.type,
        isOnline: navigator.onLine
      };
    } else {
      networkStatus.value = {
        type: navigator.onLine ? 'wifi' : 'none',
        isOnline: navigator.onLine
      };
    }
  }

  networkChangeHandler = updateNetworkStatus;
  document.addEventListener('offline', networkChangeHandler, false);
  document.addEventListener('online', networkChangeHandler, false);

  // Initial status
  updateNetworkStatus();
}

function initializeApp() {
  // Load saved datasets from device storage
  if (window.cordova && networkStatus.value.isOnline) {
    loadSavedDatasets();
  }

  // Auto-load last dataset
  if (datasets.value.length > 0) {
    currentDatasetIndex.value = 0;
  }
}

async function loadSavedDatasets() {
  try {
    isLoading.value = true;
    loadingMessage.value = 'Загрузка сохраненных файлов...';

    // This would use Cordova File plugin in real implementation
    // For now, simulate loading from localStorage
    const savedData = localStorage.getItem('mstroy_datasets');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      datasets.value = parsed.map((item: any) => ({
        ...item,
        dateAdded: new Date(item.dateAdded),
        saved: true
      }));
    }

    showToast('Файлы загружены', 'success');
  } catch (error) {
    console.error('Error loading saved datasets:', error);
    showToast('Ошибка загрузки файлов', 'error');
  } finally {
    isLoading.value = false;
  }
}

async function saveDatasetToDevice(dataset: FileDataset) {
  try {
    if (!networkStatus.value.isOnline) {
      showToast('Нет подключения к интернету. Файл сохранится позже.', 'warning');
      return;
    }

    isLoading.value = true;
    loadingMessage.value = 'Сохранение файла...';

    // In real implementation, would use Cordova File plugin
    // For now, use localStorage as fallback
    const currentSaved = localStorage.getItem('mstroy_datasets');
    const savedDatasets = currentSaved ? JSON.parse(currentSaved) : [];

    // Check if already exists
    const existingIndex = savedDatasets.findIndex((d: any) => d.name === dataset.name);

    if (existingIndex >= 0) {
      savedDatasets[existingIndex] = dataset;
    } else {
      savedDatasets.unshift(dataset);
    }

    localStorage.setItem('mstroy_datasets', JSON.stringify(savedDatasets));
    dataset.saved = true;

    showToast('Файл сохранен', 'success');
  } catch (error) {
    console.error('Error saving dataset:', error);
    showToast('Ошибка сохранения файла', 'error');
  } finally {
    isLoading.value = false;
  }
}

// Watch for dataset changes to update TreeStore
watch(
  currentDataset,
  (newDataset) => {
    if (newDataset) {
      treeStore.value = new TreeStore(newDataset.data);
    } else {
      treeStore.value = new TreeStore();
    }
  },
  { immediate: true }
);

// Methods
const handleAddDataset = (file: File) => {
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      isLoading.value = true;
      loadingMessage.value = 'Обработка файла...';

      const content = e.target?.result as string;
      const data: TreeItem[] = JSON.parse(content);

      // Validate data structure
      if (!Array.isArray(data)) {
        throw new Error('File must contain an array of items');
      }

      // Validate each item has required properties
      for (const item of data) {
        if (
          !Object.prototype.hasOwnProperty.call(item, 'id') ||
          !Object.prototype.hasOwnProperty.call(item, 'parent') ||
          !Object.prototype.hasOwnProperty.call(item, 'label')
        ) {
          throw new Error('Each item must have id, parent, and label properties');
        }
      }

      const newDataset: FileDataset = {
        name: file.name,
        data,
        dateAdded: new Date(),
        saved: false
      };

      // Add to beginning of array (newest first)
      datasets.value.unshift(newDataset);
      currentDatasetIndex.value = 0;

      // Auto-save in mobile app if online
      if (window.cordova && networkStatus.value.isOnline) {
        await saveDatasetToDevice(newDataset);
      }

      showToast(`Файл "${file.name}" загружен`, 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Неизвестная ошибка';
      showToast(`Ошибка при загрузке файла: ${message}`, 'error');
    } finally {
      isLoading.value = false;
    }
  };
  reader.readAsText(file);
};

const handleSwitchDataset = (index: number) => {
  if (index >= 0 && index < datasets.value.length) {
    currentDatasetIndex.value = index;
    showToast(`Переключено на "${datasets.value[index].name}"`, 'info');
  }
};

const handleToggleMode = () => {
  viewMode.value = viewMode.value === 'view' ? 'edit' : 'view';
  const modeText = viewMode.value === 'view' ? 'просмотра' : 'редактирования';
  showToast(`Режим ${modeText} активирован`, 'info');
};

const handleRemoveDataset = async (index: number) => {
  if (index >= 0 && index < datasets.value.length) {
    const dataset = datasets.value[index];

    try {
      // Remove from device storage if saved
      if (dataset.saved && window.cordova) {
        const currentSaved = localStorage.getItem('mstroy_datasets');
        if (currentSaved) {
          const savedDatasets = JSON.parse(currentSaved);
          const filteredDatasets = savedDatasets.filter((d: any) => d.name !== dataset.name);
          localStorage.setItem('mstroy_datasets', JSON.stringify(filteredDatasets));
        }
      }

      datasets.value.splice(index, 1);

      // Adjust current dataset index
      if (currentDatasetIndex.value === index) {
        currentDatasetIndex.value = datasets.value.length > 0 ? 0 : -1;
      } else if (currentDatasetIndex.value > index) {
        currentDatasetIndex.value--;
      }

      showToast(`Файл "${dataset.name}" удален`, 'success');
    } catch (error) {
      showToast('Ошибка при удалении файла', 'error');
    }
  }
};

const handleItemUpdated = async (item: TreeItem) => {
  if (currentDataset.value) {
    treeStore.value.updateItem(item);
    updateCurrentDatasetData();

    // Auto-save if mobile and online
    if (window.cordova && networkStatus.value.isOnline && currentDataset.value.saved) {
      await saveDatasetToDevice(currentDataset.value);
    }
  }
};

const handleItemAdded = async (item: TreeItem) => {
  if (currentDataset.value) {
    treeStore.value.addItem(item);
    updateCurrentDatasetData();

    // Auto-save if mobile and online
    if (window.cordova && networkStatus.value.isOnline && currentDataset.value.saved) {
      await saveDatasetToDevice(currentDataset.value);
    }
  }
};

const handleItemRemoved = async (id: string | number) => {
  if (currentDataset.value) {
    treeStore.value.removeItem(id);
    updateCurrentDatasetData();

    // Auto-save if mobile and online
    if (window.cordova && networkStatus.value.isOnline && currentDataset.value.saved) {
      await saveDatasetToDevice(currentDataset.value);
    }
  }
};

const updateCurrentDatasetData = () => {
  if (currentDataset.value) {
    currentDataset.value.data = treeStore.value.getAll();
  }
};

function showToast(message: string, type: Toast['type'] = 'info') {
  toast.value = {
    show: true,
    message,
    type
  };

  setTimeout(() => {
    toast.value.show = false;
  }, 3000);
}

// Expose methods for debugging
if (process.env.NODE_ENV === 'development') {
  (window as any).mobileApp = {
    datasets,
    currentDataset,
    deviceInfo,
    networkStatus,
    showToast
  };
}
</script>

<style scoped>
#mobile-app {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.status-bar {
  background: #34495e;
  color: white;
  padding: 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  flex-wrap: wrap;
  gap: 8px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-icon {
  font-size: 14px;
}

.mobile-main-content {
  flex: 1;
  padding: 8px;
  overflow-y: auto;
}

.no-data-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 20px;
}

.no-data-content {
  text-align: center;
  background: white;
  padding: 40px 20px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 400px;
}

.mobile-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.no-data-content h2 {
  color: #333;
  margin-bottom: 16px;
  font-size: 20px;
}

.no-data-content p {
  color: #666;
  font-size: 16px;
  margin: 8px 0;
}

.mobile-hint {
  background: #e8f5e8;
  color: #2d5a2d;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  margin-top: 16px;
}

.mobile-footer {
  background: #ecf0f1;
  padding: 12px 16px;
  border-top: 1px solid #bdc3c7;
}

.footer-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #7f8c8d;
  gap: 8px;
  flex-wrap: wrap;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  color: white;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #3498db;
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.toast {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 20px;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  z-index: 9998;
  max-width: 90%;
  text-align: center;
  animation: slideIn 0.3s ease-out;
}

.toast.success {
  background: #27ae60;
}

.toast.error {
  background: #e74c3c;
}

.toast.warning {
  background: #f39c12;
}

.toast.info {
  background: #3498db;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translate(-50%, -20px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}

/* Mobile responsive adjustments */
@media (max-width: 480px) {
  .mobile-main-content {
    padding: 4px;
  }

  .no-data-content {
    padding: 30px 15px;
    margin: 0 10px;
  }

  .no-data-content h2 {
    font-size: 18px;
  }

  .status-bar {
    padding: 6px 12px;
    font-size: 11px;
  }

  .footer-stats {
    font-size: 11px;
    justify-content: center;
    text-align: center;
  }
}

/* Landscape orientation adjustments */
@media (orientation: landscape) and (max-height: 500px) {
  .no-data-screen {
    min-height: 40vh;
  }

  .no-data-content {
    padding: 20px 15px;
  }

  .mobile-icon {
    font-size: 32px;
    margin-bottom: 8px;
  }

  .no-data-content h2 {
    font-size: 16px;
    margin-bottom: 8px;
  }
}
</style>
