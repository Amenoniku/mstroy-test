<template>
  <div class="tree-table">
    <div class="table-controls" v-if="viewMode === 'edit'">
      <button class="btn btn-primary" @click="addRootItem">
        + Добавить корневой элемент
      </button>
    </div>

    <div class="table-container">
      <div v-if="!hasData" class="no-data">
        <p>Нет данных для отображения</p>
      </div>

      <div v-else class="simple-table">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Родитель</th>
              <th>Наименование</th>
              <th>Категория</th>
              <th v-if="viewMode === 'edit'">Действия</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="item in sortedItems" :key="item.id">
              <tr :class="{ 'root-item': item.parent === null }">
                <td>{{ item.id }}</td>
                <td>{{ item.parent === null ? "—" : item.parent }}</td>
                <td>
                  <span :style="{ marginLeft: getLevel(item) * 20 + 'px' }">
                    <span
                      v-if="hasChildren(item.id)"
                      class="expand-icon"
                      @click="toggleExpand(item.id)"
                    >
                      {{ isExpanded(item.id) ? "−" : "+" }}
                    </span>
                    <span
                      v-if="viewMode === 'edit'"
                      contenteditable
                      @blur="updateLabel(item, $event)"
                      @keydown.enter.prevent="$event.target.blur()"
                    >
                      {{ item.label }}
                    </span>
                    <span v-else>{{ item.label }}</span>
                  </span>
                </td>
                <td>{{ getCategory(item.id) }}</td>
                <td v-if="viewMode === 'edit'" class="actions">
                  <button
                    class="btn-icon btn-add"
                    @click="addChild(item.id)"
                    title="Добавить дочерний"
                  >
                    +
                  </button>
                  <button
                    class="btn-icon btn-remove"
                    @click="removeItem(item.id)"
                    title="Удалить"
                  >
                    ×
                  </button>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { TreeStore } from "@/classes/TreeStore";
import { TreeItem, ViewMode } from "@/types";

interface Props {
  treeStore: TreeStore;
  viewMode: ViewMode;
}

interface Emits {
  (e: "item-updated", item: TreeItem): void;
  (e: "item-added", item: TreeItem): void;
  (e: "item-removed", id: string | number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const expandedItems = ref<Set<string | number>>(new Set());

const hasData = computed(() => {
  return props.treeStore.getAll().length > 0;
});

const sortedItems = computed(() => {
  const allItems = props.treeStore.getAll();
  const result: TreeItem[] = [];

  // Сначала получаем корневые элементы
  const rootItems = props.treeStore.getRootItems();

  // Рекурсивно добавляем элементы в древовидном порядке
  function addItemsRecursively(
    items: TreeItem[],
    parentId: string | number | null = null
  ) {
    const filteredItems = items.filter((item) => item.parent === parentId);

    filteredItems.forEach((item) => {
      result.push(item);

      // Если элемент развернут, добавляем его детей
      if (isExpanded(item.id)) {
        const children = props.treeStore.getChildren(item.id);
        if (children.length > 0) {
          addItemsRecursively(allItems, item.id);
        }
      }
    });
  }

  addItemsRecursively(allItems, null);
  return result;
});

function getLevel(item: TreeItem): number {
  let level = 0;
  let current = item;

  while (current.parent !== null) {
    level++;
    current = props.treeStore.getItem(current.parent);
    if (!current) break;
  }

  return level;
}

function hasChildren(id: string | number): boolean {
  return props.treeStore.hasChildren(id);
}

function getCategory(id: string | number): string {
  return props.treeStore.getItemCategory(id);
}

function isExpanded(id: string | number): boolean {
  return expandedItems.value.has(id);
}

function toggleExpand(id: string | number): void {
  if (expandedItems.value.has(id)) {
    expandedItems.value.delete(id);
  } else {
    expandedItems.value.add(id);
  }
}

function updateLabel(item: TreeItem, event: Event): void {
  const target = event.target as HTMLElement;
  const newLabel = target.textContent?.trim() || item.label;

  if (newLabel !== item.label) {
    const updatedItem = { ...item, label: newLabel };
    emit("item-updated", updatedItem);
  }
}

function addRootItem(): void {
  const newId = generateNewId();
  const newItem: TreeItem = {
    id: newId,
    parent: null,
    label: `Новый элемент ${newId}`,
  };

  emit("item-added", newItem);
}

function addChild(parentId: string | number): void {
  const newId = generateNewId();
  const newItem: TreeItem = {
    id: newId,
    parent: parentId,
    label: `Новый дочерний элемент ${newId}`,
  };

  // Автоматически разворачиваем родителя для показа нового ребенка
  expandedItems.value.add(parentId);

  emit("item-added", newItem);
}

function removeItem(id: string | number): void {
  const item = props.treeStore.getItem(id);
  if (
    item &&
    confirm(`Удалить элемент "${item.label}" и все его дочерние элементы?`)
  ) {
    emit("item-removed", id);
  }
}

function generateNewId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
}

// Автоматически разворачиваем корневые элементы изначально
setTimeout(() => {
  props.treeStore.getRootItems().forEach((item) => {
    expandedItems.value.add(item.id);
  });
}, 100);
</script>

<style scoped>
.tree-table {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-controls {
  padding: 16px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #f8f9fa;
}

.table-container {
  max-height: 600px;
  overflow-y: auto;
}

.no-data {
  padding: 40px;
  text-align: center;
  color: #666;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.data-table th,
.data-table td {
  padding: 12px 8px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.data-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #2c3e50;
  position: sticky;
  top: 0;
  z-index: 10;
}

.data-table tr:hover {
  background-color: #f8f9fa;
}

.root-item {
  background-color: #f0f8ff;
}

.expand-icon {
  display: inline-block;
  width: 20px;
  height: 20px;
  line-height: 20px;
  text-align: center;
  cursor: pointer;
  border: 1px solid #ccc;
  border-radius: 3px;
  margin-right: 8px;
  background: white;
  font-family: monospace;
  font-weight: bold;
}

.expand-icon:hover {
  background: #e9ecef;
  border-color: #999;
}

.actions {
  text-align: center;
  white-space: nowrap;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-icon {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 50%;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
  margin: 0 2px;
}

.btn-add {
  background: #27ae60;
  color: white;
}

.btn-add:hover {
  background: #219a52;
  transform: scale(1.1);
}

.btn-remove {
  background: #e74c3c;
  color: white;
}

.btn-remove:hover {
  background: #c0392b;
  transform: scale(1.1);
}

/* Редактируемый контент */
[contenteditable] {
  background: #fff;
  border: 1px solid transparent;
  border-radius: 3px;
  padding: 2px 4px;
  min-width: 100px;
  outline: none;
}

[contenteditable]:focus {
  border-color: #3498db;
  background: #f8f9fa;
}

/* Адаптивность для мобильных устройств */
@media (max-width: 768px) {
  .table-container {
    max-height: 500px;
  }

  .data-table {
    font-size: 12px;
  }

  .data-table th,
  .data-table td {
    padding: 8px 4px;
  }

  .table-controls {
    padding: 12px 16px;
  }
}

@media (max-width: 480px) {
  .data-table th:nth-child(1),
  .data-table td:nth-child(1) {
    display: none; /* Скрываем колонку ID на очень маленьких экранах */
  }
}
</style>
