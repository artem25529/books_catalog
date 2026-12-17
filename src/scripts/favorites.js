import heart from "@assets/heart.svg?raw";

const FAVORITE_BOOKS_KEY = "fav-books";

const favBooksListElem = document.querySelector(".favs__list");

function getFavoriteBooks() {
  const favoriteBooksStr = localStorage.getItem(FAVORITE_BOOKS_KEY);

  return favoriteBooksStr ? favoriteBooksStr.split(",") : [];
}

function toggleFavoriteBook(cardElem, doc) {
  toggleKey(doc.key);

  const favBookElem = favBooksListElem.querySelector(`[data-key="${doc.key}"]`);

  if (favBookElem) {
    favBookElem.remove();
  } else {
    favBooksListElem.append(createFavBookElem(cardElem, doc));
  }
}

function toggleKey(key) {
  const favoriteBooks = getFavoriteBooks();
  let res = favoriteBooks;

  if (favoriteBooks.includes(key)) {
    res = favoriteBooks.filter((k) => k !== key);
  } else {
    favoriteBooks.push(key);
  }

  localStorage.setItem(FAVORITE_BOOKS_KEY, res);
}

function createFavBookElem(cardElem, doc) {
  const favBookElem = document.createElement("li");
  favBookElem.dataset.key = doc.key;
  favBookElem.classList.add("fav");

  const coverSrc = cardElem.querySelector(".card__img").src;

  favBookElem.innerHTML = `
    <img class="fav__img" src="${coverSrc}" alt="Cover of ${doc.title}"/>

    <div class="fav__text">
      <p class="fav__title">${doc.title}</p>
      <p class="fav__author">${doc.author_name}</p>
      <p class="fav__year">
        <time datetime="${doc.first_publish_year}">${doc.first_publish_year}</time>
      </p>
    </div>

    <div class="fav__icon">${heart}</div>`;

  return favBookElem;
}

export { getFavoriteBooks, toggleFavoriteBook };
