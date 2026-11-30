export default function Pagination({
  currentPage,
  totalPages,
  hasNext,
  onPageChange,
}) {
  return (
    <div className="pagination">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        ← Sebelumnya
      </button>
      <span>
        Halaman <strong>{currentPage}</strong> dari {totalPages}
      </span>
      <button
        type="button"
        disabled={!hasNext}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Berikutnya →
      </button>
    </div>
  );
}
