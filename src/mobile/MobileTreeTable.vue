<template>
  <div class="mobile-tree-table">
    <!-- Мобильные элементы управления -->
    <div class="mobile-controls" v-if="viewMode === 'edit'">
      <button class="mobile-btn mobile-btn-primary" @click="addRootItem">
        <span class="btn-icon">🌲</span>
        <span class="btn-text">Добавить корневой</span>
      </button>

      <div class="controls-info">
        <span class="item-count">{{ itemCount }} элементов</span>
        <span class="expanded-count">{{ expandedCount }} развернуто</span>
      </div>
    </div>

    <!-- Контент дерева -->
    <div class="mobile-tree-content">
      <div v-if="!hasData" class="no-data">
        <div class="no-data-icon">📄</div>
        <p>Нет данных для отображения</p>
      </div>

      <div v-else class="tree-list">
        <div
          v-for="item in visibleItems"
          :key="item.id"
          class="tree-item"
          :class="{
            'root-item': item.parent === null,
            'has-children': hasChildren(item.id),
            expanded: isExpanded(item.id),
          }"
          :style="{ paddingLeft: getIndentLevel(item) * 20 + 'px' }"
        >
          <!-- Заголовок элемента -->
          <div class="item-header" @click="toggleExpand(item.id)">
            <div class="item-left">
              <!-- Кнопка разворачивания/сворачивания -->
              <button
                v-if="hasChildren(item.id)"
                class="expand-btn"
                @click.stop="toggleExpand(item.id)"
              >
                {{ isExpanded(item.id) ? "−" : "+" }}
              </button>
              <div v-else class="expand-spacer"></div>

              <!-- Иконка категории -->
              <span class="category-icon">
                {{ getCategoryIcon(item.id) }}
              </span>

              <!-- Название элемента -->
              <div class="item-label">
                <span
                  v-if="viewMode === 'edit'"
                  :contenteditable="viewMode === 'edit'"
                  @blur="updateLabel(item, $event)"
                  @keydown.enter.prevent="$event.target.blur()"
                  class="editable-label"
                  :class="{ editing: isEditing === item.id }"
                  @focus="isEditing = item.id"
                >
                  {{ item.label }}
                </span>
                <span v-else class="readonly-label">{{ item.label }}</span>

                <div class="item-meta">
                  <span class="item-id">ID: {{ item.id }}</span>
                  <span class="item-category">{{ getCategory(item.id) }}</span>
                </div>
              </div>
            </div>

            <div class="item-right" v-if="viewMode === 'edit'">
              <!-- Кнопки действий -->
              <div class="action-buttons">
                <button
                  class="action-btn add-btn"
                  @click.stop="addChild(item.id)"
                  title="Добавить дочерний"
                >
                  +
                </button>
                <button
                  class="action-btn remove-btn"
                  @click.stop="removeItem(item.id)"
                  title="Удалить"
                >
                  ×
                </button>
              </div>
            </div>
          </div>

          <!-- Значок количества дочерних элементов -->
          <div
            v-if="hasChildren(item.id)"
            class="children-badge"
            @click="toggleExpand(item.id)"
          >
            {{ getChildrenCount(item.id) }} {{ getChildrenText(item.id) }}
          </div>
        </div>
      </div>
    </div>

    <!-- Мобильная плавающая кнопка действия -->
    <div v-if="viewMode === 'edit'" class="floating-actions">
      <button
        class="fab fab-primary"
        @click="addRootItem"
        title="Добавить корневой элемент"
      >
        +
      </button>
    </div>

    <!-- Quick Stats -->
    <div class="quick-stats" v-if="hasData">
      <div class="stat-item">
        <span class="stat-value">{{ treeStore.getAll().length }}</span>
        <span class="stat-label">всего</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ treeStore.getRootItems().length }}</span>
        <span class="stat-label">корневых</span>
      </div>
      <div class="stat-item">
        <span class="stat-value">{{ expandedItems.size }}</span>
        <span class="stat-label">развернуто</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { TreeStore } from "@/classes/TreeStore";
import { TreeItem, ViewMode } from "@/types";

// Пропсы компонента
interface Props {
  treeStore: TreeStore;
  viewMode: ViewMode;
  isMobile?: boolean;
}

