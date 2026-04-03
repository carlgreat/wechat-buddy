export interface Article {
  id: string;
  url: string;
  title: string;
  author: string;
  /** HTML 格式正文（包含 <img> 标签，src 已指向本地图片路径） */
  content: string;
  summary: string;
  coverImage?: string;
  publishTime?: string;
  tags: string[];
  folder: string;
  isFavorite: boolean;
  createdAt: string;
  readAt?: string;
  /** 图片本地保存文件夹（相对于 server/images/） */
  imageFolder?: string;
  imageCount?: number;
  imageDownloaded?: number;
}

export interface Folder {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export type ViewMode = 'grid' | 'card' | 'table' | 'list';
export type FilterType = 'all' | 'favorites' | 'folder';
