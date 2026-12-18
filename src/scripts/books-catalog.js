import { appendPagination } from "@scripts/pagination";
import { callAPI, callAPIDebounced } from "@scripts/utils";
import {
  getFavoriteBooks,
  toggleFavoriteBook,
  createFavBookElem,
  toggleFavoriteBookInFavSection,
} from "@scripts/favorites";
import { initTheme } from "@scripts/theme";
import coverPlaceholderImg from "@assets/cover_placeholder.jpg";

import heart from "@assets/heart.svg?raw";
import book from "@assets/book.svg?raw";
import search from "@assets/search.svg?raw";
import circle from "@assets/circle.svg?raw";

const BOOKS_URL = "https://openlibrary.org/search.json";
const COVER_URL = "https://covers.openlibrary.org/b/id/#COVER_I-M.jpg";
const BOOK_FIELDS = "key,title,author_name,first_publish_year,cover_i";
const BOOKS_PER_PAGE = 10;

const booksCardsElem = document.querySelector(".books__cards");
const booksContentElem = document.querySelector(".books__content");
const favBooksListElem = document.querySelector(".favs__list");

function initBooksCatalog() {
  insertIcons();
  initTheme();

  const booksSearchFormElem = document.querySelector(".books-search-form");
  const booksSearchInputElem = document.querySelector(
    ".books-search-form__input",
  );

  const debouncedSearchHandler = fetchBooksDebounced();

  booksSearchInputElem.addEventListener("input", (e) => {
    const query = e.target.value.trim();

    if (!query) return;

    debouncedSearchHandler({ q: query, limit: BOOKS_PER_PAGE, page: 1 });
  });

  booksSearchFormElem.addEventListener("submit", (e) => {
    e.preventDefault();

    const query = booksSearchInputElem.value.trim();

    if (!query) return;

    fetchBooks({ q: query, limit: BOOKS_PER_PAGE, page: 1 });
  });

  const trendingBooksParams = {
    q: "trending_z_score:{0 TO *]",
    sort: "trending",
    fields: BOOK_FIELDS,
    limit: BOOKS_PER_PAGE,
    page: 1,
  };

  fetchBooks(trendingBooksParams);

  const favBooks = getFavoriteBooks();

  if (favBooks.length) {
    const favBooksParams = {
      q: `key:(${favBooks.join(" OR ")})`,
      fields: BOOK_FIELDS,
    };

    fetchBooks(favBooksParams, true);
  }
}

function fetchBooks(params, isFav = false) {
  callAPI(BOOKS_URL, params, {
    onLoading: (isLoading) => {
      if (isFav) {
        favBooksListElem.classList.toggle("loading", isLoading);
      } else {
        booksContentElem.classList.toggle("loading", isLoading);
      }
    },
    onData: (data) => {
      populateBooks(data.docs, isFav);

      if (!isFav) {
        appendPagination(data, params);
      }
    },
    onError: (err) => console.error("Error occured", err),
  });
}

function fetchBooksDebounced() {
  return callAPIDebounced(BOOKS_URL, {
    onLoading: (isLoading) =>
      booksContentElem.classList.toggle("loading", isLoading),
    onData: (data, params) => {
      populateBooks(data.docs);
      appendPagination(data, params);
    },
    onError: (err) => console.error("Error occured", err),
  });
}

function populateBooks(books, isFav = false) {
  if (isFav) {
    books.forEach((b) => {
      const favBookElem = createFavBookElem(null, b);

      if (b.cover_i) {
        fetchCover(b.cover_i, favBookElem.querySelector(".fav__img"));
      }

      favBookElem
        .querySelector(".fav__icon")
        .addEventListener("click", () =>
          toggleFavoriteBookInFavSection(favBookElem),
        );

      favBooksListElem.append(favBookElem);
    });
  } else {
    booksCardsElem.innerHTML = "";

    books.forEach((b) => {
      const cardElem = createBookCardElem(b);

      if (b.cover_i) {
        fetchCover(b.cover_i, cardElem.querySelector(".card__img"));
      }

      cardElem
        .querySelector(".card__fav-btn")
        .addEventListener("click", () => toggleFavoriteElem(cardElem, b));

      booksCardsElem.append(cardElem);
    });
  }
}

function createBookCardElem(b) {
  const favBooks = getFavoriteBooks();

  const cardElem = document.createElement("article");
  cardElem.dataset.key = b.key;
  cardElem.classList.add("card");
  cardElem.classList.toggle("card--favorite", favBooks.includes(b.key));

  cardElem.innerHTML = `
    <button class="card__fav-btn" type="button">${heart}</button>

    <div class="card__img-wrapper">
      <img class="card__img" src="${coverPlaceholderImg}" alt="Cover of ${b.title}"/>
    </div>
    
    <div class="card__info">
      <h3 class="card__title overflow-ellipsis">
        <cite>${b.title}</cite>
      </h3>

      <p class="card__author overflow-ellipsis">${b.author_name}</p>
      
      <p class="card__year overflow-ellipsis">
        <time datetime="${b.first_publish_year}">${b.first_publish_year}</time>
      </p>
    </div>`;

  return cardElem;
}

function fetchCover(coverI, coverElem) {
  callAPI(
    COVER_URL.replace("#COVER_I", coverI),
    undefined,
    {
      onLoading: (isLoading) => {
        coverElem.parentElement.classList.toggle("loading", isLoading);
      },
      onData: (blob) => {
        coverElem.src = URL.createObjectURL(blob);
      },
      onError: (err) => console.error("Error occured", err),
    },
    true,
  );
}

function toggleFavoriteElem(cardElem, doc) {
  cardElem.classList.toggle("card--favorite");

  toggleFavoriteBook(cardElem, doc);
}

function insertIcons() {
  document.querySelector(".brand__logo").innerHTML = book;
  document.querySelector(".favs__icon").innerHTML = heart;
  document.querySelector(".books-search-form__icon").innerHTML = search;
  document.querySelector(".theme-toggler").innerHTML = circle;
}

export { BOOKS_PER_PAGE };
export { initBooksCatalog, fetchBooks };
