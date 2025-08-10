// Файл настройки Jest для тестирования Vue 3 + TypeScript

// импортировать { config } из '@vue/test-utils';
// (раскомментируйте при необходимости)

// Мокаем ResizeObserver, который используется AgGrid, но недоступен в jsdom
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Мокаем IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Мокаем window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Мокаем File и FileReader для тестов загрузки файлов
global.File = class MockFile {
  constructor(bits, filename, options = {}) {
    this.bits = bits;
    this.name = filename;
    this.size = bits.reduce((acc, bit) => acc + bit.length, 0);
    this.type = options.type || "";
    this.lastModified = options.lastModified || Date.now();
  }
};

global.FileReader = class MockFileReader {
  constructor() {
    this.result = null;
    this.error = null;
    this.readyState = 0;
    this.onload = null;
    this.onerror = null;
    this.onabort = null;
  }

  readAsText(file) {
    setTimeout(() => {
      this.readyState = 2;
      try {
        this.result = Array.isArray(file.bits) ? file.bits.join("") : file.bits;
        if (this.onload) {
          this.onload({ target: this });
        }
      } catch (error) {
        this.error = error;
        if (this.onerror) {
          this.onerror({ target: this });
        }
      }
    }, 0);
  }

  abort() {
    this.readyState = 2;
    if (this.onabort) {
      this.onabort({ target: this });
    }
  }
};

// Мокаем методы консоли для уменьшения шума в выводе тестов
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = jest.fn((message) => {
    // Подавляем только предупреждения/ошибки, связанные с AG Grid
    if (
      typeof message === "string" &&
      (message.includes("AG Grid") ||
        message.includes("ag-grid") ||
        message.includes("LicenseManager"))
    ) {
      return;
    }
    originalError(message);
  });

  console.warn = jest.fn((message) => {
    // Подавляем только предупреждения, связанные с AG Grid
    if (
      typeof message === "string" &&
      (message.includes("AG Grid") ||
        message.includes("ag-grid") ||
        message.includes("LicenseManager"))
    ) {
      return;
    }
    originalWarn(message);
  });
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Глобальные утилиты для тестов
global.testUtils = {
  // Хелпер для создания моковых элементов дерева
  createMockTreeItems: () => [
    { id: 1, parent: null, label: "Айтем 1" },
    { id: "2", parent: 1, label: "Айтем 2" },
    { id: 3, parent: 1, label: "Айтем 3" },
    { id: 4, parent: "2", label: "Айтем 4" },
    { id: 5, parent: "2", label: "Айтем 5" },
    { id: 6, parent: "2", label: "Айтем 6" },
    { id: 7, parent: 4, label: "Айтем 7" },
    { id: 8, parent: 4, label: "Айтем 8" },
  ],

  // Хелпер для создания мокового файла
  createMockFile: (
    content,
    filename = "test.json",
    type = "application/json"
  ) => {
    return new File([JSON.stringify(content)], filename, { type });
  },
};
