import { TreeItem } from '@/types';

export class TreeStore {
  private items: TreeItem[] = [];
  private itemsMap: Map<string | number, TreeItem> = new Map();
  private childrenMap: Map<string | number, TreeItem[]> = new Map();
  private parentMap: Map<string | number, TreeItem> = new Map();

  constructor(items: TreeItem[] = []) {
    this.setItems(items);
  }

  /**
   * Rebuilds internal maps for fast lookup
   */
  private rebuildMaps(): void {
    this.itemsMap.clear();
    this.childrenMap.clear();
    this.parentMap.clear();

    // Build items map
    for (const item of this.items) {
      this.itemsMap.set(item.id, item);
    }

    // Build children and parent maps
    for (const item of this.items) {
      if (item.parent !== null) {
        // Add to children map
        if (!this.childrenMap.has(item.parent)) {
          this.childrenMap.set(item.parent, []);
        }
        this.childrenMap.get(item.parent)!.push(item);

        // Add to parent map
        const parent = this.itemsMap.get(item.parent);
        if (parent) {
          this.parentMap.set(item.id, parent);
        }
      }
    }
  }

  /**
   * Returns the original array of elements
   */
  getAll(): TreeItem[] {
    return [...this.items];
  }

  /**
   * Takes element id and returns the element object itself
   */
  getItem(id: string | number): TreeItem | null {
    return this.itemsMap.get(id) || null;
  }

  /**
   * Takes element id and returns array of elements that are children of the element with given id
   * If element has no children, returns empty array
   */
  getChildren(id: string | number): TreeItem[] {
    return this.childrenMap.get(id) || [];
  }

  /**
   * Takes element id and returns array of elements that are direct children + all their children recursively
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
   * Takes element id and returns array of parent elements chain from the element to root
   * Order is important: from given element to root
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
   * Takes new element object and adds it to the storage structure
   */
  addItem(item: TreeItem): void {
    // Check if item with this id already exists
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Item with id ${item.id} already exists`);
    }

    // Validate parent exists if specified
    if (item.parent !== null && !this.itemsMap.has(item.parent)) {
      throw new Error(`Parent with id ${item.parent} does not exist`);
    }

    this.items.push(item);
    this.rebuildMaps();
  }

  /**
   * Takes element id and removes corresponding element and all its children from storage
   */
  removeItem(id: string | number): void {
    const item = this.getItem(id);
    if (!item) {
      return;
    }

    // Get all children to remove them too
    const allChildren = this.getAllChildren(id);
    const idsToRemove = new Set([id, ...allChildren.map(child => child.id)]);

    // Remove items from main array
    this.items = this.items.filter(item => !idsToRemove.has(item.id));
    this.rebuildMaps();
  }

  /**
   * Takes updated item object and updates the item in storage
   */
  updateItem(updatedItem: TreeItem): void {
    const existingItemIndex = this.items.findIndex(item => item.id === updatedItem.id);
    if (existingItemIndex === -1) {
      throw new Error(`Item with id ${updatedItem.id} does not exist`);
    }

    // Validate parent exists if specified and is not the item itself
    if (updatedItem.parent !== null &&
        !this.itemsMap.has(updatedItem.parent) &&
        updatedItem.parent !== updatedItem.id) {
      throw new Error(`Parent with id ${updatedItem.parent} does not exist`);
    }

    // Prevent circular references
    if (updatedItem.parent !== null && updatedItem.parent !== updatedItem.id) {
      const parentChain = this.getAllParents(updatedItem.parent);
      if (parentChain.some(parent => parent.id === updatedItem.id)) {
        throw new Error('Circular reference detected');
      }
    }

    this.items[existingItemIndex] = updatedItem;
    this.rebuildMaps();
  }

  /**
   * Takes array of items for reinitializing storage with new data
   */
  setItems(items: TreeItem[]): void {
    this.items = [...items];
    this.rebuildMaps();
  }

  /**
   * Get root items (items with parent === null)
   */
  getRootItems(): TreeItem[] {
    return this.items.filter(item => item.parent === null);
  }

  /**
   * Check if item has children
   */
  hasChildren(id: string | number): boolean {
    return this.childrenMap.has(id) && this.childrenMap.get(id)!.length > 0;
  }

  /**
   * Get item category based on whether it has children
   */
  getItemCategory(id: string | number): 'Группа' | 'Элемент' {
    return this.hasChildren(id) ? 'Группа' : 'Элемент';
  }
}
