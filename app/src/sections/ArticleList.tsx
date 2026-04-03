import { useState, useRef, useEffect } from 'react';
import type { Article, ViewMode, Folder } from '@/types';
import type { SortMode } from '@/hooks/useArticles';
import { cn } from '@/lib/utils';

interface ArticleListProps {
  articles: Article[];
  folders: Folder[];
  selectedArticle: Article | null;
  viewMode: ViewMode;
  searchQuery: string;
  sortMode: SortMode;
  onSelect: (article: Article) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onSearchChange: (query: string) => void;
  onSortChange: (mode: SortMode) => void;
  onAddNew: () => void;
  onToggleFavorite: (id: string) => void;
  onDeleteArticle: (id: string) => void;
  onMoveArticle: (articleId: string, folderId: string) => void;
  filterLabel: string;
}

export function ArticleList({
  articles,
  folders,
  selectedArticle,
  viewMode,
  searchQuery,
  sortMode,
  onSelect,
  onViewModeChange,
  onSearchChange,
  onSortChange,
  onAddNew,
  onToggleFavorite,
  onDeleteArticle,
  onMoveArticle,
  filterLabel,
}: ArticleListProps) {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
    };
    if (sortOpen) {
      document.addEventListener('mousedown', handle);
      return () => document.removeEventListener('mousedown', handle);
    }
  }, [sortOpen]);

  const sortLabels: Record<SortMode, string> = {
    newest: '最新',
    oldest: '最早',
    title: '标题',
    author: '作者',
  };

  return (
    <div className="w-80 h-full bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="px-4 pt-6 pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-400">共 {articles.length} 篇</p>
            <h2 className="text-base font-semibold text-gray-800">{filterLabel}</h2>
          </div>
          <div className="flex items-center gap-1">
            {/* Sort dropdown */}
            <div ref={sortRef} className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-0.5 text-xs text-gray-500 hover:text-gray-700 px-1.5 py-1 rounded-md hover:bg-gray-100 transition-colors"
              >
                {sortLabels[sortMode]}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6"/>
                </svg>
              </button>
              {sortOpen && (
                <div className="absolute right-0 top-full mt-1 w-28 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
                  {(Object.entries(sortLabels) as [SortMode, string][]).map(([mode, label]) => (
                    <button
                      key={mode}
                      onClick={() => { onSortChange(mode); setSortOpen(false); }}
                      className={cn(
                        'w-full flex items-center gap-2 px-3 py-1.5 text-xs transition-colors',
                        sortMode === mode ? 'text-blue-500 bg-blue-50' : 'text-gray-600 hover:bg-gray-50'
                      )}
                    >
                      {sortMode === mode && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      )}
                      {sortMode !== mode && <span className="w-2.5" />}
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* View modes */}
            <div className="flex items-center gap-0.5 ml-1 bg-gray-100 rounded-lg p-0.5">
              {(['grid', 'card', 'table', 'list'] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onViewModeChange(mode)}
                  title={{ grid: '网格', card: '卡片', table: '表格', list: '紧凑' }[mode]}
                  className={cn(
                    'w-6 h-6 flex items-center justify-center rounded-md transition-colors',
                    viewMode === mode ? 'bg-white shadow-sm text-blue-500' : 'text-gray-400 hover:text-gray-600'
                  )}
                >
                  <ViewModeIcon mode={mode} />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="搜索文章..."
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-100 rounded-lg border-0 outline-none focus:ring-2 focus:ring-blue-200 placeholder:text-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Add Button */}
      <div className="px-3 py-2">
        <button
          onClick={onAddNew}
          className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          新建收藏
        </button>
      </div>

      {/* Article List */}
      <div className="flex-1 overflow-y-auto pb-2">
        {articles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-12">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-3 opacity-40">
              <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
            <p className="text-sm">还没有收藏</p>
            <p className="text-xs mt-1 text-center px-4">
              {searchQuery ? `未找到"${searchQuery}"相关文章` : '点击「新建收藏」添加文章'}
            </p>
          </div>
        ) : viewMode === 'table' ? (
          <TableView
            articles={articles}
            selectedArticle={selectedArticle}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
            onDeleteArticle={onDeleteArticle}
            onMoveArticle={onMoveArticle}
            folders={folders}
          />
        ) : viewMode === 'list' ? (
          <ListView
            articles={articles}
            selectedArticle={selectedArticle}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
            onDeleteArticle={onDeleteArticle}
            onMoveArticle={onMoveArticle}
            folders={folders}
          />
        ) : viewMode === 'card' ? (
          <CardView
            articles={articles}
            selectedArticle={selectedArticle}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
            onDeleteArticle={onDeleteArticle}
            onMoveArticle={onMoveArticle}
            folders={folders}
          />
        ) : (
          /* grid (default) */
          <GridView
            articles={articles}
            selectedArticle={selectedArticle}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
            onDeleteArticle={onDeleteArticle}
            onMoveArticle={onMoveArticle}
            folders={folders}
          />
        )}
      </div>
    </div>
  );
}

/* ─────────────────────── 右键菜单 Hook ─────────────────────── */
function useContextMenu(
  onDelete: (id: string) => void,
  onMove: (articleId: string, folderId: string) => void,
  folders: Folder[],
) {
  const [menu, setMenu] = useState<{ x: number; y: number; article: Article } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(null);
    };
    if (menu) {
      document.addEventListener('mousedown', handle);
      return () => document.removeEventListener('mousedown', handle);
    }
  }, [menu]);

  const openMenu = (e: React.MouseEvent, article: Article) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY, article });
  };

  const ContextMenu = menu ? (
    <div
      ref={menuRef}
      className="fixed z-[100] bg-white rounded-xl shadow-xl border border-gray-200 py-1 w-48 text-sm"
      style={{
        left: Math.min(menu.x, window.innerWidth - 200),
        top: Math.min(menu.y, window.innerHeight - 220),
      }}
    >
      <div className="px-3 py-2 border-b border-gray-100">
        <p className="text-xs text-gray-400 truncate">{menu.article.title}</p>
      </div>
      {/* 移动到文件夹 */}
      {folders.length > 0 && (
        <>
          <div className="px-3 pt-2 pb-1">
            <p className="text-xs text-gray-400 font-medium">移动到文件夹</p>
          </div>
          {folders.map(folder => (
            <button
              key={folder.id}
              onClick={() => { onMove(menu.article.id, folder.id); setMenu(null); }}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-1.5 transition-colors',
                menu.article.folder === folder.id
                  ? 'text-blue-500 bg-blue-50'
                  : 'text-gray-600 hover:bg-gray-50'
              )}
            >
              <span className="text-sm">{folder.icon}</span>
              <span className="truncate text-xs">{folder.name}</span>
              {menu.article.folder === folder.id && (
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="ml-auto flex-shrink-0">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </button>
          ))}
          <div className="my-1 border-t border-gray-100" />
        </>
      )}
      <button
        onClick={() => { onDelete(menu.article.id); setMenu(null); }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-red-500 hover:bg-red-50 transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
        </svg>
        删除文章
      </button>
    </div>
  ) : null;

  return { openMenu, ContextMenu, closeMenu: () => setMenu(null) };
}

