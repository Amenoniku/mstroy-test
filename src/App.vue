<template>
  <div id="app">
    <Header
      :datasets="datasets"
      :current-dataset="currentDataset"
      :view-mode="viewMode"
      @add-dataset="handleAddDataset"
      @switch-dataset="handleSwitchDataset"
      @toggle-mode="handleToggleMode"
      @remove-dataset="handleRemoveDataset"
    />

    <main class="main-content">
      <div v-if="!currentDataset" class="no-data-screen">
        <div class="no-data-content">
          <h2>Файлы с данными еще не загружены</h2>
          <p>Нажмите "Добавить датасет" для загрузки файла с данными</p>
        </div>
      </div>

      <TreeTable
        v-else
        :tree-store="treeStore"
        :view-mode="viewMode"
        @item-updated="handleItemUpdated"
        @item-added="handleItemAdded"
        @item-removed="handleItemRemoved"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import Header from "@/components/Header.vue";
import TreeTable from "@/components/TreeTable.vue";
import { TreeStore } from "@/classes/TreeStore";
import { TreeItem, FileDataset, ViewMode } from "@/types";

// Реактивное состояние
const datasets = ref<FileDataset[]>([]);
const currentDatasetIndex = ref<number>(-1);
const viewMode = ref<ViewMode>("view");
const treeStore = ref<TreeStore>(new TreeStore());

// Вычисляемые свойства
const currentDataset = computed(() =>
  currentDatasetIndex.value >= 0
    ? datasets.value[currentDatasetIndex.value]
    : null
);

// Отслеживание изменений датасета для обновления TreeStore
watch(
  currentDataset,
  (newDataset) => {
    console.log("Dataset changed:", newDataset);
    if (newDataset) {
      console.log("Creating TreeStore with data:", newDataset.data);
      treeStore.value = new TreeStore(newDataset.data);
      const allItems = treeStore.value.getAll();
      console.log("TreeStore created, items count:", allItems.length);
      console.log("TreeStore items:", allItems);
      console.log("TreeStore root items:", treeStore.value.getRootItems());
    } else {
      console.log("No dataset, creating empty TreeStore");
      treeStore.value = new TreeStore();
    }
  },
  { immediate: true }
);

// Методы
const handleAddDataset = (file: File) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const content = e.target?.result as string;
      const data: TreeItem[] = JSON.parse(content);

      console.log("Loaded data:", data);

      // Проверка структуры данных
      if (!Array.isArray(data)) {
        throw new Error("File must contain an array of items");
      }

      // Проверка наличия обязательных свойств у каждого элемента
      for (const item of data) {
        if (
          !Object.prototype.hasOwnProperty.call(item, "id") ||
          !Object.prototype.hasOwnProperty.call(item, "parent") ||
          !Object.prototype.hasOwnProperty.call(item, "label")
        ) {
          throw new Error(
            "Each item must have id, parent, and label properties"
          );
        }
      }

      const newDataset: FileDataset = {
        name: file.name,
        data,
        dateAdded: new Date(),
        saved: false, // В браузерном режиме файлы никогда не сохраняются
      };

      console.log("Created dataset:", newDataset);

      // Добавление в начало массива (новые первыми)
      datasets.value.unshift(newDataset);
      currentDatasetIndex.value = 0;

      console.log("Current datasets:", datasets.value);
      console.log("Current dataset index:", currentDatasetIndex.value);
      console.log("TreeStore will receive:", newDataset.data);
    } catch (error) {
      console.error("Error loading file:", error);
      alert(
        `Ошибка при загрузке файла: ${
          error instanceof Error ? error.message : "Неизвестная ошибка"
        }`
      );
    }
  };
  reader.readAsText(file);
};

const handleSwitchDataset = (index: number) => {
  if (index >= 0 && index < datasets.value.length) {
    currentDatasetIndex.value = index;
  }
};

const handleToggleMode = () => {
  viewMode.value = viewMode.value === "view" ? "edit" : "view";
};

const handleRemoveDataset = (index: number) => {
  if (index >= 0 && index < datasets.value.length) {
    datasets.value.splice(index, 1);

    // Корректировка индекса текущего датасета
    if (currentDatasetIndex.value === index) {
      // Если удаляется текущий датасет, переключаемся на первый доступный или на отсутствие
      currentDatasetIndex.value = datasets.value.length > 0 ? 0 : -1;
    } else if (currentDatasetIndex.value > index) {
      // Если удаляется датасет перед текущим, корректируем индекс
      currentDatasetIndex.value--;
    }
  }
};

const handleItemUpdated = (item: TreeItem) => {
  if (currentDataset.value) {
    treeStore.value.updateItem(item);
    updateCurrentDatasetData();
  }
};

const handleItemAdded = (item: TreeItem) => {
  if (currentDataset.value) {
    treeStore.value.addItem(item);
    updateCurrentDatasetData();
  }
};

const handleItemRemoved = (id: string | number) => {
  if (currentDataset.value) {
    treeStore.value.removeItem(id);
    updateCurrentDatasetData();
  }
};

const updateCurrentDatasetData = () => {
  if (currentDataset.value) {
    currentDataset.value.data = treeStore.value.getAll();
  }
};
</script>

<style scoped>
#app {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.main-content {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.no-data-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.no-data-content {
  text-align: center;
  background: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.no-data-content h2 {
  color: #333;
  margin-bottom: 16px;
  font-size: 24px;
}

.no-data-content p {
  color: #666;
  font-size: 16px;
  margin: 0;
}
</style>
