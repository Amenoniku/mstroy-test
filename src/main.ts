import { createApp } from "vue";
import App from "./App.vue";

// Импорт CSS для AG Grid
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

// Создание и монтирование приложения
const app = createApp(App);

// Глобальный обработчик ошибок
app.config.errorHandler = (err, vm, info) => {
  console.error("Vue error:", err, info);
};

app.mount("#app");
