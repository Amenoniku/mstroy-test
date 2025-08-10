/* eslint-disable */
// Отключение eslint для этого файла

// Объявление типов для .vue файлов
declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

// Объявления типов компонента AG Grid Vue
declare module "ag-grid-vue3" {
  import { DefineComponent } from "vue";
  export const AgGridVue: DefineComponent<any, any, any>;
}

// Объявления типов AG Grid
declare module "ag-grid-community" {
  export * from "ag-grid-community/dist/lib/main";
}

declare module "ag-grid-enterprise" {
  export * from "ag-grid-enterprise/dist/lib/main";
}
