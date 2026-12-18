import { BOOKS_PER_PAGE, fetchBooks } from "@scripts/books-catalog";

const LINKS_MAX = 7;

const paginationContainer = document.querySelector(".pagination");

function appendPagination(data, params) {
  paginationContainer.innerHTML = "";

  console.log("pagination", params.page);

  if (data.numFound > BOOKS_PER_PAGE) {
    createPageNumbers(data.numFound, params.page).forEach((p) => {
      if (typeof p === "number") {
        paginationContainer.insertAdjacentHTML(
          "beforeend",
          `
            <button class="pagination__btn" type="button" data-page="${p}">${p}</button>  
          `,
        );
      } else {
        paginationContainer.insertAdjacentHTML(
          "beforeend",
          `
            <span class="pagination__fill">${p}</span>  
          `,
        );
      }
    });
  }

  [...paginationContainer.children]
    .filter((c) => c.classList.contains("pagination__btn"))
    .forEach((b) => {
      if (b.dataset.page == params.page) {
        b.classList.add("pagination__btn--active");
      } else {
        b.addEventListener("click", () => {
          fetchBooks({ ...params, page: b.dataset.page });
        });
      }
    });
}

function createPageNumbers(numFound, currPage) {
  const total = Number(numFound) || 0;
  const current = Number(currPage) || 1;

  const pagesAmount = Math.ceil(total / BOOKS_PER_PAGE);
  if (pagesAmount <= 0) return [];

  if (pagesAmount <= LINKS_MAX) {
    return Array.from({ length: pagesAmount }, (_, i) => i + 1);
  }

  const step = Math.floor((LINKS_MAX - 4) / 2);
  let start = Math.max(2, current - step);
  let end = Math.min(pagesAmount - 1, current + step);

  if (current - step <= 2) {
    start = 2;
    end = LINKS_MAX - 2;
  } else if (current + step >= pagesAmount - 1) {
    start = pagesAmount - (LINKS_MAX - 3);
    end = pagesAmount - 1;
  }

  const pages = [1];

  if (start > 2) {
    pages.push("...");
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < pagesAmount - 1) {
    pages.push("...");
  }

  pages.push(pagesAmount);

  return pages;
}

export { appendPagination };
