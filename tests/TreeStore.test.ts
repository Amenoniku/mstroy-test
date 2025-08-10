import { TreeStore } from '@/classes/TreeStore';
import { TreeItem } from '@/types';

describe('TreeStore', () => {
  let treeStore: TreeStore;
  let testItems: TreeItem[];

  beforeEach(() => {
    testItems = [
      { id: 1, parent: null, label: 'Айтем 1' },
      { id: '2', parent: 1, label: 'Айтем 2' },
      { id: 3, parent: 1, label: 'Айтем 3' },
      { id: 4, parent: '2', label: 'Айтем 4' },
      { id: 5, parent: '2', label: 'Айтем 5' },
      { id: 6, parent: '2', label: 'Айтем 6' },
      { id: 7, parent: 4, label: 'Айтем 7' },
      { id: 8, parent: 4, label: 'Айтем 8' }
    ];
    treeStore = new TreeStore(testItems);
  });

  describe('constructor', () => {
    it('should initialize with empty array by default', () => {
      const emptyStore = new TreeStore();
      expect(emptyStore.getAll()).toEqual([]);
    });

    it('should initialize with provided items', () => {
      expect(treeStore.getAll()).toHaveLength(8);
    });
  });

  describe('getAll', () => {
    it('should return all items', () => {
      const result = treeStore.getAll();
      expect(result).toHaveLength(8);
      expect(result).toEqual(testItems);
    });

    it('should return a copy of items array', () => {
      const result = treeStore.getAll();
      result.push({ id: 999, parent: null, label: 'Test' });
      expect(treeStore.getAll()).toHaveLength(8);
    });
  });

  describe('getItem', () => {
    it('should return item by id', () => {
      const item = treeStore.getItem(1);
      expect(item).toEqual({ id: 1, parent: null, label: 'Айтем 1' });
    });

    it('should return item by string id', () => {
      const item = treeStore.getItem('2');
      expect(item).toEqual({ id: '2', parent: 1, label: 'Айтем 2' });
    });

    it('should return null for non-existent id', () => {
      const item = treeStore.getItem(999);
      expect(item).toBeNull();
    });
  });

  describe('getChildren', () => {
    it('should return direct children of an item', () => {
      const children = treeStore.getChildren(1);
      expect(children).toHaveLength(2);
      expect(children.map(c => c.id)).toEqual(expect.arrayContaining(['2', 3]));
    });

    it('should return children for string parent id', () => {
      const children = treeStore.getChildren('2');
      expect(children).toHaveLength(3);
      expect(children.map(c => c.id)).toEqual(expect.arrayContaining([4, 5, 6]));
    });

    it('should return empty array for item with no children', () => {
      const children = treeStore.getChildren(3);
      expect(children).toEqual([]);
    });

    it('should return empty array for non-existent item', () => {
      const children = treeStore.getChildren(999);
      expect(children).toEqual([]);
    });
  });

  describe('getAllChildren', () => {
    it('should return all nested children recursively', () => {
      const allChildren = treeStore.getAllChildren(1);
      expect(allChildren).toHaveLength(6);
      expect(allChildren.map(c => c.id)).toEqual(
        expect.arrayContaining(['2', 3, 4, 5, 6, 7, 8])
      );
    });

    it('should return all children for intermediate node', () => {
      const allChildren = treeStore.getAllChildren('2');
      expect(allChildren).toHaveLength(5);
      expect(allChildren.map(c => c.id)).toEqual(
        expect.arrayContaining([4, 5, 6, 7, 8])
      );
    });

    it('should return direct children only for leaf parent', () => {
      const allChildren = treeStore.getAllChildren(4);
      expect(allChildren).toHaveLength(2);
      expect(allChildren.map(c => c.id)).toEqual(expect.arrayContaining([7, 8]));
    });

    it('should return empty array for leaf item', () => {
      const allChildren = treeStore.getAllChildren(7);
      expect(allChildren).toEqual([]);
    });
  });

  describe('getAllParents', () => {
    it('should return parent chain from item to root', () => {
      const parents = treeStore.getAllParents(7);
      expect(parents).toHaveLength(4);
      expect(parents.map(p => p.id)).toEqual([7, 4, '2', 1]);
    });

    it('should return parent chain for intermediate item', () => {
      const parents = treeStore.getAllParents(4);
      expect(parents).toHaveLength(3);
      expect(parents.map(p => p.id)).toEqual([4, '2', 1]);
    });

    it('should return only root item for root', () => {
      const parents = treeStore.getAllParents(1);
      expect(parents).toHaveLength(1);
      expect(parents[0].id).toBe(1);
    });

    it('should return empty array for non-existent item', () => {
      const parents = treeStore.getAllParents(999);
      expect(parents).toEqual([]);
    });
  });

  describe('addItem', () => {
    it('should add new root item', () => {
      const newItem: TreeItem = { id: 9, parent: null, label: 'Новый корневой' };
      treeStore.addItem(newItem);

      expect(treeStore.getAll()).toHaveLength(9);
      expect(treeStore.getItem(9)).toEqual(newItem);
    });

    it('should add child item to existing parent', () => {
      const newItem: TreeItem = { id: 9, parent: 1, label: 'Новый дочерний' };
      treeStore.addItem(newItem);

      expect(treeStore.getChildren(1)).toHaveLength(3);
      expect(treeStore.getItem(9)).toEqual(newItem);
    });

    it('should throw error for duplicate id', () => {
      const duplicateItem: TreeItem = { id: 1, parent: null, label: 'Дубликат' };
      expect(() => treeStore.addItem(duplicateItem)).toThrow('already exists');
    });

    it('should throw error for non-existent parent', () => {
      const orphanItem: TreeItem = { id: 9, parent: 999, label: 'Сирота' };
      expect(() => treeStore.addItem(orphanItem)).toThrow('does not exist');
    });
  });

  describe('removeItem', () => {
    it('should remove item and all its children', () => {
      treeStore.removeItem('2');

      expect(treeStore.getAll()).toHaveLength(3);
      expect(treeStore.getItem('2')).toBeNull();
      expect(treeStore.getItem(4)).toBeNull();
      expect(treeStore.getItem(7)).toBeNull();
    });

    it('should remove leaf item without affecting others', () => {
      treeStore.removeItem(3);

      expect(treeStore.getAll()).toHaveLength(7);
      expect(treeStore.getItem(3)).toBeNull();
      expect(treeStore.getItem(1)).toBeTruthy();
    });

    it('should handle removal of non-existent item gracefully', () => {
      const originalLength = treeStore.getAll().length;
      treeStore.removeItem(999);

      expect(treeStore.getAll()).toHaveLength(originalLength);
    });

    it('should remove root item and its entire subtree', () => {
      treeStore.removeItem(1);

      expect(treeStore.getAll()).toHaveLength(0);
    });
  });

  describe('updateItem', () => {
    it('should update existing item', () => {
      const updatedItem: TreeItem = { id: 1, parent: null, label: 'Обновленный айтем 1' };
      treeStore.updateItem(updatedItem);

      expect(treeStore.getItem(1)?.label).toBe('Обновленный айтем 1');
    });

    it('should update item parent', () => {
      const updatedItem: TreeItem = { id: 3, parent: '2', label: 'Айтем 3' };
      treeStore.updateItem(updatedItem);

      expect(treeStore.getChildren(1)).toHaveLength(1);
      expect(treeStore.getChildren('2')).toHaveLength(4);
    });

    it('should throw error for non-existent item', () => {
      const nonExistentItem: TreeItem = { id: 999, parent: null, label: 'Не существует' };
      expect(() => treeStore.updateItem(nonExistentItem)).toThrow('does not exist');
    });

    it('should throw error for non-existent parent', () => {
      const invalidItem: TreeItem = { id: 1, parent: 999, label: 'Айтем 1' };
      expect(() => treeStore.updateItem(invalidItem)).toThrow('does not exist');
    });

    it('should prevent circular reference', () => {
      const circularItem: TreeItem = { id: 1, parent: 7, label: 'Айтем 1' };
      expect(() => treeStore.updateItem(circularItem)).toThrow('Circular reference');
    });
  });

  describe('setItems', () => {
    it('should replace all items with new ones', () => {
      const newItems: TreeItem[] = [
        { id: 'a', parent: null, label: 'Item A' },
        { id: 'b', parent: 'a', label: 'Item B' }
      ];

      treeStore.setItems(newItems);

      expect(treeStore.getAll()).toEqual(newItems);
      expect(treeStore.getAll()).toHaveLength(2);
    });

    it('should handle empty array', () => {
      treeStore.setItems([]);

      expect(treeStore.getAll()).toEqual([]);
    });
  });

  describe('getRootItems', () => {
    it('should return only root items', () => {
      const rootItems = treeStore.getRootItems();
      expect(rootItems).toHaveLength(1);
      expect(rootItems[0].id).toBe(1);
    });

    it('should return empty array when no root items', () => {
      treeStore.setItems([{ id: 1, parent: 2, label: 'Child without parent' }]);
      const rootItems = treeStore.getRootItems();
      expect(rootItems).toHaveLength(0);
    });
  });

  describe('hasChildren', () => {
    it('should return true for items with children', () => {
      expect(treeStore.hasChildren(1)).toBe(true);
      expect(treeStore.hasChildren('2')).toBe(true);
      expect(treeStore.hasChildren(4)).toBe(true);
    });

    it('should return false for leaf items', () => {
      expect(treeStore.hasChildren(3)).toBe(false);
      expect(treeStore.hasChildren(7)).toBe(false);
      expect(treeStore.hasChildren(8)).toBe(false);
    });

    it('should return false for non-existent items', () => {
      expect(treeStore.hasChildren(999)).toBe(false);
    });
  });

  describe('getItemCategory', () => {
    it('should return "Группа" for items with children', () => {
      expect(treeStore.getItemCategory(1)).toBe('Группа');
      expect(treeStore.getItemCategory('2')).toBe('Группа');
      expect(treeStore.getItemCategory(4)).toBe('Группа');
    });

    it('should return "Элемент" for leaf items', () => {
      expect(treeStore.getItemCategory(3)).toBe('Элемент');
      expect(treeStore.getItemCategory(7)).toBe('Элемент');
      expect(treeStore.getItemCategory(8)).toBe('Элемент');
    });
  });

  describe('performance', () => {
    it('should handle large datasets efficiently', () => {
      // Create a large dataset
      const largeDataset: TreeItem[] = [];
      for (let i = 0; i < 1000; i++) {
        largeDataset.push({
          id: i,
          parent: i === 0 ? null : Math.floor(i / 10),
          label: `Item ${i}`
        });
      }

      const start = performance.now();
      const largeTeeStore = new TreeStore(largeDataset);
      const initTime = performance.now() - start;

      // Test various operations
      const getItemStart = performance.now();
      largeTeeStore.getItem(500);
      const getItemTime = performance.now() - getItemStart;

      const getChildrenStart = performance.now();
      largeTeeStore.getChildren(50);
      const getChildrenTime = performance.now() - getChildrenStart;

      const getAllChildrenStart = performance.now();
      largeTeeStore.getAllChildren(10);
      const getAllChildrenTime = performance.now() - getAllChildrenStart;

      // All operations should complete in reasonable time (< 10ms for this dataset size)
      expect(initTime).toBeLessThan(50);
      expect(getItemTime).toBeLessThan(5);
      expect(getChildrenTime).toBeLessThan(5);
      expect(getAllChildrenTime).toBeLessThan(10);
    });
  });
});
