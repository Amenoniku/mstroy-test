import { mount, VueWrapper } from "@vue/test-utils";
import { TreeStore } from "@/classes/TreeStore";
import Header from "@/components/Header.vue";
import { FileDataset, ViewMode } from "@/types";

// Мокаем AG Grid, чтобы избежать проблем в тестах
jest.mock("ag-grid-vue3", () => ({
  AgGridVue: {
    name: "AgGridVue",
    template: '<div class="mocked-ag-grid"></div>',
    props: ["columnDefs", "rowData", "defaultColDef"],
  },
}));

describe("Header Component", () => {
  let wrapper: VueWrapper<any>;
  const mockDatasets: FileDataset[] = [
    {
      name: "test1.json",
      data: global.testUtils.createMockTreeItems(),
      dateAdded: new Date(),
      saved: false,
    },
    {
      name: "test2.json",
      data: [{ id: 1, parent: null, label: "Test" }],
      dateAdded: new Date(),
      saved: true,
    },
  ];

  const defaultProps = {
    datasets: mockDatasets,
    currentDataset: mockDatasets[0],
    viewMode: "view" as ViewMode,
  };

  // Выполняется перед каждым тестом
  beforeEach(() => {
    wrapper = mount(Header, {
      props: defaultProps,
    });
  });

  // Выполняется после каждого теста
  afterEach(() => {
    wrapper.unmount();
  });

  // Проверка рендеринга
  describe("Rendering", () => {
    it("should render the header with title", () => {
      expect(wrapper.find(".app-title").text()).toBe("MStroy TreeView");
    });

    it("should render add dataset button", () => {
      const addButton = wrapper.find('[data-testid="add-dataset-btn"]');
      expect(addButton.exists()).toBe(true);
      expect(addButton.text()).toBe("Добавить датасет");
    });

    it("should render dataset selector when datasets exist", () => {
      const selector = wrapper.find(".dataset-select");
      expect(selector.exists()).toBe(true);
    });

    it("should render mode toggle button", () => {
      const toggleButton = wrapper.find('[data-testid="toggle-mode-btn"]');
      expect(toggleButton.exists()).toBe(true);
      expect(toggleButton.text()).toBe("Редактирование");
    });
  });

  // Проверка выбора датасета
  describe("Dataset Selection", () => {
    it("should display current dataset in selector", () => {
      const selector = wrapper.find(".dataset-select");
      expect(selector.element.value).toBe("0");
    });

    it("should show warning icon for unsaved datasets", () => {
      const options = wrapper.findAll("option");
      const firstOption = options[1]; // Пропускаем отключённую опцию
      expect(firstOption.text()).toContain("test1.json");
      expect(firstOption.text()).toContain("⚠️");
    });

    it("should not show warning icon for saved datasets", () => {
      const options = wrapper.findAll("option");
      const secondOption = options[2];
      expect(secondOption.text()).toContain("test2.json");
      expect(secondOption.text()).not.toContain("⚠️");
    });

    it("should emit switch-dataset when selection changes", async () => {
      const selector = wrapper.find(".dataset-select");
      await selector.setValue("1");

      expect(wrapper.emitted("switch-dataset")).toBeTruthy();
      expect(wrapper.emitted("switch-dataset")[0]).toEqual([1]);
    });
  });

  // Проверка загрузки файла
  describe("File Upload", () => {
    it("should trigger file input when add dataset button is clicked", async () => {
      const fileInput = wrapper.find('input[type="file"]');
      const addButton = wrapper.find('[data-testid="add-dataset-btn"]');

      // Мокаем метод click
      const clickSpy = jest.spyOn(fileInput.element, "click");
      clickSpy.mockImplementation(() => {
        // Мок реализация
      });

      await addButton.trigger("click");
      expect(clickSpy).toHaveBeenCalled();

      clickSpy.mockRestore();
    });

    it("should emit add-dataset when file is selected", async () => {
      const fileInput = wrapper.find('input[type="file"]');
      const mockFile = global.testUtils.createMockFile(
        global.testUtils.createMockTreeItems(),
        "test.json"
      );

      Object.defineProperty(fileInput.element, "files", {
        value: [mockFile],
        writable: false,
      });

      await fileInput.trigger("change");

      expect(wrapper.emitted("add-dataset")).toBeTruthy();
      expect(wrapper.emitted("add-dataset")[0]).toEqual([mockFile]);
    });
  });

  // Проверка переключения режима
  describe("Mode Toggle", () => {
    it("should show correct button text for view mode", () => {
      const toggleButton = wrapper.find('[data-testid="toggle-mode-btn"]');
      expect(toggleButton.text()).toBe("Редактирование");
    });

    it("should show correct button text for edit mode", async () => {
      await wrapper.setProps({ viewMode: "edit" });
      const toggleButton = wrapper.find('[data-testid="toggle-mode-btn"]');
      expect(toggleButton.text()).toBe("Просмотр");
    });

    it("should emit toggle-mode when clicked", async () => {
      const toggleButton = wrapper.find('[data-testid="toggle-mode-btn"]');
      await toggleButton.trigger("click");

      expect(wrapper.emitted("toggle-mode")).toBeTruthy();
    });

    it("should be disabled when no dataset is selected", async () => {
      await wrapper.setProps({ currentDataset: null });
      const toggleButton = wrapper.find('[data-testid="toggle-mode-btn"]');
      expect(toggleButton.attributes("disabled")).toBeDefined();
    });
  });

  // Проверка удаления датасета
  describe("Dataset Removal", () => {
    it("should show remove button in edit mode", async () => {
      await wrapper.setProps({ viewMode: "edit" });
      const removeButton = wrapper.find(".btn-danger");
      expect(removeButton.exists()).toBe(true);
    });

    it("should not show remove button in view mode", () => {
      const removeButton = wrapper.find(".btn-danger");
      expect(removeButton.exists()).toBe(false);
    });

    it("should emit remove-dataset when remove button is clicked and confirmed", async () => {
      await wrapper.setProps({ viewMode: "edit" });

      // Мокаем window.confirm
      const confirmSpy = jest.spyOn(window, "confirm");
      confirmSpy.mockReturnValue(true);

      const removeButton = wrapper.find(".btn-danger");
      await removeButton.trigger("click");

      expect(wrapper.emitted("remove-dataset")).toBeTruthy();
      expect(wrapper.emitted("remove-dataset")[0]).toEqual([0]);

      confirmSpy.mockRestore();
    });

    it("should not emit remove-dataset when removal is cancelled", async () => {
      await wrapper.setProps({ viewMode: "edit" });

      // Мокаем window.confirm
      const confirmSpy = jest.spyOn(window, "confirm");
      confirmSpy.mockReturnValue(false);

      const removeButton = wrapper.find(".btn-danger");
      await removeButton.trigger("click");

      expect(wrapper.emitted("remove-dataset")).toBeFalsy();

      confirmSpy.mockRestore();
    });
  });

  // Проверка адаптивности
  describe("Responsive Design", () => {
    it("should apply mobile styles correctly", () => {
      // Проверяем, что мобильные CSS классы существуют
      expect(wrapper.find(".header-content").exists()).toBe(true);
      expect(wrapper.find(".header-left").exists()).toBe(true);
      expect(wrapper.find(".header-center").exists()).toBe(true);
      expect(wrapper.find(".header-right").exists()).toBe(true);
    });
  });

  // Проверка граничных случаев
  describe("Edge Cases", () => {
    it("should handle empty datasets array", async () => {
      await wrapper.setProps({ datasets: [], currentDataset: null });

      const selector = wrapper.find(".dataset-selector");
      expect(selector.exists()).toBe(false);
    });

    it("should disable add dataset button in edit mode", async () => {
      await wrapper.setProps({ viewMode: "edit" });

      const addButton = wrapper.find('[data-testid="add-dataset-btn"]');
      expect(addButton.attributes("disabled")).toBeDefined();
    });

    it("should clear file input after selection", async () => {
      const fileInput = wrapper.find('input[type="file"]');
      const mockFile = global.testUtils.createMockFile(
        global.testUtils.createMockTreeItems(),
        "test.json"
      );

      Object.defineProperty(fileInput.element, "files", {
        value: [mockFile],
        writable: false,
      });

      await fileInput.trigger("change");

      // После события change значение input должно быть очищено
      // Это реализовано в методе handleFileChange компонента
      expect(fileInput.element.value).toBe("");
    });
  });
});

