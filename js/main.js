/* =========================================================
   POPVIRKET – FORSIDE
   1. Mobilmenu (åbn/luk)
   2. Ydelser (skift beskrivelse ved klik)
   3. Hero-video (stop ved "reducér bevægelse")
   4. Menufarve over mørke områder
   5. Partnere (navnene skifter)
   6. Blød scroll (Lenis)
   ========================================================= */


/* ---------- 1. Mobilmenu ---------- */
const menuKnap = document.querySelector(".menu-knap");
const nav = document.querySelector(".nav");

function lukMenu() {
  nav.classList.remove("er-aaben");
  document.body.classList.remove("menu-aaben"); // siden kan scrolles igen
  menuKnap.setAttribute("aria-expanded", "false");
  menuKnap.setAttribute("aria-label", "Åbn menu");
}

menuKnap.addEventListener("click", function () {
  // Er menuen åben lige nu?
  const erAaben = menuKnap.getAttribute("aria-expanded") === "true";

  if (erAaben) {
    lukMenu();
  } else {
    nav.classList.add("er-aaben");
    document.body.classList.add("menu-aaben"); // låser scroll bag menuen
    menuKnap.setAttribute("aria-expanded", "true");
    menuKnap.setAttribute("aria-label", "Luk menu");
  }
});

// Escape-tasten lukker menuen og sender fokus tilbage til knappen
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && nav.classList.contains("er-aaben")) {
    lukMenu();
    menuKnap.focus();
  }
});

// Hvis vinduet bliver bredt nok til desktop-menuen, lukkes mobilmenuen
const desktopSkaerm = window.matchMedia("(min-width: 1024px)");
desktopSkaerm.addEventListener("change", function () {
  if (desktopSkaerm.matches) {
    lukMenu();
  }
});


/* ---------- 2. Ydelser ---------- */
const ydelsesKnapper = document.querySelectorAll(".ydelse");
const ydelseTekst = document.querySelector(".ydelse-tekst");

ydelsesKnapper.forEach(function (knap) {
  knap.addEventListener("click", function () {
    // Fjern "aktiv" fra alle knapper ...
    ydelsesKnapper.forEach(function (andenKnap) {
      andenKnap.classList.remove("er-aktiv");
      andenKnap.setAttribute("aria-pressed", "false");
    });

    // ... og sæt den på den knap, der blev klikket på
    knap.classList.add("er-aktiv");
    knap.setAttribute("aria-pressed", "true");

    // Vis knappens beskrivelse (gemt i data-beskrivelse i HTML'en)
    ydelseTekst.textContent = knap.dataset.beskrivelse;
  });
});


/* ---------- 3. Hero-video ---------- */
// Hvis brugeren har slået animationer fra, stopper vi videoen (posterbilledet vises)
const heroVideo = document.querySelector(".hero-video");
const reducerBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroVideo && reducerBevaegelse) {
  heroVideo.pause();
  heroVideo.removeAttribute("autoplay");
} else if (heroVideo) {
  // Nogle browsere (fx Safari i strømsparetilstand) starter ikke autoplay af sig selv.
  // play() forsøger at starte den; lykkes det ikke, vises bare posterbilledet.
  heroVideo.play().catch(function () {});
}


/* ---------- 4. Menufarve over mørke områder ---------- */
// Menuen er gennemsigtig. Derfor tjekker vi for hvert menupunkt, hvad der
// ligger lige bag det. Har elementet bagved (eller en forælder) attributten
// data-moerk, får menupunktet klassen .er-moerk, og CSS'en gør teksten lys.
const header = document.querySelector(".header");
const menuPunkter = document.querySelectorAll(".nav-links a, .sprog, .menu-knap");

function tjekBaggrund() {
  menuPunkter.forEach(function (punkt) {
    // Midten af menupunktet
    const boks = punkt.getBoundingClientRect();
    const x = boks.left + boks.width / 2;
    const y = boks.top + boks.height / 2;

    // elementsFromPoint giver alle elementer på punktet, det øverste først.
    // Vi springer headerens egne elementer over og tager det første bagved.
    const elementer = document.elementsFromPoint(x, y);
    const bagved = elementer.find(function (element) {
      return !header.contains(element);
    });

    const erMoerk = bagved !== undefined && bagved.closest("[data-moerk]") !== null;
    punkt.classList.toggle("er-moerk", erMoerk);
  });
}

// Tjek ved scroll, når vinduet ændrer størrelse, og én gang når siden loader
window.addEventListener("scroll", tjekBaggrund, { passive: true });
window.addEventListener("resize", tjekBaggrund);
tjekBaggrund();


/* ---------- 5. Partnere: navnene skifter ---------- */
const partnerSektion = document.querySelector(".partnere");
const partnerNavne = document.querySelectorAll(".partner-navn");
const partnerTempo = 1500; // millisekunder mellem hvert skift
let aktivPartner = 0;      // nummeret på det navn, der vises nu
let partnerPause = false;

// Lange navne (fx "Danish Songwriting Academy") kan ikke være på én linje i
// fuld størrelse. Så gør vi skriften mindre, præcis så navnet fylder bredden.
function tilpasPartner(navn) {
  navn.style.fontSize = ""; // start fra størrelsen i CSS'en
  const plads = navn.parentElement.clientWidth;
  const bredde = navn.scrollWidth;

  if (bredde > plads) {
    const stoerrelse = parseFloat(getComputedStyle(navn).fontSize);
    navn.style.fontSize = (stoerrelse * plads / bredde) * 0.98 + "px";
  }
}

function visNaestePartner() {
  if (partnerPause) {
    return;
  }
  partnerNavne[aktivPartner].classList.remove("er-aktiv");
  // % (modulo) får tælleren til at starte forfra efter det sidste navn
  aktivPartner = (aktivPartner + 1) % partnerNavne.length;
  partnerNavne[aktivPartner].classList.add("er-aktiv");
  tilpasPartner(partnerNavne[aktivPartner]);
}

// Skiftet går på pause, når musen er over sektionen, så man kan nå at læse
partnerSektion.addEventListener("mouseenter", function () {
  partnerPause = true;
});
partnerSektion.addEventListener("mouseleave", function () {
  partnerPause = false;
});

tilpasPartner(partnerNavne[aktivPartner]);
window.addEventListener("resize", function () {
  tilpasPartner(partnerNavne[aktivPartner]);
});

// Har brugeren bedt om mindre bevægelse, står det første navn bare stille
if (!reducerBevaegelse) {
  setInterval(visNaestePartner, partnerTempo);
}


/* ---------- 6. Blød scroll (Lenis) ---------- */
// Lenis gør scroll med mus og trackpad blødere. På mobil bruges telefonens
// egen scroll. Lenis slår selv effekten fra ved "reducér bevægelse".
// anchors: true gør, at links til #id også glider blødt (fx "Spring til indhold").
if (typeof Lenis !== "undefined") {
  new Lenis({
    autoRaf: true,
    anchors: true
  });
}
