import {starterRecipes, methods} from "./data.js";
import {loadRecipes, saveRecipes} from "./storage.js";
import {validateRecipe, filterAndSortRecipes} from "./recipes.js";
import {renderRecipes, renderProducts} from "./ui.js";
import {searchCoffeeProducts} from "./api.js";

const $ = selector => document.querySelector(selector);
const state = {recipes: loadRecipes(starterRecipes), apiController: null};
const dialog = $("#recipeDialog"), form = $("#recipeForm"), toast = $("#toast");
const grid = $("#recipeGrid"), empty = $("#emptyRecipes");
let toastTimer;

function notify(message) {
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}
function persist() {
  if (!saveRecipes(state.recipes)) notify("Не удалось сохранить данные. Проверьте свободное место браузера.");
}
function updateStats() {
  $("#totalCount").textContent = state.recipes.length;
  $("#methodCount").textContent = new Set(state.recipes.map(item => item.method)).size;
  $("#favoriteCount").textContent = state.recipes.filter(item => item.favorite).length;
}
function updateCatalog() {
  const visible = filterAndSortRecipes(state.recipes, {
    query: $("#recipeSearch").value,
    method: $("#methodFilter").value,
    favorites: $("#favoriteFilter").value,
    sort: $("#sortOrder").value
  });
  renderRecipes(visible, grid);
  $("#visibleCount").textContent = `${visible.length} из ${state.recipes.length}`;
  empty.hidden = visible.length > 0;
  updateStats();
}
function resetForm() { form.reset(); $("#recipeId").value = ""; $("#formError").textContent = ""; $("#dialogTitle").textContent = "Новый рецепт"; }
function openCreate() { resetForm(); dialog.showModal(); }
function openEdit(id) {
  const recipe = state.recipes.find(item => item.id === id); if (!recipe) return;
  resetForm(); $("#dialogTitle").textContent = "Редактировать рецепт"; $("#recipeId").value = recipe.id;
  $("#recipeName").value = recipe.name; $("#recipeMethod").value = recipe.method;
  $("#coffeeName").value = recipe.coffee; $("#coffeeGrams").value = recipe.coffeeGrams;
  $("#waterMl").value = recipe.waterMl; $("#temperature").value = recipe.temperature;
  $("#brewTime").value = recipe.brewTime; $("#pourPlan").value = recipe.pourPlan; $("#notes").value = recipe.notes;
  dialog.showModal();
}
function readForm() {
  return {
    id: $("#recipeId").value || crypto.randomUUID(),
    name: $("#recipeName").value.trim(), method: $("#recipeMethod").value,
    coffee: $("#coffeeName").value.trim(),
    coffeeGrams: Number($("#coffeeGrams").value), waterMl: Number($("#waterMl").value),
    temperature: Number($("#temperature").value), brewTime: Number($("#brewTime").value),
    pourPlan: $("#pourPlan").value.trim(), notes: $("#notes").value.trim(),
    favorite: state.recipes.find(item => item.id === $("#recipeId").value)?.favorite || false,
    createdAt: state.recipes.find(item => item.id === $("#recipeId").value)?.createdAt || Date.now()
  };
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const recipe = readForm(), error = validateRecipe(recipe);
  if (error) { $("#formError").textContent = error; return; }
  const index = state.recipes.findIndex(item => item.id === recipe.id);
  if (index >= 0) state.recipes[index] = recipe; else state.recipes.unshift(recipe);
  persist(); updateCatalog(); dialog.close(); notify(index >= 0 ? "Рецепт обновлён" : "Рецепт добавлен");
});
grid.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]"); if (!button) return;
  const {action,id} = button.dataset;
  if (action === "edit") openEdit(id);
  if (action === "delete" && confirm("Удалить этот рецепт?")) {
    state.recipes = state.recipes.filter(item => item.id !== id); persist(); updateCatalog(); notify("Рецепт удалён");
  }
  if (action === "favorite") {
    const recipe = state.recipes.find(item => item.id === id);
    if (recipe) recipe.favorite = !recipe.favorite;
    persist(); updateCatalog();
  }
});
$("#openCreate").addEventListener("click", openCreate);
$("#emptyCreate").addEventListener("click", openCreate);
$("#closeDialog").addEventListener("click", () => dialog.close());
$("#cancelDialog").addEventListener("click", () => dialog.close());
["#recipeSearch","#methodFilter","#sortOrder","#favoriteFilter"].forEach(selector => {
  $(selector).addEventListener(selector === "#recipeSearch" ? "input" : "change", updateCatalog);
});
methods.forEach(method => { const option = document.createElement("option"); option.value = method; option.textContent = method; $("#methodFilter").append(option); });

document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => {
  const discover = button.dataset.view === "discover";
  $("#recipesView").hidden = discover; $("#discoverView").hidden = !discover;
  document.querySelectorAll(".nav-link").forEach(item => item.classList.toggle("active", item === button));
  $("#pageTitle").textContent = discover ? "Найти кофе" : "Мои рецепты";
}));
$("#productSearchForm").addEventListener("submit", async event => {
  event.preventDefault();
  const query = $("#productSearch").value.trim();
  const status = $("#apiStatus");
  if (query.length < 2) { status.textContent = "Введите минимум два символа."; return; }
  if (state.apiController) state.apiController.abort();
  state.apiController = new AbortController();
  status.textContent = "Загружаем данные из Open Food Facts…";
  $("#productResults").replaceChildren();
  try {
    const products = await searchCoffeeProducts(query, state.apiController.signal);
    renderProducts(products, $("#productResults"));
    status.textContent = products.length ? `Найдено продуктов: ${products.length}. Источник: Open Food Facts.` : "По этому запросу ничего не найдено.";
  } catch (error) {
    if (error.name === "AbortError") return;
    console.error(error); status.textContent = "Не удалось загрузить каталог. Проверьте подключение и попробуйте ещё раз.";
  }
});

updateCatalog();
