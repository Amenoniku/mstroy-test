import { TreeStore } from "@/classes/TreeStore";
import { TreeItem } from "@/types";

describe("TreeStore", () => {
  let treeStore: TreeStore;
  let testItems: TreeItem[];

  beforeEach(() => {
    testItems = [
      { id: 1, parent: null, label: "Айтем 1" },
      { id: "2", parent: 1, label: "Айтем 2" },
      { id: 3, parent: 1, label: "Айтем 3" },
      { id: 4, parent: "2", label: "Айтем 4" },
      { id: 5, parent: "2", label: "Айтем 5" },
      { id: 6, parent: "2", label: "Айтем 6" },
      { id: 7, parent: 4, label: "Айтем 7" },
      { id: 8, parent: 4, label: "Айтем 8" },
    ];
    treeStore = new TreeStore(testItems);
  });

  describe("constructor", () => {
    it("должен инициализироваться с пустым массивом по умолчанию", () => {
      const emptyStore = new TreeStore();
      expect(emptyStore.getAll()).toEqual([]);
    });

    it("должен инициализироваться с предоставленными элементами", () => {
      expect(treeStore.getAll()).toHaveLength(8);
    });
  });

  describe("getAll", () => {
    it("должен возвращать все элементы", () => {
      const result = treeStore.getAll();
      expect(result).toHaveLength(8);
      expect(result).toEqual(testItems);
    });

    it("должен возвращать копию массива элементов", () => {
      const result = treeStore.getAll();
      result.push({ id: 999, parent: null, label: "Test" });
      expect(treeStore.getAll()).toHaveLength(8);
    });
  });

  describe("getItem", () => {
    it("должен возвращать элемент по id", () => {
      const item = treeStore.getItem(1);
      expect(item).toEqual({ id: 1, parent: null, label: "Айтем 1" });
    });

    it("должен возвращать элемент по строковому id", () => {
      const item = treeStore.getItem("2");
      expect(item).toEqual({ id: "2", parent: 1, label: "Айтем 2" });
    });

    it("должен возвращать null для несуществующего id", () => {
      const item = treeStore.getItem(999);
      expect(item).toBeNull();
    });
  });

  describe("getChildren", () => {
    it("должен возвращать прямых детей элемента", () => {
      const children = treeStore.getChildren(1);
      expect(children).toHaveLength(2);
      expect(children.map((c) => c.id)).toEqual(
        expect.arrayContaining(["2", 3])
      );
    });

    it("должен возвращать детей для строкового id родителя", () => {
      const children = treeStore.getChildren("2");
      expect(children).toHaveLength(3);
      expect(children.map((c) => c.id)).toEqual(
        expect.arrayContaining([4, 5, 6])
      );
    });

    it("должен возвращать пустой массив для элемента без детей", () => {
      const children = treeStore.getChildren(3);
      expect(children).toEqual([]);
    });

    it("должен возвращать пустой массив для несуществующего элемента", () => {
      const children = treeStore.getChildren(999);
      expect(children).toEqual([]);
    });
  });

  describe("getAllChildren", () => {
    it("должен возвращать всех вложенных детей рекурсивно", () => {
      const allChildren = treeStore.getAllChildren(1);
      expect(allChildren).toHaveLength(6);
      expect(allChildren.map((c) => c.id)).toEqual(
        expect.arrayContaining(["2", 3, 4, 5, 6, 7, 8])
      );
    });

    it("должен возвращать всех детей для промежуточного узла", () => {
      const allChildren = treeStore.getAllChildren("2");
      expect(allChildren).toHaveLength(5);
      expect(allChildren.map((c) => c.id)).toEqual(
        expect.arrayContaining([4, 5, 6, 7, 8])
      );
    });

    it("должен возвращать только прямых детей для родителя-листа", () => {
      const allChildren = treeStore.getAllChildren(4);
      expect(allChildren).toHaveLength(2);
      expect(allChildren.map((c) => c.id)).toEqual(
        expect.arrayContaining([7, 8])
      );
    });

    it("должен возвращать пустой массив для элемента-листа", () => {
      const allChildren = treeStore.getAllChildren(7);
      expect(allChildren).toEqual([]);
    });
  });

  describe("getAllParents", () => {
    it("должен возвращать цепочку родителей от элемента до корня", () => {
      const parents = treeStore.getAllParents(7);
      expect(parents).toHaveLength(4);
      expect(parents.map((p) => p.id)).toEqual([7, 4, "2", 1]);
    });

    it("должен возвращать цепочку родителей для промежуточного элемента", () => {
      const parents = treeStore.getAllParents(4);
      expect(parents).toHaveLength(3);
      expect(parents.map((p) => p.id)).toEqual([4, "2", 1]);
    });

    it("должен возвращать только корневой элемент для корня", () => {
      const parents = treeStore.getAllParents(1);
      expect(parents).toHaveLength(1);
      expect(parents[0].id).toBe(1);
    });

    it("должен возвращать пустой массив для несуществующего элемента", () => {
      const parents = treeStore.getAllParents(999);
      expect(parents).toEqual([]);
    });
  });

  describe("addItem", () => {
    it("должен добавлять новый корневой элемент", () => {
      const newItem: TreeItem = {
        id: 9,
        parent: null,
        label: "Новый корневой",
      };
      treeStore.addItem(newItem);

      expect(treeStore.getAll()).toHaveLength(9);
      expect(treeStore.getItem(9)).toEqual(newItem);
    });

    it("должен добавлять дочерний элемент к существующему родителю", () => {
      const newItem: TreeItem = { id: 9, parent: 1, label: "Новый дочерний" };
      treeStore.addItem(newItem);

      expect(treeStore.getChildren(1)).toHaveLength(3);
      expect(treeStore.getItem(9)).toEqual(newItem);
    });

    it("должен выбрасывать ошибку для дублирующегося id", () => {
      const duplicateItem: TreeItem = {
        id: 1,
        parent: null,
        label: "Дубликат",
      };
      expect(() => treeStore.addItem(duplicateItem)).toThrow("already exists");
    });

    it("должен выбрасывать ошибку для несуществующего родителя", () => {
      const orphanItem: TreeItem = { id: 9, parent: 999, label: "Сирота" };
      expect(() => treeStore.addItem(orphanItem)).toThrow("does not exist");
    });
  });

  describe("removeItem", () => {
    it("должен удалять элемент и всех его детей", () => {
      treeStore.removeItem("2");

      expect(treeStore.getAll()).toHaveLength(3);
      expect(treeStore.getItem("2")).toBeNull();
      expect(treeStore.getItem(4)).toBeNull();
      expect(treeStore.getItem(7)).toBeNull();
    });

    it("должен удалять элемент-лист не затрагивая других", () => {
      treeStore.removeItem(3);

      expect(treeStore.getAll()).toHaveLength(7);
      expect(treeStore.getItem(3)).toBeNull();
      expect(treeStore.getItem(1)).toBeTruthy();
    });

    it("должен корректно обрабатывать удаление несуществующего элемента", () => {
      const originalLength = treeStore.getAll().length;
      treeStore.removeItem(999);

      expect(treeStore.getAll()).toHaveLength(originalLength);
    });

    it("должен удалять корневой элемент и все его поддерево", () => {
      treeStore.removeItem(1);

      expect(treeStore.getAll()).toHaveLength(0);
    });
  });

  describe("updateItem", () => {
    it("должен обновлять существующий элемент", () => {
      const updatedItem: TreeItem = {
        id: 1,
        parent: null,
        label: "Обновленный айтем 1",
      };
      treeStore.updateItem(updatedItem);

      expect(treeStore.getItem(1)?.label).toBe("Обновленный айтем 1");
    });

    it("должен обновлять родителя элемента", () => {
      const updatedItem: TreeItem = { id: 3, parent: "2", label: "Айтем 3" };
      treeStore.updateItem(updatedItem);

      expect(treeStore.getChildren(1)).toHaveLength(1);
      expect(treeStore.getChildren("2")).toHaveLength(4);
    });

    it("должен выбрасывать ошибку для несуществующего элемента", () => {
      const nonExistentItem: TreeItem = {
        id: 999,
        parent: null,
        label: "Не существует",
      };
      expect(() => treeStore.updateItem(nonExistentItem)).toThrow(
        "does not exist"
      );
    });

    it("должен выбрасывать ошибку для несуществующего родителя", () => {
      const invalidItem: TreeItem = { id: 1, parent: 999, label: "Айтем 1" };
      expect(() => treeStore.updateItem(invalidItem)).toThrow("does not exist");
    });

    it("должен предотвращать циклические ссылки", () => {
      const circularItem: TreeItem = { id: 1, parent: 7, label: "Айтем 1" };
      expect(() => treeStore.updateItem(circularItem)).toThrow(
        "Circular reference"
      );
    });
  });

  describe("setItems", () => {
    it("должен заменять все элементы новыми", () => {
      const newItems: TreeItem[] = [
        { id: "a", parent: null, label: "Item A" },
        { id: "b", parent: "a", label: "Item B" },
      ];

      treeStore.setItems(newItems);

      expect(treeStore.getAll()).toEqual(newItems);
      expect(treeStore.getAll()).toHaveLength(2);
    });

    it("должен обрабатывать пустой массив", () => {
      treeStore.setItems([]);

      expect(treeStore.getAll()).toEqual([]);
    });
  });

  describe("getRootItems", () => {
    it("должен возвращать только корневые элементы", () => {
      const rootItems = treeStore.getRootItems();
      expect(rootItems).toHaveLength(1);
      expect(rootItems[0].id).toBe(1);
    });

    it("должен возвращать пустой массив когда нет корневых элементов", () => {
      treeStore.setItems([{ id: 1, parent: 2, label: "Child without parent" }]);
      const rootItems = treeStore.getRootItems();
      expect(rootItems).toHaveLength(0);
    });
  });

  describe("hasChildren", () => {
    it("должен возвращать true для элементов с детьми", () => {
      expect(treeStore.hasChildren(1)).toBe(true);
      expect(treeStore.hasChildren("2")).toBe(true);
      expect(treeStore.hasChildren(4)).toBe(true);
    });

    it("должен возвращать false для элементов-листьев", () => {
      expect(treeStore.hasChildren(3)).toBe(false);
      expect(treeStore.hasChildren(7)).toBe(false);
      expect(treeStore.hasChildren(8)).toBe(false);
    });

    it("должен возвращать false для несуществующих элементов", () => {
      expect(treeStore.hasChildren(999)).toBe(false);
    });
  });

  describe("getItemCategory", () => {
    it('должен возвращать "Группа" для элементов с детьми', () => {
      expect(treeStore.getItemCategory(1)).toBe("Группа");
      expect(treeStore.getItemCategory("2")).toBe("Группа");
      expect(treeStore.getItemCategory(4)).toBe("Группа");
    });

    it('должен возвращать "Элемент" для элементов-листьев', () => {
      expect(treeStore.getItemCategory(3)).toBe("Элемент");
      expect(treeStore.getItemCategory(7)).toBe("Элемент");
      expect(treeStore.getItemCategory(8)).toBe("Элемент");
    });
  });

  describe("performance", () => {
    it("должен эффективно обрабатывать большие наборы данных", () => {
      // Создаем большой набор данных
      const largeDataset: TreeItem[] = [];
      for (let i = 0; i < 1000; i++) {
        largeDataset.push({
          id: i,
          parent: i === 0 ? null : Math.floor(i / 10),
          label: `Item ${i}`,
        });
      }

      const start = performance.now();
      const largeTeeStore = new TreeStore(largeDataset);
      const initTime = performance.now() - start;

      // Тестируем различные операции
      const getItemStart = performance.now();
      largeTeeStore.getItem(500);
      const getItemTime = performance.now() - getItemStart;

      const getChildrenStart = performance.now();
      largeTeeStore.getChildren(50);
      const getChildrenTime = performance.now() - getChildrenStart;

      const getAllChildrenStart = performance.now();
      largeTeeStore.getAllChildren(10);
      const getAllChildrenTime = performance.now() - getAllChildrenStart;

      // Все операции должны завершаться за разумное время (< 10мс для данного размера набора данных)
      expect(initTime).toBeLessThan(50);
      expect(getItemTime).toBeLessThan(5);
      expect(getChildrenTime).toBeLessThan(5);
      expect(getAllChildrenTime).toBeLessThan(10);
    });
  });
});