describe("TreeStore Integration", () => {
  let treeStore: TreeStore;

  // Выполняется перед каждым тестом
  beforeEach(() => {
    treeStore = new TreeStore(global.testUtils.createMockTreeItems());
  });

  // Проверка производительности
  describe("Performance Tests", () => {
    it("should handle TreeStore operations efficiently", () => {
      const start = performance.now();

      // Тестируем несколько операций
      treeStore.getItem(1);
      treeStore.getChildren("2");
      treeStore.getAllChildren(1);
      treeStore.getAllParents(7);
      treeStore.hasChildren(4);

      const end = performance.now();
      const duration = end - start;

      // Должно завершиться менее чем за 10мс
      expect(duration).toBeLessThan(10);
    });

    // Проверка целостности данных при модификациях
    it("should maintain data integrity during modifications", () => {
      const initialCount = treeStore.getAll().length;

      // Добавление элемента
      treeStore.addItem({ id: "new", parent: 1, label: "New Item" });
      expect(treeStore.getAll().length).toBe(initialCount + 1);

      // Обновление элемента
      treeStore.updateItem({ id: "new", parent: 1, label: "Updated Item" });
      expect(treeStore.getItem("new")?.label).toBe("Updated Item");

      // Удаление элемента
      treeStore.removeItem("new");
      expect(treeStore.getAll().length).toBe(initialCount);
      expect(treeStore.getItem("new")).toBeNull();
    });
  });

  // Проверка обработки ошибок
  describe("Error Handling", () => {
    it("should handle invalid data gracefully", () => {
      expect(() => {
        treeStore.addItem({ id: 1, parent: null, label: "Duplicate" });
      }).toThrow("already exists");

      expect(() => {
        treeStore.updateItem({ id: 999, parent: null, label: "Non-existent" });
      }).toThrow("does not exist");

      expect(() => {
        treeStore.addItem({ id: "orphan", parent: 999, label: "Orphan" });
      }).toThrow("does not exist");
    });

    it("should prevent circular references", () => {
      expect(() => {
        treeStore.updateItem({ id: 1, parent: 7, label: "Item 1" });
      }).toThrow("Circular reference");
    });
  });
});
