import type { Article, Folder } from '@/types';

const STORAGE_KEY = 'desktop-favorite-articles';
const FOLDERS_KEY = 'desktop-favorite-folders';

export const defaultFolders: Folder[] = [
  { id: 'tech', name: '科技', icon: '💻', count: 0 },
  { id: 'business', name: '商业', icon: '📈', count: 0 },
  { id: 'life', name: '生活', icon: '🌿', count: 0 },
  { id: 'reading', name: '阅读', icon: '📚', count: 0 },
];

export function loadArticles(): Article[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveArticles(articles: Article[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
}

export function loadFolders(): Folder[] {
  try {
    const data = localStorage.getItem(FOLDERS_KEY);
    return data ? JSON.parse(data) : defaultFolders;
  } catch {
    return defaultFolders;
  }
}

export function saveFolders(folders: Folder[]): void {
  localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

const EXTRACT_API = 'http://localhost:3001/api/extract';

// 真实从公众号 URL 提取文章内容（通过本地代理服务器）
export async function extractArticle(url: string): Promise<Partial<Article>> {
  if (!url.trim()) {
    throw new Error('请输入文章链接');
  }
  if (!url.startsWith('http')) {
    throw new Error('请输入有效的 HTTP/HTTPS 链接');
  }

  const apiUrl = `${EXTRACT_API}?url=${encodeURIComponent(url)}`;

  let res: Response;
  try {
    res = await fetch(apiUrl, { signal: AbortSignal.timeout(20000) });
  } catch (e) {
    if (e instanceof Error && e.name === 'TimeoutError') {
      throw new Error('请求超时，请检查网络后重试');
    }
    throw new Error('无法连接提取服务，请确保后端服务正在运行（端口 3001）');
  }

  const data = await res.json() as { success?: boolean; article?: Partial<Article>; error?: string };

  if (!res.ok || !data.success) {
    throw new Error(data.error || `提取失败（${res.status}）`);
  }

  return data.article!;
}