// События компонента
interface Emits {
  (e: "item-updated", item: TreeItem): void;
  (e: "item-added", item: TreeItem): void;
  (e: "item-removed", id: string | number): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const expandedItems = ref<Set<string | number>>(new Set());
const isEditing = ref<string | number | null>(null);

// Вычисляемые свойства
const hasData = computed(() => {
  return props.treeStore.getAll().length > 0;
});

const itemCount = computed(() => {
  return props.treeStore.getAll().length;
});

const expandedCount = computed(() => {
  return expandedItems.value.size;
});

const visibleItems = computed(() => {
  const allItems = props.treeStore.getAll();
  const result: TreeItem[] = [];

  // Начинаем с корневых элементов
  const rootItems = props.treeStore.getRootItems();

  function addItemsRecursively(parentId: string | number | null, level = 0) {
    const children = allItems.filter((item) => item.parent === parentId);

    children.forEach((item) => {
      result.push({ ...item, level });

      // Если элемент развернут, добавляем его детей
      if (isExpanded(item.id)) {
        addItemsRecursively(item.id, level + 1);
      }
    });
  }

  addItemsRecursively(null);

  return result;
});

// Методы
function getIndentLevel(item: any): number {
  return item.level || 0;
}

function hasChildren(id: string | number): boolean {
  return props.treeStore.hasChildren(id);
}

function getCategory(id: string | number): string {
  return props.treeStore.getItemCategory(id);
}

function getCategoryIcon(id: string | number): string {
  const category = getCategory(id);
  return category === "Группа" ? "📁" : "📄";
}

function getChildrenCount(id: string | number): number {
  return props.treeStore.getChildren(id).length;
}

function getChildrenText(id: string | number): string {
  const count = getChildrenCount(id);
  if (count === 1) return "элемент";
  if (count >= 2 && count <= 4) return "элемента";
  return "элементов";
}

function isExpanded(id: string | number): boolean {
  return expandedItems.value.has(id);
}

function toggleExpand(id: string | number): void {
  if (!hasChildren(id)) return;

  if (expandedItems.value.has(id)) {
    expandedItems.value.delete(id);
  } else {
    expandedItems.value.add(id);
  }
}

function updateLabel(item: TreeItem, event: Event): void {
  const target = event.target as HTMLElement;
  const newLabel = target.textContent?.trim() || item.label;

  isEditing.value = null;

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
    label: `Новый элемент ${newId.toString().slice(-4)}`,
  };

  emit("item-added", newItem);
}

function addChild(parentId: string | number): void {
  const newId = generateNewId();
  const newItem: TreeItem = {
    id: newId,
    parent: parentId,
    label: `Дочерний элемент ${newId.toString().slice(-4)}`,
  };

  // Автоматически разворачиваем родителя для показа нового ребенка
  expandedItems.value.add(parentId);

  emit("item-added", newItem);
}

function removeItem(id: string | number): void {
  const item = props.treeStore.getItem(id);
  if (!item) return;

  const childrenCount = props.treeStore.getAllChildren(id).length;
  let confirmMessage = `Удалить элемент "${item.label}"?`;

  if (childrenCount > 0) {
    confirmMessage += `\n\nВНИМАНИЕ: Будет удалено ${
      childrenCount + 1
    } элементов (включая все дочерние)!`;
  }

  if (confirm(confirmMessage)) {
    emit("item-removed", id);
  }
}

