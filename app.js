const $ = (id) => document.getElementById(id);
const num = (el) => parseFloat(String(el.value).replace(",", ".")) || 0;
const fmt = (v) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(v);

function toggleDirMode() {
  const mode = $("dirMode").value;
  $("dirGrossRow").style.display = mode === "gross" ? "" : "none";
  $("dirNetRow").style.display = mode === "net" ? "" : "none";
}

function calc() {
  // --- Входные ---
  const rateClient = num($("rateClient"));
  const wageGross = num($("wageGross"));
  const hours = Math.max(0, num($("hours")));

  const tyel = num($("tyel")) / 100;
  const sotu = num($("sotu")) / 100;
  const unemp = num($("unemp")) / 100;
  const accident = num($("accident")) / 100;
  const groupLife = num($("groupLife")) / 100;
  const cit = num($("cit")) / 100;

  // --- Работник (почасово) ---
  const employerRate = tyel + sotu + unemp + accident + groupLife;
  const contribHour = wageGross * employerRate;
  const costHour = wageGross + contribHour;

  const profitPreHour = rateClient - costHour; // ДО CIT (без директора)
  const citAmtHour = Math.max(0, profitPreHour * cit);
  const profitPostHour = profitPreHour - citAmtHour; // ПОСЛЕ CIT (без директора)

  // --- Почасовые выводы ---
  $("costHour").textContent = fmt(costHour);
  $("profitPre").textContent = fmt(profitPreHour);

  $("citAmt").textContent = fmt(citAmtHour);
  // Налог всегда нейтральным цветом (если у тебя был красный стиль):
  $("citAmt").style.color = "white";

  $("profitPost").textContent = fmt(profitPostHour);
  // Подсветка почасовой прибыли после VERO, если нужно:
  $("profitPost").classList.remove("positive", "negative");
  if (profitPostHour > 0) $("profitPost").classList.add("positive");
  else if (profitPostHour < 0) $("profitPost").classList.add("negative");

  // --- Без директора (месяц) ---
  const revenueMonth = rateClient * hours; // выручка
  const wageMonthNoDir = wageGross * hours; // зарплата
  const contribMonthNoDir = contribHour * hours; // взносы работодателя
  const preTaxMonth = profitPreHour * hours; // ПРИБЫЛЬ ДО CIT (без директора)
  const citMonthNoDir = Math.max(0, preTaxMonth * cit);
  const postTaxMonthNoDir = preTaxMonth - citMonthNoDir; // ПОСЛЕ CIT (без директора)

  // --- Вывод зелёного блока (без директора) ---
  $("revenueMonth").textContent = fmt(revenueMonth);
  $("wageMonthNoDir").textContent = fmt(wageMonthNoDir);
  $("contribMonthNoDir").textContent = fmt(contribMonthNoDir);
  $("profitPreMonthNoDir").textContent = fmt(preTaxMonth);
  const profitNoDirEl = $("profitMonthNoDir");
  profitNoDirEl.textContent = fmt(postTaxMonthNoDir);
  profitNoDirEl.classList.remove("positive", "negative");
  if (postTaxMonthNoDir > 0) profitNoDirEl.classList.add("positive");
  else if (postTaxMonthNoDir < 0) profitNoDirEl.classList.add("negative");

  // --- Директор ---
  const mode = $("dirMode").value;
  const dirEmpTyel = num($("dirEmpTyel")) / 100; // взнос работника (пенсия)
  const dirEmpUnemp = num($("dirEmpUnemp")) / 100; // взнос работника (безработица)
  const dirIncomeTax = num($("dirIncomeTax")) / 100; // подоходный (примерно)
  const employeeRates = dirEmpTyel + dirEmpUnemp + dirIncomeTax;

  let dirGross = 0,
    dirNet = 0;
  if (mode === "gross") {
    dirGross = num($("dirGross"));
    dirNet = dirGross * (1 - employeeRates);
  } else {
    dirNet = num($("dirNet"));
    const denom = 1 - employeeRates;
    dirGross = denom > 0 ? dirNet / denom : 0;
  }

  const dirEmployerContrib = dirGross * employerRate; // взносы работодателя за директора
  const dirCostCompany = dirGross + dirEmployerContrib; // полная стоимость директора для фирмы

  // --- С директором (месяц) ---
  const wageMonth = wageMonthNoDir; // такие же, как без директора
  const contribMonth = contribMonthNoDir; // такие же, как без директора

  const preTaxAfterDirector = preTaxMonth - dirCostCompany;
  const citMonth = Math.max(0, preTaxAfterDirector * cit);
  const postTaxMonth = preTaxAfterDirector - citMonth;

  // --- Вывод (месяц, с директором) ---
  $("wageMonth").textContent = fmt(wageMonth);
  $("contribMonth").textContent = fmt(contribMonth);
  $("dirGrossMonth").textContent = fmt(dirGross);
  $("dirNetMonth").textContent = fmt(dirNet);
  $("dirCostMonth").textContent = fmt(dirCostCompany);

  const profitMonthEl = $("profitMonth");
  profitMonthEl.textContent = fmt(postTaxMonth);
  profitMonthEl.classList.remove("positive", "negative");
  if (postTaxMonth > 0) profitMonthEl.classList.add("positive");
  else if (postTaxMonth < 0) profitMonthEl.classList.add("negative");
  const profitCard = $("profitMonthCard");
  if (profitCard) profitCard.classList.remove("good", "bad");
  if (postTaxMonth > 0) profitCard.classList.add("good");
  else if (postTaxMonth < 0) profitCard.classList.add("bad");
}

function init() {
  [
    "rateClient",
    "wageGross",
    "hours",
    "tyel",
    "sotu",
    "unemp",
    "accident",
    "groupLife",
    "cit",
    "dirMode",
    "dirGross",
    "dirNet",
    "dirEmpTyel",
    "dirEmpUnemp",
    "dirIncomeTax",
  ].forEach((id) => {
    $(id).addEventListener("input", () => {
      if (id === "dirMode") toggleDirMode();
      calc();
    });
  });
  toggleDirMode();
  calc();
}

document.addEventListener("DOMContentLoaded", init);
