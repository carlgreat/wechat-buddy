import { useState, useRef, useEffect } from 'react';
import type { Article, Folder } from '@/types';
import { cn } from '@/lib/utils';

interface ArticleDetailProps {
  article: Article | null;
  folders: Folder[];
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveArticle: (articleId: string, folderId: string) => void;
}

/**
 * 将正文 HTML 中 /images/... 相对路径转为 http://localhost:3001/images/...
 */
function fixImageUrls(html: string): string {
  return html.replace(/src="\/images\//g, 'src="http://localhost:3001/images/');
}

export function ArticleDetail({ article, folders, onToggleFavorite, onDelete, onMoveArticle }: ArticleDetailProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const moveMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (moveMenuRef.current && !moveMenuRef.current.contains(e.target as Node)) {
        setShowMoveMenu(false);
      }
    };
    if (showMoveMenu) {
      document.addEventListener('mousedown', handle);
      return () => document.removeEventListener('mousedown', handle);
    }
  }, [showMoveMenu]);

  // 切换文章时关闭菜单
  useEffect(() => {
    setShowMoveMenu(false);
    setShowDeleteConfirm(false);
  }, [article?.id]);

  if (!article) {
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center bg-white text-gray-400">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4 opacity-20">
          <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
        </svg>
        <p className="text-sm font-medium">选择一篇文章查看</p>
        <p className="text-xs mt-1">或点击「新建收藏」添加新文章</p>
      </div>
    );
  }

  const isHtml = /<[a-zA-Z][\s\S]*>/i.test(article.content);
  const processedHtml = isHtml ? fixImageUrls(article.content) : '';
  const currentFolder = folders.find(f => f.id === article.folder);

  return (
    <div className="flex-1 h-full bg-white flex flex-col overflow-hidden relative">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 leading-tight truncate">{article.title}</h1>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Favorite */}
          <button
            onClick={() => onToggleFavorite(article.id)}
            title={article.isFavorite ? '取消收藏' : '加入收藏'}
            className={cn(
              'w-8 h-8 flex items-center justify-center rounded-lg transition-colors',
              article.isFavorite
                ? 'text-yellow-400 bg-yellow-50'
                : 'text-gray-400 hover:text-yellow-400 hover:bg-yellow-50'
            )}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={article.isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </button>

          {/* Move to folder */}
          <div ref={moveMenuRef} className="relative">
            <button
              onClick={() => setShowMoveMenu(!showMoveMenu)}
              title="移动到文件夹"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
            {showMoveMenu && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl shadow-xl border border-gray-200 py-1 z-50">
                <div className="px-3 py-1.5 border-b border-gray-100">
                  <p className="text-xs text-gray-400 font-medium">移动到文件夹</p>
                </div>
                {folders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => { onMoveArticle(article.id, folder.id); setShowMoveMenu(false); }}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors',
                      article.folder === folder.id
                        ? 'text-blue-500 bg-blue-50'
                        : 'text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    <span className="text-base">{folder.icon}</span>
                    <span className="flex-1 truncate text-xs">{folder.name}</span>
                    {article.folder === folder.id && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Open in browser */}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            title="在浏览器中打开"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </a>

          {/* Delete */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            title="删除"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Meta info */}
      <div className="px-6 py-3 flex flex-wrap items-center gap-4 border-b border-gray-50">
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          {article.publishTime || new Date(article.createdAt).toLocaleString('zh-CN', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit'
          })}
        </div>
        {article.author && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
            {article.author}
          </div>
        )}
        {/* 所属文件夹 */}
        {currentFolder && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <span>{currentFolder.icon}</span>
            <span>{currentFolder.name}</span>
          </div>
        )}
        {/* 图片统计 */}
        {article.imageCount != null && article.imageCount > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            图片 {article.imageDownloaded ?? 0}/{article.imageCount} 已下载
          </div>
        )}
        <div className="flex items-center gap-1.5">
          {article.tags.map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-500 rounded-full font-medium">
              # {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Source URL */}
      <div className="px-6 py-2.5 border-b border-gray-50 bg-gray-50/50">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 flex-shrink-0">来源：</span>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-500 hover:text-blue-600 hover:underline truncate"
          >
            {article.url}
          </a>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-2xl mx-auto">
          {/* Cover image */}
          {article.coverImage && (
            <div className="mb-6 rounded-xl overflow-hidden">
              <img
                src={article.coverImage}
                alt={article.title}
                className="w-full h-48 object-cover"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
          )}

          {/* Article content */}
          {isHtml ? (
            <div
              className="wechat-article-content"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />
          ) : (
            <div className="prose prose-sm prose-gray max-w-none">
              {article.content.split('\n').map((line, i) => {
                if (line.startsWith('## ')) {
                  return <h2 key={i} className="text-lg font-bold text-gray-800 mt-6 mb-3">{line.slice(3)}</h2>;
                }
                if (line.startsWith('**') && line.endsWith('**')) {
                  return <p key={i} className="font-semibold text-gray-700 mb-1">{line.slice(2, -2)}</p>;
                }
                if (line.trim() === '') {
                  return <div key={i} className="h-3" />;
                }
                const boldMatch = line.match(/^(\d+\.\s+)\*\*(.+?)\*\*(.*)$/);
                if (boldMatch) {
                  return (
                    <p key={i} className="text-gray-700 leading-relaxed mb-1">
                      {boldMatch[1]}<strong className="text-gray-800">{boldMatch[2]}</strong>{boldMatch[3]}
                    </p>
                  );
                }
                return <p key={i} className="text-gray-700 leading-relaxed text-[15px]">{line}</p>;
              })}
            </div>
          )}
        </div>
      </div>

      {/* 删除确认弹窗 */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 bg-black/20 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-80 mx-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800">删除文章</h3>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">「{article.title}」</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              此操作将永久删除这篇文章，不可撤销。
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => { onDelete(article.id); setShowDeleteConfirm(false); }}
                className="px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