function generateNewId(): string {
  return `mobile_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
}

// Автоматически разворачиваем корневые элементы при монтировании
setTimeout(() => {
  if (props.isMobile) {
    // На мобильных устройствах изначально разворачиваем корневые элементы
    props.treeStore.getRootItems().forEach((item) => {
      expandedItems.value.add(item.id);
    });
  }
}, 100);
</script>

<style scoped>
.mobile-tree-table {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: relative;
}

.mobile-controls {
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #dee2e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.controls-info {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #6c757d;
}

.item-count,
.expanded-count {
  font-weight: 500;
}

.mobile-tree-content {
  max-height: 70vh;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.no-data {
  padding: 60px 20px;
  text-align: center;
  color: #6c757d;
}

.no-data-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.tree-list {
  padding: 8px 0;
}

.tree-item {
  border-bottom: 1px solid #f1f3f4;
  position: relative;
  transition: background-color 0.2s ease;
}

.tree-item:last-child {
  border-bottom: none;
}

.tree-item.root-item {
  background: linear-gradient(90deg, #e3f2fd 0%, transparent 100%);
  border-left: 4px solid #2196f3;
}

.tree-item.has-children.expanded {
  background: linear-gradient(90deg, #f3e5f5 0%, transparent 100%);
}

.item-header {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  min-height: 60px;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.expand-btn {
  width: 32px;
  height: 32px;
  border: 2px solid #dee2e6;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #495057;
  flex-shrink: 0;
}

.expand-btn:hover {
  border-color: #007bff;
  background: #007bff;
  color: white;
  transform: scale(1.1);
}

.expand-spacer {
  width: 32px;
  flex-shrink: 0;
}

.category-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.item-label {
  flex: 1;
  min-width: 0;
}

.editable-label {
  display: block;
  font-weight: 500;
  font-size: 16px;
  color: #212529;
  line-height: 1.4;
  word-wrap: break-word;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
  outline: none;
  border: 2px solid transparent;
}

.editable-label:focus,
.editable-label.editing {
  background: #fff3cd;
  border-color: #ffc107;
  box-shadow: 0 0 0 2px rgba(255, 193, 7, 0.25);
}

.readonly-label {
  font-weight: 500;
  font-size: 16px;
  color: #212529;
  line-height: 1.4;
  word-wrap: break-word;
}

.item-meta {
  display: flex;
  gap: 12px;
  margin-top: 4px;
  font-size: 12px;
  color: #6c757d;
  flex-wrap: wrap;
}

.item-id {
  font-family: "Courier New", monospace;
  background: #f8f9fa;
  padding: 2px 6px;
  border-radius: 3px;
}

.item-category {
  background: #e9ecef;
  padding: 2px 6px;
  border-radius: 3px;
  font-weight: 500;
}

.item-right {
  flex-shrink: 0;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-btn {
  background: #28a745;
  color: white;
}

.add-btn:hover {
  background: #218838;
  transform: scale(1.1);
}

.remove-btn {
  background: #dc3545;
  color: white;
}

.remove-btn:hover {
  background: #c82333;
  transform: scale(1.1);
}

.children-badge {
  position: absolute;
  bottom: 4px;
  right: 16px;
  background: #6c757d;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.children-badge:hover {
  background: #495057;
  transform: scale(1.05);
}

.floating-actions {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}

.fab {
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  font-size: 24px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.fab-primary {
  background: #007bff;
  color: white;
}

.fab:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
}

.quick-stats {
  padding: 12px 16px;
  background: #f8f9fa;
  border-top: 1px solid #dee2e6;
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.stat-item {
  text-align: center;
  flex: 1;
}

.stat-value {
  display: block;
  font-size: 18px;
  font-weight: bold;
  color: #007bff;
}

.stat-label {
  font-size: 11px;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.mobile-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.mobile-btn-primary {
  background: #007bff;
  color: white;
}

.mobile-btn-primary:hover {
  background: #0056b3;
  transform: translateY(-1px);
}

.btn-icon {
  font-size: 16px;
}

/* Mobile specific adjustments */
@media (max-width: 480px) {
  .mobile-controls {
    padding: 12px;
    flex-direction: column;
    align-items: stretch;
  }

  .controls-info {
    justify-content: center;
    margin-top: 8px;
  }

  .item-header {
    padding: 10px 12px;
    min-height: 56px;
  }

  .item-left {
    gap: 8px;
  }

  .expand-btn {
    width: 28px;
    height: 28px;
    font-size: 14px;
  }

  .expand-spacer {
    width: 28px;
  }

  .editable-label,
  .readonly-label {
    font-size: 15px;
  }

  .action-btn {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  .floating-actions {
    bottom: 16px;
    right: 16px;
  }

  .fab {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }
}

/* Extra small screens */
@media (max-width: 360px) {
  .tree-item {
    padding-left: 0 !important;
  }

  .item-header {
    padding: 8px 10px;
  }

  .item-left {
    gap: 6px;
  }

  .item-meta {
    flex-direction: column;
    gap: 4px;
  }
}

/* Landscape orientation adjustments */
@media (orientation: landscape) and (max-height: 500px) {
  .mobile-tree-content {
    max-height: 60vh;
  }

  .mobile-controls {
    padding: 8px 12px;
  }

  .quick-stats {
    padding: 8px 12px;
  }

  .floating-actions {
    bottom: 12px;
    right: 12px;
  }
}

/* Touch-friendly improvements */
@media (pointer: coarse) {
  .expand-btn {
    min-width: 44px;
    min-height: 44px;
  }

  .action-btn {
    min-width: 44px;
    min-height: 44px;
  }

  .children-badge {
    min-height: 24px;
    padding: 4px 8px;
  }
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
  .mobile-tree-table {
    background: #1a1a1a;
    color: #ffffff;
  }

  .mobile-controls {
    background: linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%);
    border-bottom-color: #333;
  }

  .tree-item {
    border-bottom-color: #333;
  }

  .tree-item.root-item {
    background: linear-gradient(90deg, #1a237e 0%, transparent 100%);
    border-left-color: #3f51b5;
  }

  .editable-label,
  .readonly-label {
    color: #ffffff;
  }

  .item-id {
    background: #333;
    color: #fff;
  }

  .item-category {
    background: #444;
    color: #fff;
  }

  .quick-stats {
    background: #2d2d2d;
    border-top-color: #333;
  }
}
</style>
