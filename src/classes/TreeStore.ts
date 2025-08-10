import { TreeItem } from "@/types";

export class TreeStore {
  private items: TreeItem[] = [];
  private itemsMap: Map<string | number, TreeItem> = new Map();
  private childrenMap: Map<string | number, TreeItem[]> = new Map();
  private parentMap: Map<string | number, TreeItem> = new Map();

  constructor(items: TreeItem[] = []) {
    this.setItems(items);
  }

  /**
   * Перестраивает внутренние карты для быстрого поиска
   */
  private rebuildMaps(): void {
    this.itemsMap.clear();
    this.childrenMap.clear();
    this.parentMap.clear();

    // Создание карты элементов
    for (const item of this.items) {
      this.itemsMap.set(item.id, item);
    }

    // Создание карт детей и родителей
    for (const item of this.items) {
      if (item.parent !== null) {
        // Добавление в карту детей
        if (!this.childrenMap.has(item.parent)) {
          this.childrenMap.set(item.parent, []);
        }
        this.childrenMap.get(item.parent)!.push(item);

        // Добавление в карту родителей
        const parent = this.itemsMap.get(item.parent);
        if (parent) {
          this.parentMap.set(item.id, parent);
        }
      }
    }
  }

  /**
   * Возвращает исходный массив элементов
   */
  getAll(): TreeItem[] {
    return [...this.items];
  }

  /**
   * Принимает id элемента и возвращает сам объект элемента
   */
  getItem(id: string | number): TreeItem | null {
    return this.itemsMap.get(id) || null;
  }

  /**
   * Принимает id элемента и возвращает массив элементов, которые являются детьми элемента с данным id
   * Если у элемента нет детей, возвращает пустой массив
   */
  getChildren(id: string | number): TreeItem[] {
    return this.childrenMap.get(id) || [];
  }

  /**
   * Принимает id элемента и возвращает массив элементов, которые являются прямыми детьми + все их дети рекурсивно
   */
  getAllChildren(id: string | number): TreeItem[] {
    const result: TreeItem[] = [];
    const directChildren = this.getChildren(id);

    for (const child of directChildren) {
      result.push(child);
      result.push(...this.getAllChildren(child.id));
    }

    return result;
  }

  /**
   * Принимает id элемента и возвращает массив цепочки родительских элементов от элемента до корня
   * Порядок важен: от данного элемента до корня
   */
  getAllParents(id: string | number): TreeItem[] {
    const result: TreeItem[] = [];
    let current = this.getItem(id);

    while (current) {
      result.push(current);
      if (current.parent === null) {
        break;
      }
      current = this.parentMap.get(current.id) || null;
    }

    return result;
  }

  /**
   * Принимает новый объект элемента и добавляет его в структуру хранения
   */
  addItem(item: TreeItem): void {
    // Проверка существования элемента с данным id
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Item with id ${item.id} already exists`);
    }

    // Проверка существования родителя, если указан
    if (item.parent !== null && !this.itemsMap.has(item.parent)) {
      throw new Error(`Parent with id ${item.parent} does not exist`);
    }

    this.items.push(item);
    this.rebuildMaps();
  }

  /**
   * Принимает id элемента и удаляет соответствующий элемент и всех его детей из хранилища
   */
  removeItem(id: string | number): void {
    const item = this.getItem(id);
    if (!item) {
      return;
    }

    // Получение всех детей для их удаления
    const allChildren = this.getAllChildren(id);
    const idsToRemove = new Set([id, ...allChildren.map((child) => child.id)]);

    // Удаление элементов из основного массива
    this.items = this.items.filter((item) => !idsToRemove.has(item.id));
    this.rebuildMaps();
  }

  /**
   * Принимает обновленный объект элемента и обновляет элемент в хранилище
   */
  updateItem(updatedItem: TreeItem): void {
    const existingItemIndex = this.items.findIndex(
      (item) => item.id === updatedItem.id
    );
    if (existingItemIndex === -1) {
      throw new Error(`Item with id ${updatedItem.id} does not exist`);
    }

    // Проверка существования родителя, если указан, и что это не сам элемент
    if (
      updatedItem.parent !== null &&
      !this.itemsMap.has(updatedItem.parent) &&
      updatedItem.parent !== updatedItem.id
    ) {
      throw new Error(`Parent with id ${updatedItem.parent} does not exist`);
    }

    // Предотвращение циклических ссылок
    if (updatedItem.parent !== null && updatedItem.parent !== updatedItem.id) {
      const parentChain = this.getAllParents(updatedItem.parent);
      if (parentChain.some((parent) => parent.id === updatedItem.id)) {
        throw new Error("Circular reference detected");
      }
    }

    this.items[existingItemIndex] = updatedItem;
    this.rebuildMaps();
  }

  /**
   * Принимает массив элементов для переинициализации хранилища с новыми данными
   */
  setItems(items: TreeItem[]): void {
    this.items = [...items];
    this.rebuildMaps();
  }

  /**
   * Получение корневых элементов (элементы с parent === null)
   */
  getRootItems(): TreeItem[] {
    return this.items.filter((item) => item.parent === null);
  }

  /**
   * Проверка наличия детей у элемента
   */
  hasChildren(id: string | number): boolean {
    return this.childrenMap.has(id) && this.childrenMap.get(id)!.length > 0;
  }

  /**
   * Получение категории элемента на основе наличия детей
   */
  getItemCategory(id: string | number): "Группа" | "Элемент" {
    return this.hasChildren(id) ? "Группа" : "Элемент";
  }
}
