import { useState } from 'react';
import type { Folder } from '@/types';

interface AddArticleModalProps {
  isOpen: boolean;
  url: string;
  isLoading: boolean;
  error: string;
  previewArticle: {
    title?: string;
    author?: string;
    content?: string;
    summary?: string;
    tags?: string[];
    coverImage?: string;
    publishTime?: string;
  } | null;
  folders: Folder[];
  onUrlChange: (url: string) => void;
  onExtract: () => void;
  onSave: (article: {
    title?: string;
    author?: string;
    content?: string;
    summary?: string;
    tags?: string[];
    coverImage?: string;
    publishTime?: string;
  }, folder: string) => void;
  onClose: () => void;
}

export function AddArticleModal({
  isOpen,
  url,
  isLoading,
  error,
  previewArticle,
  folders,
  onUrlChange,
  onExtract,
  onSave,
  onClose,
}: AddArticleModalProps) {
  const [selectedFolder, setSelectedFolder] = useState(folders[0]?.id || '');
  const [editTitle, setEditTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!previewArticle) return;
    const finalArticle = {
      ...previewArticle,
      title: isEditingTitle ? editTitle : (previewArticle.title || ''),
    };
    onSave(finalArticle, selectedFolder || folders[0]?.id || '');
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">新建收藏</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* URL Input */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">文章链接</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={e => onUrlChange(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !isLoading && onExtract()}
                placeholder="https://mp.weixin.qq.com/s/..."
                className="flex-1 text-sm px-3 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 placeholder:text-gray-400"
              />
              <button
                onClick={onExtract}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white text-sm font-medium rounded-lg transition-colors"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    提取中
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    提取
                  </>
                )}
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </p>
            )}
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="animate-spin text-blue-500" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-blue-700">正在提取文章内容...</p>
                <p className="text-xs text-blue-500 mt-0.5">解析标题、作者、正文</p>
              </div>
            </div>
          )}

          {/* Preview */}
          {previewArticle && !isLoading && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-600">提取成功</span>
                </div>
                <button
                  onClick={() => {
                    setIsEditingTitle(true);
                    setEditTitle(previewArticle.title || '');
                  }}
                  className="text-xs text-blue-500 hover:text-blue-600"
                >
                  编辑标题
                </button>
              </div>
              <div className="p-4 space-y-3">
                {/* Cover image */}
                {previewArticle.coverImage && (
                  <img
                    src={previewArticle.coverImage}
                    alt="封面"
                    className="w-full h-32 object-cover rounded-lg"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                )}
                {/* Title */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">标题</label>
                  {isEditingTitle ? (
                    <input
                      autoFocus
                      type="text"
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      onBlur={() => setIsEditingTitle(false)}
                      className="w-full text-sm font-semibold text-gray-800 border-b border-blue-300 outline-none pb-0.5 bg-transparent"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-800 leading-snug">{previewArticle.title}</p>
                  )}
                </div>

                {/* Author */}
                {previewArticle.author && (
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">作者</label>
                    <p className="text-sm text-gray-600">{previewArticle.author}</p>
                  </div>
                )}

                {/* Publish time */}
                {previewArticle.publishTime && (
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">发布时间</label>
                    <p className="text-sm text-gray-600">{previewArticle.publishTime}</p>
                  </div>
                )}

                {/* Content preview */}
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">内容预览</label>
                  <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 bg-gray-50 rounded-lg p-2">
                    {previewArticle.content?.slice(0, 150)}...
                  </p>
                </div>

                {/* Tags */}
                {previewArticle.tags && previewArticle.tags.length > 0 && (
                  <div>
                    <label className="text-xs text-gray-400 mb-1 block">标签</label>
                    <div className="flex gap-1.5 flex-wrap">
                      {previewArticle.tags.map(tag => (
                        <span key={tag} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-500 rounded-full"># {tag}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Folder Selection */}
          {previewArticle && !isLoading && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">保存到文件夹</label>
              <div className="flex gap-2 flex-wrap">
                {folders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => setSelectedFolder(folder.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                      selectedFolder === folder.id
                        ? 'border-blue-300 bg-blue-50 text-blue-600'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span>{folder.icon}</span>
                    {folder.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            取消
          </button>
          {previewArticle && (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
              保存收藏
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
