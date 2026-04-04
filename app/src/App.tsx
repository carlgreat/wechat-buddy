import { Sidebar } from '@/sections/Sidebar';
import { ArticleList } from '@/sections/ArticleList';
import { ArticleDetail } from '@/sections/ArticleDetail';
import { AddArticleModal } from '@/sections/AddArticleModal';
import { useArticles } from '@/hooks/useArticles';
import { useState, useCallback, useRef, useEffect } from 'react';

// 拖拽分隔条组件
function ResizeHandle({ onResize }: { onResize: (delta: number) => void }) {
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    lastX.current = e.clientX;
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      const delta = e.clientX - lastX.current;
      lastX.current = e.clientX;
      onResize(delta);
    };
    const onMouseUp = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onResize]);

  return (
    <div
      onMouseDown={onMouseDown}
      className="w-1 flex-shrink-0 relative group cursor-col-resize select-none z-10"
    >
      {/* 视觉高亮条 */}
      <div className="absolute inset-y-0 left-0 w-[3px] bg-transparent group-hover:bg-blue-400 active:bg-blue-500 transition-colors rounded-full" />
    </div>
  );
}

// 折叠按钮
function CollapseButton({
  collapsed,
  direction,
  onClick,
  title,
}: {
  collapsed: boolean;
  direction: 'left' | 'right';
  onClick: () => void;
  title: string;
}) {
  const chevron = collapsed
    ? direction === 'left' ? '›' : '‹'
    : direction === 'left' ? '‹' : '›';
  return (
    <button
      onClick={onClick}
      title={title}
      className="absolute top-1/2 -translate-y-1/2 z-20 w-4 h-8 flex items-center justify-center
                 bg-white border border-gray-200 rounded-full shadow-sm
                 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-500
                 text-gray-400 text-xs transition-all select-none"
      style={direction === 'left' ? { right: '-8px' } : { left: '-8px' }}
    >
      {chevron}
    </button>
  );
}

const SIDEBAR_MIN = 180;
const SIDEBAR_MAX = 360;
const LIST_MIN = 220;
const LIST_MAX = 600;
const SIDEBAR_DEFAULT = 256;
const LIST_DEFAULT = 360;
const SIDEBAR_COLLAPSED_W = 52;
const LIST_COLLAPSED_W = 0;

function App() {
  const {
    filteredArticles, folders, selectedArticle, setSelectedArticle,
    filterType, setFilterType, selectedFolder, setSelectedFolder,
    viewMode, setViewMode, searchQuery, setSearchQuery,
    sortMode, setSortMode, isAdding, setIsAdding,
    addUrl, setAddUrl, addError, setAddError, isLoading,
    previewArticle, setPreviewArticle,
    handleExtract, handleSave, toggleFavorite, deleteArticle, moveArticle,
    addFolder, renameFolder, updateFolderIcon, deleteFolder, articles,
  } = useArticles();

  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [listWidth, setListWidth] = useState(LIST_DEFAULT);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [listCollapsed, setListCollapsed] = useState(false);

  const filterLabel = filterType === 'all'
    ? '全部'
    : filterType === 'favorites'
    ? '收藏'
    : (folders.find(f => f.id === selectedFolder)?.name || '文件夹');

  // 拖拽 Sidebar 右侧分隔条
  const handleSidebarResize = useCallback((delta: number) => {
    if (sidebarCollapsed) return;
    setSidebarWidth(w => Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, w + delta)));
  }, [sidebarCollapsed]);

  // 拖拽 ArticleList 右侧分隔条
  const handleListResize = useCallback((delta: number) => {
    if (listCollapsed) return;
    setListWidth(w => Math.min(LIST_MAX, Math.max(LIST_MIN, w + delta)));
  }, [listCollapsed]);

  const effectiveSidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED_W : sidebarWidth;
  const effectiveListWidth = listCollapsed ? LIST_COLLAPSED_W : listWidth;

  return (
    <div className="w-screen h-screen bg-[#f0f0f0] flex items-center justify-center overflow-hidden">
      <div className="w-full h-full bg-white flex flex-col overflow-hidden shadow-2xl">
        <div className="flex flex-1 overflow-hidden">

          {/* ── Sidebar ── */}
          <div
            className="flex-shrink-0 overflow-hidden transition-[width] duration-200 ease-in-out relative"
            style={{ width: effectiveSidebarWidth }}
          >
            <Sidebar
              folders={folders}
              filterType={filterType}
              selectedFolder={selectedFolder}
              totalCount={articles.length}
              favoritesCount={articles.filter(a => a.isFavorite).length}
              onFilterChange={(type, folder) => {
                setFilterType(type);
                if (folder) setSelectedFolder(folder);
              }}
              onAddFolder={addFolder}
              onRenameFolder={renameFolder}
              onDeleteFolder={deleteFolder}
              onUpdateFolderIcon={updateFolderIcon}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              collapsed={sidebarCollapsed}
            />
          </div>

          {/* ── Sidebar 右侧分隔条 + 折叠按钮 ── */}
          <div className="relative flex-shrink-0 flex">
            <ResizeHandle onResize={handleSidebarResize} />
            <CollapseButton
              collapsed={sidebarCollapsed}
              direction="left"
              onClick={() => setSidebarCollapsed(v => !v)}
              title={sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'}
            />
          </div>

          {/* ── Article List ── */}
          <div
            className="flex-shrink-0 overflow-hidden transition-[width] duration-200 ease-in-out relative"
            style={{ width: effectiveListWidth }}
          >
            {!listCollapsed && (
              <ArticleList
                articles={filteredArticles}
                folders={folders}
                selectedArticle={selectedArticle}
                viewMode={viewMode}
                searchQuery={searchQuery}
                sortMode={sortMode}
                onSelect={setSelectedArticle}
                onViewModeChange={setViewMode}
                onSearchChange={setSearchQuery}
                onSortChange={setSortMode}
                onAddNew={() => setIsAdding(true)}
                onToggleFavorite={toggleFavorite}
                onDeleteArticle={deleteArticle}
                onMoveArticle={moveArticle}
                filterLabel={filterLabel}
              />
            )}
          </div>

          {/* ── ArticleList 右侧分隔条 + 折叠按钮 ── */}
          <div className="relative flex-shrink-0 flex">
            <ResizeHandle onResize={handleListResize} />
            <CollapseButton
              collapsed={listCollapsed}
              direction="left"
              onClick={() => setListCollapsed(v => !v)}
              title={listCollapsed ? '展开文章列表' : '收起文章列表'}
            />
          </div>

          {/* ── Article Detail（自适应剩余宽度）── */}
          <div className="flex-1 overflow-hidden min-w-0">
            <ArticleDetail
              article={selectedArticle}
              folders={folders}
              onToggleFavorite={toggleFavorite}
              onDelete={deleteArticle}
              onMoveArticle={moveArticle}
            />
          </div>

        </div>
      </div>

      <AddArticleModal
        isOpen={isAdding}
        url={addUrl}
        isLoading={isLoading}
        error={addError}
        previewArticle={previewArticle}
        folders={folders}
        onUrlChange={url => { setAddUrl(url); setAddError(''); }}
        onExtract={handleExtract}
        onSave={handleSave}
        onClose={() => {
          setIsAdding(false);
          setAddUrl('');
          setAddError('');
          setPreviewArticle(null);
        }}
      />
    </div>
  );
}

export default App;
