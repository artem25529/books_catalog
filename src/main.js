import "@styles/style.css";
import { initBooksCatalog } from "@scripts/books-catalog";
import book from "@assets/book.svg?raw";

document.querySelector("#app").insertAdjacentHTML(
  "afterbegin",
  `
    <header class="header">
      <div class="header__content">
        <a class="brand" href="/">
          <div class="brand__logo">
            ${book}
          </div>
        
          <div class="brand__text">
            <p class="brand__title">The Library</p>
            <p class="brand__tagline">Discover your next favorite book</p>
          </div>
        </a>
      </div>
    </header>
  `,
);

initBooksCatalog();
