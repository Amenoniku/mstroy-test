export interface TreeItem {
  id: string | number;
  parent: string | number | null;
  label: string;
  [key: string]: any;
}

export interface FileDataset {
  name: string;
  data: TreeItem[];
  dateAdded: Date;
  saved: boolean;
}

export interface TreeNode extends TreeItem {
  children?: TreeNode[];
  level?: number;
}

export type ViewMode = 'view' | 'edit';

export type ItemCategory = 'Группа' | 'Элемент';
