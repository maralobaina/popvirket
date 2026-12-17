// Mobilmenu: åbner og lukker menuen, når man trykker på knappen
const menuKnap = document.querySelector(".menu-toggle");
const menu = document.querySelector(".main-nav");

menuKnap.addEventListener("click", () => {
  menu.classList.toggle("open");
  const erAaben = menu.classList.contains("open");
  menuKnap.setAttribute("aria-expanded", erAaben);
});
