const STORAGE_KEY = "brewbook_recipes_v1";
export function loadRecipes(fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidRecipe)) throw new Error("Некорректная структура сохранённых рецептов");
    return parsed;
  } catch (error) {
    console.error("Не удалось загрузить рецепты:", error);
    return fallback;
  }
}
export function saveRecipes(recipes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
    return true;
  } catch (error) {
    console.error("Не удалось сохранить рецепты:", error);
    return false;
  }
}
function isValidRecipe(item) {
  return item && typeof item === "object" &&
    typeof item.id === "string" && typeof item.name === "string" &&
    typeof item.method === "string" && Number.isFinite(item.coffeeGrams) &&
    Number.isFinite(item.waterMl) && Number.isFinite(item.temperature) &&
    Number.isFinite(item.brewTime) && typeof item.favorite === "boolean";
}