/* ─────────────────────── 共用 Props ─────────────────────── */
interface ViewProps {
  articles: Article[];
  selectedArticle: Article | null;
  onSelect: (a: Article) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteArticle: (id: string) => void;
  onMoveArticle: (articleId: string, folderId: string) => void;
  folders: Folder[];
}

/* ─────────────────────── Grid View ─────────────────────── */
function GridView({ articles, selectedArticle, onSelect, onToggleFavorite, onDeleteArticle, onMoveArticle, folders }: ViewProps) {
  const { openMenu, ContextMenu } = useContextMenu(onDeleteArticle, onMoveArticle, folders);

  return (
    <>
      {ContextMenu}
      <div className="px-2 pt-1 grid grid-cols-1 gap-1">
        {articles.map(article => (
          <div
            key={article.id}
            onClick={() => onSelect(article)}
            onContextMenu={e => openMenu(e, article)}
            className={cn(
              'px-3 py-3 rounded-xl cursor-pointer transition-all group',
              selectedArticle?.id === article.id
                ? 'bg-blue-500 text-white'
                : 'hover:bg-gray-50 text-gray-800'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className={cn(
                  'text-sm font-semibold leading-snug line-clamp-1 mb-0.5',
                  selectedArticle?.id === article.id ? 'text-white' : 'text-gray-800'
                )}>
                  {article.title}
                </h3>
                <p className={cn(
                  'text-xs line-clamp-2 leading-relaxed',
                  selectedArticle?.id === article.id ? 'text-blue-100' : 'text-gray-500'
                )}>
                  {article.summary || stripHtml(article.content).slice(0, 80)}
                </p>
              </div>
              <button
                onClick={e => { e.stopPropagation(); onToggleFavorite(article.id); }}
                className={cn(
                  'flex-shrink-0 w-5 h-5 flex items-center justify-center rounded transition-colors mt-0.5',
                  article.isFavorite
                    ? (selectedArticle?.id === article.id ? 'text-yellow-300' : 'text-yellow-400')
                    : (selectedArticle?.id === article.id ? 'text-blue-200 hover:text-yellow-300' : 'text-gray-300 hover:text-yellow-400 opacity-0 group-hover:opacity-100')
                )}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill={article.isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </button>
            </div>
            <div className="flex items-center gap-2 mt-2">
              {article.tags.slice(0, 2).map(tag => (
                <span
                  key={tag}
                  className={cn(
                    'text-xs px-1.5 py-0.5 rounded-md font-medium',
                    selectedArticle?.id === article.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                  )}
                >
                  # {tag}
                </span>
              ))}
              <span className={cn(
                'text-xs ml-auto',
                selectedArticle?.id === article.id ? 'text-blue-200' : 'text-gray-400'
              )}>
                {formatDate(article.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─────────────────────── Card View（带封面图）─────────────────────── */
function CardView({ articles, selectedArticle, onSelect, onToggleFavorite, onDeleteArticle, onMoveArticle, folders }: ViewProps) {
  const { openMenu, ContextMenu } = useContextMenu(onDeleteArticle, onMoveArticle, folders);

  return (
    <>
      {ContextMenu}
      <div className="px-2 pt-1 flex flex-col gap-2">
        {articles.map(article => (
          <div
            key={article.id}
            onClick={() => onSelect(article)}
            onContextMenu={e => openMenu(e, article)}
            className={cn(
              'rounded-xl cursor-pointer transition-all overflow-hidden border group',
              selectedArticle?.id === article.id
                ? 'border-blue-400 bg-blue-50 shadow-sm'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-sm bg-white'
            )}
          >
            {/* 封面图 */}
            {article.coverImage && (
              <div className="w-full h-24 overflow-hidden">
                <img
                  src={article.coverImage}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={e => { (e.target as HTMLImageElement).parentElement!.style.display = 'none'; }}
                />
              </div>
            )}
            <div className="p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className={cn(
                  'text-sm font-semibold line-clamp-2 leading-snug flex-1',
                  selectedArticle?.id === article.id ? 'text-blue-700' : 'text-gray-800'
                )}>
                  {article.title}
                </h3>
                <button
                  onClick={e => { e.stopPropagation(); onToggleFavorite(article.id); }}
                  className={cn(
                    'flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg transition-colors',
                    article.isFavorite ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-400 opacity-0 group-hover:opacity-100'
                  )}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill={article.isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                </button>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                {article.summary || stripHtml(article.content).slice(0, 80)}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400">{article.author}</span>
                <span className="text-xs text-gray-400">{formatDate(article.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─────────────────────── Table View ─────────────────────── */
function TableView({ articles, selectedArticle, onSelect, onToggleFavorite, onDeleteArticle, onMoveArticle, folders }: ViewProps) {
  const { openMenu, ContextMenu } = useContextMenu(onDeleteArticle, onMoveArticle, folders);

  return (
    <>
      {ContextMenu}
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-gray-100 sticky top-0 bg-white z-10">
            <th className="text-left px-3 py-2 text-gray-400 font-medium">标题</th>
            <th className="text-left px-2 py-2 text-gray-400 font-medium w-16 hidden">作者</th>
            <th className="text-right px-3 py-2 text-gray-400 font-medium w-14">日期</th>
          </tr>
        </thead>
        <tbody>
          {articles.map(article => (
            <tr
              key={article.id}
              onClick={() => onSelect(article)}
              onContextMenu={e => openMenu(e, article)}
              className={cn(
                'cursor-pointer transition-colors group border-b border-gray-50',
                selectedArticle?.id === article.id
                  ? 'bg-blue-500'
                  : 'hover:bg-gray-50'
              )}
            >
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={e => { e.stopPropagation(); onToggleFavorite(article.id); }}
                    className={cn(
                      'flex-shrink-0 transition-colors',
                      article.isFavorite ? 'text-yellow-400' : 'text-transparent group-hover:text-gray-300'
                    )}
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill={article.isFavorite ? 'currentColor' : 'currentColor'} stroke="none">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  </button>
                  <span className={cn(
                    'font-medium line-clamp-1',
                    selectedArticle?.id === article.id ? 'text-white' : 'text-gray-700'
                  )}>
                    {article.title}
                  </span>
                </div>
                <p className={cn(
                  'line-clamp-1 mt-0.5 pl-4',
                  selectedArticle?.id === article.id ? 'text-blue-200' : 'text-gray-400'
                )}>
                  {article.author}
                </p>
              </td>
              <td className={cn(
                'px-3 py-2.5 text-right whitespace-nowrap',
                selectedArticle?.id === article.id ? 'text-blue-200' : 'text-gray-400'
              )}>
                {formatDate(article.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/* ─────────────────────── List View（紧凑单行）─────────────────────── */
function ListView({ articles, selectedArticle, onSelect, onToggleFavorite, onDeleteArticle, onMoveArticle, folders }: ViewProps) {
  const { openMenu, ContextMenu } = useContextMenu(onDeleteArticle, onMoveArticle, folders);

  return (
    <>
      {ContextMenu}
      <div className="flex flex-col divide-y divide-gray-50">
        {articles.map(article => (
          <div
            key={article.id}
            onClick={() => onSelect(article)}
            onContextMenu={e => openMenu(e, article)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors group',
              selectedArticle?.id === article.id
                ? 'bg-blue-500'
                : 'hover:bg-gray-50'
            )}
          >
            <button
              onClick={e => { e.stopPropagation(); onToggleFavorite(article.id); }}
              className={cn(
                'flex-shrink-0 transition-colors',
                article.isFavorite ? 'text-yellow-400' : 'text-gray-200 group-hover:text-gray-300'
              )}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill={article.isFavorite ? 'currentColor' : 'currentColor'} stroke="none">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </button>
            <span className={cn(
              'flex-1 text-xs font-medium truncate',
              selectedArticle?.id === article.id ? 'text-white' : 'text-gray-700'
            )}>
              {article.title}
            </span>
            <span className={cn(
              'text-xs flex-shrink-0',
              selectedArticle?.id === article.id ? 'text-blue-200' : 'text-gray-400'
            )}>
              {formatDate(article.createdAt)}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─────────────────────── 工具函数 ─────────────────────── */
function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

/* ─────────────────────── 视图图标 ─────────────────────── */
function ViewModeIcon({ mode }: { mode: ViewMode }) {
  if (mode === 'grid') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
    </svg>
  );
  if (mode === 'card') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="8" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/>
    </svg>
  );
  if (mode === 'table') return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>
    </svg>
  );
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
      <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
    </svg>
  );
}
