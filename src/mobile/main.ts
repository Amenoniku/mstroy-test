import { createApp } from "vue";
import MobileApp from "./MobileApp.vue";

// Импорт CSS для AG Grid (не используется, но оставляем для совместимости)
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

// Объявление типов Cordova для TypeScript
declare global {
  interface Window {
    cordova?: any;
    device?: {
      platform: string;
      version: string;
      model: string;
      uuid: string;
    };
    Connection?: any;
    FileTransfer?: any;
    requestFileSystem?: any;
  }

  interface Navigator {
    connection?: {
      type: string;
      effectiveType?: string;
    };
  }
}

// Создание экземпляра Vue приложения
const app = createApp(MobileApp);

// Глобальный обработчик ошибок с логированием Cordova
app.config.errorHandler = (err, vm, info) => {
  console.error("Vue error:", err, info);

  // В среде Cordova может потребоваться логирование на устройство
  if (window.cordova && window.console) {
    console.error(`[MStroy] Vue Error: ${err}`, info);
  }
};

// Обработчик готовности устройства Cordova
function onDeviceReady() {
  console.log("Cordova device ready - mounting Vue app");

  // Монтируем приложение после готовности устройства
  app.mount("#app");

  // Дополнительная инициализация Cordova
  if (window.device) {
    console.log("Device info:", {
      platform: window.device.platform,
      version: window.device.version,
      model: window.device.model,
      uuid: window.device.uuid,
    });
  }

  // Настройка обработчика кнопки "назад" для Android
  if (window.device && window.device.platform === "Android") {
    document.addEventListener("backbutton", onBackKeyDown, false);
  }

  // Настройка обработчиков паузы/возобновления
  document.addEventListener("pause", onPause, false);
  document.addEventListener("resume", onResume, false);
}

// Обработчик кнопки "назад"
function onBackKeyDown() {
  // Обработка нажатия кнопки "назад"
  console.log("Back button pressed");

  // Здесь можно реализовать пользовательскую логику навигации назад
  // Пока что просто предотвращаем поведение по умолчанию
  return false;
}

// Обработчик паузы приложения
function onPause() {
  console.log("App paused");
  // Сохраняем любые ожидающие данные
}

// Обработчик возобновления приложения
function onResume() {
  console.log("App resumed");
  // Обновляем данные при необходимости
}

// Проверка запуска в Cordova
if (window.cordova) {
  console.log("Running in Cordova environment");
  // Ожидаем готовности устройства
  document.addEventListener("deviceready", onDeviceReady, false);
} else {
  console.log("Running in browser environment");
  // Монтируем немедленно в браузере
  app.mount("#app");
}

// Отладка разработки
if (process.env.NODE_ENV === "development") {
  (window as any).vueApp = app;
  console.log("MStroy TreeView mobile app initialized");
}
