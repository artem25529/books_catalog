import heart from "./assets/heart.svg?raw";

function initBooksCatalog() {
  document.querySelector(".favs__icon").insertAdjacentHTML("afterbegin", heart);

  fetch(
    "https://openlibrary.org/search.json?q=harry%20potter&limit=10&fields=author_name,cover_i,title,first_publish_year",
  )
    .then((resp) => resp.json())
    .then((json) => {
      const booksCards = document.querySelector(".books__cards");
      const booksFavorites = document.querySelector(".favs__list");

      json.docs.forEach((b, idx) => {
        if (idx < 3) {
          booksFavorites.insertAdjacentHTML(
            "beforeend",
            `
              <li class="fav">
                <img class="fav__img" src="https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg" alt="Cover of ${b.title}"/>

                <div class="fav__text">
                  <p class="fav__title">${b.title}</p>
                  <p class="fav__author">${b.author_name}</p>
                  <p class="fav__year">
                    <time datetime="${b.first_publish_year}">${b.first_publish_year}</time>
                  </p>
                </div>
                
                <div class="fav__icon">${heart}</div>
              </li>
            `,
          );
        }
        booksCards.insertAdjacentHTML(
          "beforeend",
          `
            <article class="card">
              <button type="button" class="card__fav-btn">${heart}</button>
              <img class="card__img" src="https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg" alt="Cover of ${b.title}"/>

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
      });
    });
}

export { initBooksCatalog };
