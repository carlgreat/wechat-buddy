import { useState, useRef, useEffect } from 'react';
import type { Folder, FilterType } from '@/types';
import { cn } from '@/lib/utils';

const FOLDER_ICONS = ['📁', '🗂️', '📌', '🔖', '💡', '🎯', '📚', '🌟', '🏷️', '🔥', '💼', '🎨', '🧪', '📝', '🎵', '🖼️', '🛒', '✈️', '🍎', '💻'];

interface SidebarProps {
  folders: Folder[];
  filterType: FilterType;
  selectedFolder: string;
  totalCount: number;
  favoritesCount: number;
  onFilterChange: (type: FilterType, folder?: string) => void;
  onAddFolder: (name: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onDeleteFolder: (id: string) => void;
  onUpdateFolderIcon: (id: string, icon: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  collapsed?: boolean;
}

export function Sidebar({
  folders,
  filterType,
  selectedFolder,
  totalCount,
  favoritesCount,
  onFilterChange,
  onAddFolder,
  onRenameFolder,
  onDeleteFolder,
  onUpdateFolderIcon,
  searchQuery,
  onSearchChange,
  collapsed = false,
}: SidebarProps) {
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // 右键菜单
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; folderId: string } | null>(null);
  // 重命名状态
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  // 图标选择面板（记录打开时的按钮位置）
  const [iconPickerId, setIconPickerId] = useState<string | null>(null);
  const [iconPickerPos, setIconPickerPos] = useState<{ x: number; y: number } | null>(null);
  // 删除确认
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const contextMenuRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  // 点击外部关闭右键菜单
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    if (contextMenu) {
      document.addEventListener('mousedown', handle);
      return () => document.removeEventListener('mousedown', handle);
    }
  }, [contextMenu]);

  // 点击空白处关闭图标选择器
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.icon-picker-panel')) {
        setIconPickerId(null);
      }
    };
    if (iconPickerId) {
      document.addEventListener('mousedown', handle);
      return () => document.removeEventListener('mousedown', handle);
    }
  }, [iconPickerId]);

  useEffect(() => {
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      onAddFolder(newFolderName.trim());
      setNewFolderName('');
      setIsAddingFolder(false);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, folderId });
    setIconPickerId(null);
  };

  const startRename = (folder: Folder) => {
    setRenamingId(folder.id);
    setRenameValue(folder.name);
    setContextMenu(null);
  };

  const commitRename = () => {
    if (renamingId && renameValue.trim()) {
      onRenameFolder(renamingId, renameValue.trim());
    }
    setRenamingId(null);
    setRenameValue('');
  };

  const handleDeleteFolder = (folderId: string) => {
    setDeleteConfirmId(folderId);
    setContextMenu(null);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      onDeleteFolder(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  return (
    <>
    {/* ── 收起模式：只显示图标列 ── */}
    {collapsed && (
      <div className="w-full h-full bg-[#f5f5f5] border-r border-gray-200 flex flex-col items-center py-4 gap-1 select-none overflow-hidden">
        {/* Logo icon */}
        <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center mb-3 flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </div>
        {/* 全部 */}
        <button
          title={`全部 (${totalCount})`}
          onClick={() => onFilterChange('all')}
          className={cn(
            'w-9 h-9 flex items-center justify-center rounded-lg transition-colors',
            filterType === 'all' ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-200'
          )}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
          </svg>
        </button>
        {/* 收藏 */}
        <button
          title={`收藏 (${favoritesCount})`}
          onClick={() => onFilterChange('favorites')}
          className={cn(
            'w-9 h-9 flex items-center justify-center rounded-lg transition-colors',
            filterType === 'favorites' ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-200'
          )}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
        {/* 分隔线 */}
        <div className="w-6 border-t border-gray-200 my-1 flex-shrink-0" />
        {/* 文件夹图标列表 */}
        <div className="flex flex-col gap-0.5 overflow-y-auto flex-1 w-full items-center px-1">
          {folders.map(folder => (
            <button
              key={folder.id}
              title={`${folder.name} (${folder.count})`}
              onClick={() => onFilterChange('folder', folder.id)}
              className={cn(
                'w-9 h-9 flex items-center justify-center rounded-lg text-base transition-colors flex-shrink-0',
                filterType === 'folder' && selectedFolder === folder.id
                  ? 'bg-blue-500'
                  : 'hover:bg-gray-200'
              )}
            >
              {folder.icon}
            </button>
          ))}
        </div>
        {/* 底部萌芽科技链接 */}
        <a
          href="https://www.mengyakeji.com"
          target="_blank"
          rel="noopener noreferrer"
          title="萌芽科技"
          className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-500 transition-colors flex-shrink-0"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
        </a>
      </div>
    )}

    {/* ── 展开模式：完整侧边栏 ── */}
    {!collapsed && (
    <div className="w-full h-full bg-[#f5f5f5] border-r border-gray-200 flex flex-col select-none relative overflow-hidden">
      {/* App Header */}
      <div className="px-4 pt-8 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-gray-800">WeChat Buddy</span>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 mb-3">
        <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-1.5 border border-gray-200 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="搜索收藏..."
            className="flex-1 text-xs text-gray-600 bg-transparent outline-none placeholder:text-gray-400"
          />
          {searchQuery && (
            <button onClick={() => onSearchChange('')} className="text-gray-400 hover:text-gray-600">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Nav Items */}
      <div className="px-2 flex flex-col gap-0.5">
        <NavItem
          icon={<GridIcon />}
          label="全部"
          count={totalCount}
          active={filterType === 'all'}
          onClick={() => onFilterChange('all')}
        />
        <NavItem
          icon={<StarIcon />}
          label="收藏"
          count={favoritesCount}
          active={filterType === 'favorites'}
          onClick={() => onFilterChange('favorites')}
        />
      </div>

      {/* Folders */}
      <div className="mt-4 px-2 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-2 mb-1">
          <span className="text-xs font-medium text-gray-400">文件夹</span>
          <button
            onClick={() => setIsAddingFolder(true)}
            title="新建文件夹"
            className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-blue-500 rounded transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </button>
        </div>

        {isAddingFolder && (
          <div className="px-2 mb-2">
            <input
              autoFocus
              type="text"
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleAddFolder();
                if (e.key === 'Escape') { setIsAddingFolder(false); setNewFolderName(''); }
              }}
              onBlur={() => { if (!newFolderName.trim()) setIsAddingFolder(false); }}
              placeholder="文件夹名称..."
              className="w-full text-xs px-2 py-1.5 rounded-md border border-blue-300 outline-none bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        )}

        <div className="flex flex-col gap-0.5">
          {folders.map(folder => (
            <div key={folder.id} className="relative group">
              {renamingId === folder.id ? (
                /* 内联重命名输入框 */
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-blue-300">
                  <span className="text-sm flex-shrink-0">{folder.icon}</span>
                  <input
                    ref={renameInputRef}
                    type="text"
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') commitRename();
                      if (e.key === 'Escape') { setRenamingId(null); }
                    }}
                    onBlur={commitRename}
                    className="flex-1 text-sm text-gray-800 bg-transparent outline-none min-w-0"
                  />
                </div>
              ) : (
                <button
                  onContextMenu={e => handleContextMenu(e, folder.id)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors text-left',
                    filterType === 'folder' && selectedFolder === folder.id
                      ? 'bg-blue-500 text-white'
                      : 'text-gray-600 hover:bg-gray-200'
                  )}
                  onClick={() => onFilterChange('folder', folder.id)}
                >
                  <span className="text-sm flex-shrink-0">{folder.icon}</span>
                  <span className="flex-1 text-sm font-medium truncate">{folder.name}</span>
                  {folder.count > 0 && (
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded-full font-medium flex-shrink-0',
                      filterType === 'folder' && selectedFolder === folder.id
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 text-gray-500'
                    )}>
                      {folder.count}
                    </span>
                  )}
                  {/* 悬停时显示 more 按钮 */}
                  <button
                    onClick={e => handleContextMenu(e, folder.id)}
                    className={cn(
                      'w-5 h-5 flex-shrink-0 flex items-center justify-center rounded transition-colors',
                      filterType === 'folder' && selectedFolder === folder.id
                        ? 'opacity-0 group-hover:opacity-100 text-white hover:bg-white/20'
                        : 'opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 hover:bg-gray-300'
                    )}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                      <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
                    </svg>
                  </button>
                </button>
              )}

              {/* 图标选择面板 */}
              {iconPickerId === folder.id && iconPickerPos && (
                <div
                  className="icon-picker-panel fixed z-[9999] bg-white rounded-xl shadow-xl border border-gray-200 p-3 w-52"
                  style={{ left: iconPickerPos.x, top: iconPickerPos.y }}
                >
                  <p className="text-xs text-gray-500 mb-2 px-1">选择图标</p>
                  <div className="grid grid-cols-5 gap-1">
                    {FOLDER_ICONS.map(icon => (
                      <button
                        key={icon}
                        onClick={() => { onUpdateFolderIcon(folder.id, icon); setIconPickerId(null); }}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 text-lg transition-colors"
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="px-2 pb-4 flex flex-col gap-0.5">
        <a
          href="https://www.mengyakeji.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-blue-500 transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
          萌芽科技
        </a>
      </div>

      {/* 右键上下文菜单 */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          className="fixed z-[100] bg-white rounded-xl shadow-xl border border-gray-200 py-1 w-44 text-sm"
          style={{
            left: Math.min(contextMenu.x, window.innerWidth - 180),
            top: Math.min(contextMenu.y, window.innerHeight - 160),
          }}
        >
          <button
            onClick={() => { startRename(folders.find(f => f.id === contextMenu.folderId)!); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            重命名
          </button>
          <button
            onClick={() => {
              setIconPickerId(contextMenu.folderId);
              setIconPickerPos({ x: contextMenu.x + 176, y: contextMenu.y });
              setContextMenu(null);
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
            </svg>
            修改图标
          </button>
          <div className="my-1 border-t border-gray-100" />
          <button
            onClick={() => handleDeleteFolder(contextMenu.folderId)}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-red-500 hover:bg-red-50 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
            删除文件夹
          </button>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {deleteConfirmId && (() => {
        const folder = folders.find(f => f.id === deleteConfirmId);
        return (
          <div className="fixed inset-0 bg-black/30 z-[200] flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-80">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-800">删除文件夹</h3>
                  <p className="text-xs text-gray-500 mt-0.5">「{folder?.name}」</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                文件夹将被删除，其中的 <strong>{folder?.count}</strong> 篇文章将移入第一个文件夹。此操作不可撤销。
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                >
                  确认删除
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
    )}
    </>
  );
}

function NavItem({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors text-left',
        active
          ? 'bg-blue-500 text-white'
          : 'text-gray-600 hover:bg-gray-200'
      )}
    >
      <span className={cn('w-4 h-4 flex items-center justify-center flex-shrink-0', active ? 'text-white' : 'text-gray-500')}>
        {icon}
      </span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      {count !== undefined && count > 0 && (
        <span className={cn(
          'text-xs px-1.5 py-0.5 rounded-full font-medium',
          active ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'
        )}>
          {count}
        </span>
      )}
    </button>
  );
}

function GridIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  );
}



