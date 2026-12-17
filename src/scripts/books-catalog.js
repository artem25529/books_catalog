import { appendPagination } from "@scripts/pagination";
import { callAPI, callAPIDebounced } from "@scripts/utils";
import heart from "@assets/heart.svg?raw";
import coverPlaceholderImg from "@assets/cover_placeholder.jpg";

const BOOKS_URL = "https://openlibrary.org/search.json";
const COVER_URL = "https://covers.openlibrary.org/b/id/#COVER_I-M.jpg";
const BOOK_FIELDS = "title,author_name,first_publish_year,cover_i";
const BOOKS_PER_PAGE = 20;

const booksCardsElem = document.querySelector(".books__cards");
const booksContentElem = document.querySelector(".books__content");

function initBooksCatalog() {
  document.querySelector(".favs__icon").insertAdjacentHTML("afterbegin", heart);

  const booksSearchFormElem = document.querySelector(".books-search-form");
  const booksSearchInputElem = document.querySelector(
    ".books-search-form__input",
  );

  booksSearchInputElem.addEventListener("input", (e) => {
    const query = e.target.value.trim();

    if (!query) return;

    fetchBooksDebounced({ q: query });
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

  // fetch(
  //   "https://openlibrary.org/search.json?q=harry%20potter&limit=10&fields=author_name,cover_i,title,first_publish_year",
  // )
  //   .then((resp) => resp.json())
  //   .then((json) => {
  //     const booksCards = document.querySelector(".books__cards");
  //     const booksFavorites = document.querySelector(".favs__list");

  //     json.docs.forEach((b, idx) => {
  //       if (idx < 3) {
  //         booksFavorites.insertAdjacentHTML(
  //           "beforeend",
  //           `
  //             <li class="fav">
  //               <img class="fav__img" src="https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg" alt="Cover of ${b.title}"/>

  //               <div class="fav__text">
  //                 <p class="fav__title">${b.title}</p>
  //                 <p class="fav__author">${b.author_name}</p>
  //                 <p class="fav__year">
  //                   <time datetime="${b.first_publish_year}">${b.first_publish_year}</time>
  //                 </p>
  //               </div>

  //               <div class="fav__icon">${heart}</div>
  //             </li>
  //           `,
  //         );
  //       }
  //       booksCards.insertAdjacentHTML(
  //         "beforeend",
  //         `
  //           <article class="card">
  //             <button type="button" class="card__fav-btn">${heart}</button>
  //             <img class="card__img" src="https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg" alt="Cover of ${b.title}"/>

  //             <div class="card__info">
  //               <h3 class="card__title">
  //                 <cite>${b.title}</cite>
  //               </h3>

  //               <p class="card__author">${b.author_name}</p>

  //               <p class="card__year">
  //                 <time datetime="${b.first_publish_year}">${b.first_publish_year}</time>
  //               </p>
  //             </div>
  //           </article>
  //         `,
  //       );
  //     });
  //   });
}

function fetchBooks(params) {
  callAPI(BOOKS_URL, params, {
    onLoading: (isLoading) =>
      booksContentElem.classList.toggle("loading", isLoading),
    onData: (data) => {
      populateBooks(data.docs);
      appendPagination(data, params);
    },
    onError: (err) => console.error("Error occured", err),
  });
}

function fetchBooksDebounced(params) {
  callAPIDebounced(BOOKS_URL, params, {
    onLoading: onBooksLoading,
    onData: (data) => {
      populateBooks(data.docs);
      appendPagination(data, params);
    },
    onError: (err) => console.error("Error occured", err),
  });
}

function populateBooks(books) {
  booksCardsElem.innerHTML = "";

  books.forEach((b) => {
    booksCardsElem.insertAdjacentHTML(
      "beforeend",
      `
        <article class="card">
          <button class="card__fav-btn" type="button">${heart}</button>

          <div class="card__img-wrapper">
            <img class="card__img" src="${coverPlaceholderImg}" alt="Cover of ${b.title}"/>
          </div>
          
          <div class="card__info">
            <h3 class="card__title">
              <cite>${b.title}</cite>
            </h3>

            <p class="card__author">${b.author_name}</p>
            
            <p class="card__year">
              <time datetime="${b.first_publish_year}">${b.first_publish_year}</time>
            </p>
          </div>
        </article>
      `,
    );

    if (b.cover_i) {
      fetchCover(
        b.cover_i,
        booksCardsElem.lastElementChild.querySelector(".card__img"),
      );
    }
  });
}

function onBooksLoading(isLoading) {
  const booksLoaderElem = booksContentElem.querySelector(".books__loader");

  if (isLoading) {
    if (!booksLoaderElem) {
      booksContentElem.insertAdjacentHTML(
        "beforeend",
        '<div class="books__loader"></div>',
      );
    }
  } else {
    booksLoaderElem?.remove?.();
  }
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

export { BOOKS_PER_PAGE };
export { initBooksCatalog, fetchBooks };
