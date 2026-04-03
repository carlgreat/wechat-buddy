import { useState, useEffect, useCallback } from 'react';
import type { Article, Folder, FilterType, ViewMode } from '@/types';
import { loadArticles, saveArticles, loadFolders, saveFolders, generateId, extractArticle } from '@/lib/storage';

export type SortMode = 'newest' | 'oldest' | 'title' | 'author';

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedFolder, setSelectedFolder] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [isAdding, setIsAdding] = useState(false);
  const [addUrl, setAddUrl] = useState('');
  const [addError, setAddError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [previewArticle, setPreviewArticle] = useState<Partial<Article> | null>(null);

  useEffect(() => {
    const loadedArticles = loadArticles();
    const loadedFolders = loadFolders();
    setArticles(loadedArticles);
    setFolders(loadedFolders);
    if (loadedArticles.length > 0) {
      setSelectedArticle(loadedArticles[0]);
    }
  }, []);

  const filteredArticles = (() => {
    let list = articles.filter(article => {
      const matchesSearch = searchQuery === '' ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.author.toLowerCase().includes(searchQuery.toLowerCase());

      if (filterType === 'favorites') return article.isFavorite && matchesSearch;
      if (filterType === 'folder') return article.folder === selectedFolder && matchesSearch;
      return matchesSearch;
    });

    // 排序
    list = [...list].sort((a, b) => {
      if (sortMode === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortMode === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortMode === 'title') return a.title.localeCompare(b.title, 'zh-CN');
      if (sortMode === 'author') return a.author.localeCompare(b.author, 'zh-CN');
      return 0;
    });

    return list;
  })();

  const handleExtract = useCallback(async () => {
    if (!addUrl.trim()) {
      setAddError('请输入文章链接');
      return;
    }
    setIsLoading(true);
    setAddError('');
    try {
      const extracted = await extractArticle(addUrl);
      setPreviewArticle({ ...extracted, url: addUrl });
    } catch (err) {
      setAddError(err instanceof Error ? err.message : '提取失败，请重试');
    } finally {
      setIsLoading(false);
    }
  }, [addUrl]);

  const handleSave = useCallback((article: Partial<Article>, folder: string) => {
    const newArticle: Article = {
      id: generateId(),
      url: article.url || addUrl,
      title: article.title || '未知标题',
      author: article.author || '未知作者',
      content: article.content || '',
      summary: article.summary || '',
      coverImage: article.coverImage,
      publishTime: article.publishTime,
      tags: article.tags || [],
      folder: folder,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      imageFolder: article.imageFolder,
      imageCount: article.imageCount,
      imageDownloaded: article.imageDownloaded,
    };

    const updatedArticles = [newArticle, ...articles];
    setArticles(updatedArticles);
    saveArticles(updatedArticles);

    // Update folder counts
    const updatedFolders = folders.map(f =>
      f.id === folder ? { ...f, count: f.count + 1 } : f
    );
    setFolders(updatedFolders);
    saveFolders(updatedFolders);

    setSelectedArticle(newArticle);
    setIsAdding(false);
    setAddUrl('');
    setPreviewArticle(null);
  }, [articles, folders, addUrl]);

  const toggleFavorite = useCallback((id: string) => {
    const updated = articles.map(a =>
      a.id === id ? { ...a, isFavorite: !a.isFavorite } : a
    );
    setArticles(updated);
    saveArticles(updated);
    if (selectedArticle?.id === id) {
      setSelectedArticle(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  }, [articles, selectedArticle]);

  const deleteArticle = useCallback((id: string) => {
    const article = articles.find(a => a.id === id);
    const updated = articles.filter(a => a.id !== id);
    setArticles(updated);
    saveArticles(updated);

    if (article) {
      const updatedFolders = folders.map(f =>
        f.id === article.folder ? { ...f, count: Math.max(0, f.count - 1) } : f
      );
      setFolders(updatedFolders);
      saveFolders(updatedFolders);
    }

    if (selectedArticle?.id === id) {
      setSelectedArticle(updated.length > 0 ? updated[0] : null);
    }
  }, [articles, folders, selectedArticle]);

  const moveArticle = useCallback((articleId: string, targetFolderId: string) => {
    const article = articles.find(a => a.id === articleId);
    if (!article || article.folder === targetFolderId) return;

    const updated = articles.map(a =>
      a.id === articleId ? { ...a, folder: targetFolderId } : a
    );
    setArticles(updated);
    saveArticles(updated);

    // 更新文件夹计数
    const updatedFolders = folders.map(f => {
      if (f.id === article.folder) return { ...f, count: Math.max(0, f.count - 1) };
      if (f.id === targetFolderId) return { ...f, count: f.count + 1 };
      return f;
    });
    setFolders(updatedFolders);
    saveFolders(updatedFolders);

    if (selectedArticle?.id === articleId) {
      setSelectedArticle({ ...selectedArticle, folder: targetFolderId });
    }
  }, [articles, folders, selectedArticle]);

  const addFolder = useCallback((name: string) => {
    const icons = ['📁', '🗂️', '📌', '🔖', '💡', '🎯', '📚', '🌟', '🏷️', '🔥'];
    const newFolder: Folder = {
      id: generateId(),
      name,
      icon: icons[Math.floor(Math.random() * icons.length)],
      count: 0,
    };
    const updated = [...folders, newFolder];
    setFolders(updated);
    saveFolders(updated);
    return newFolder.id;
  }, [folders]);

  const renameFolder = useCallback((folderId: string, newName: string) => {
    if (!newName.trim()) return;
    const updated = folders.map(f =>
      f.id === folderId ? { ...f, name: newName.trim() } : f
    );
    setFolders(updated);
    saveFolders(updated);
  }, [folders]);

  const updateFolderIcon = useCallback((folderId: string, icon: string) => {
    const updated = folders.map(f =>
      f.id === folderId ? { ...f, icon } : f
    );
    setFolders(updated);
    saveFolders(updated);
  }, [folders]);

  const deleteFolder = useCallback((folderId: string) => {
    // 移动该文件夹的文章到"未分类"（默认第一个文件夹）
    const remainingFolders = folders.filter(f => f.id !== folderId);
    const fallbackFolderId = remainingFolders[0]?.id || '';

    const updatedArticles = articles.map(a =>
      a.folder === folderId ? { ...a, folder: fallbackFolderId } : a
    );
    setArticles(updatedArticles);
    saveArticles(updatedArticles);

    // 更新目标文件夹计数
    const deletedCount = articles.filter(a => a.folder === folderId).length;
    const updatedFolders = remainingFolders.map(f =>
      f.id === fallbackFolderId ? { ...f, count: f.count + deletedCount } : f
    );
    setFolders(updatedFolders);
    saveFolders(updatedFolders);

    // 如果当前选中的是被删除的文件夹，切换到全部
    if (filterType === 'folder' && selectedFolder === folderId) {
      setFilterType('all');
      setSelectedFolder('');
    }
  }, [articles, folders, filterType, selectedFolder]);

  return {
    articles,
    filteredArticles,
    folders,
    selectedArticle,
    setSelectedArticle,
    filterType,
    setFilterType,
    selectedFolder,
    setSelectedFolder,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    sortMode,
    setSortMode,
    isAdding,
    setIsAdding,
    addUrl,
    setAddUrl,
    addError,
    setAddError,
    isLoading,
    previewArticle,
    setPreviewArticle,
    handleExtract,
    handleSave,
    toggleFavorite,
    deleteArticle,
    moveArticle,
    addFolder,
    renameFolder,
    updateFolderIcon,
    deleteFolder,
  };
}
