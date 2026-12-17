export type PaginationItem = number | "ellipsis";

export function getPaginationItems(
  currentPage: number,
  totalPages: number,
): PaginationItem[] {
  const pageCount = Number.isFinite(totalPages)
    ? Math.max(0, Math.floor(totalPages))
    : 0;
  if (pageCount === 0) return [];
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const requestedPage = Number.isFinite(currentPage)
    ? Math.floor(currentPage)
    : 1;
  const page = Math.min(Math.max(1, requestedPage), pageCount);
  let visiblePages: number[];

  if (page <= 2) {
    visiblePages = [1, 2, 3, 4, pageCount];
  } else if (page === pageCount) {
    visiblePages = [1, pageCount - 3, pageCount - 2, pageCount - 1, pageCount];
  } else {
    visiblePages = [1, page - 1, page, page + 1, pageCount];
  }

  const pages = [...new Set(visiblePages)].filter(
    (visiblePage) => visiblePage >= 1 && visiblePage <= pageCount,
  );
  const items: PaginationItem[] = [];

  pages.forEach((visiblePage, index) => {
    const previousPage = pages[index - 1];
    if (previousPage !== undefined && visiblePage - previousPage > 1) {
      items.push("ellipsis");
    }
    items.push(visiblePage);
  });

  return items;
}
