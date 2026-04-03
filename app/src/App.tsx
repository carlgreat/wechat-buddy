import { Sidebar } from '@/sections/Sidebar';
import { ArticleList } from '@/sections/ArticleList';
import { ArticleDetail } from '@/sections/ArticleDetail';
import { AddArticleModal } from '@/sections/AddArticleModal';
import { useArticles } from '@/hooks/useArticles';

function App() {
  const {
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
    articles,
  } = useArticles();

  const filterLabel = filterType === 'all'
    ? '全部'
    : filterType === 'favorites'
    ? '收藏'
    : (folders.find(f => f.id === selectedFolder)?.name || '文件夹');

  return (
    <div className="w-screen h-screen bg-[#f0f0f0] flex items-center justify-center overflow-hidden">
      {/* Main layout */}
      <div className="w-full h-full bg-white flex flex-col overflow-hidden shadow-2xl">

        <div className="flex flex-1 overflow-hidden pt-0">
          {/* Left sidebar */}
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
          />

          {/* Middle: article list */}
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

          {/* Right: detail */}
          <ArticleDetail
            article={selectedArticle}
            folders={folders}
            onToggleFavorite={toggleFavorite}
            onDelete={deleteArticle}
            onMoveArticle={moveArticle}
          />
        </div>
      </div>

      {/* Add Article Modal */}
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
