import { createApp } from 'vue';
import App from './App.vue';

// Import AG Grid CSS
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

// Create and mount the app
const app = createApp(App);

// Global error handler
app.config.errorHandler = (err, vm, info) => {
  console.error('Vue error:', err, info);
};

app.mount('#app');
