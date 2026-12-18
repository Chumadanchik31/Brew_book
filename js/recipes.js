export function validateRecipe(recipe) {
  if (!recipe.name || recipe.name.trim().length < 2) return "Название должно содержать минимум 2 символа.";
  if (!recipe.method) return "Выберите метод приготовления.";
  if (!Number.isFinite(recipe.coffeeGrams) || recipe.coffeeGrams < 1 || recipe.coffeeGrams > 100) return "Количество кофе должно быть от 1 до 100 г.";
  if (!Number.isFinite(recipe.waterMl) || recipe.waterMl < 20 || recipe.waterMl > 2000) return "Объём воды должен быть от 20 до 2000 мл.";
  if (!Number.isFinite(recipe.temperature) || recipe.temperature < 60 || recipe.temperature > 100) return "Температура должна быть от 60 до 100 °C.";
  if (!Number.isFinite(recipe.brewTime) || recipe.brewTime < 10 || recipe.brewTime > 1800) return "Время заваривания должно быть от 10 до 1800 секунд.";
  return "";
}
export function filterAndSortRecipes(recipes, {query, method, favorites, sort}) {
  const normalized = query.trim().toLocaleLowerCase("ru");
  const result = recipes.filter(recipe => {
    const haystack = `${recipe.name} ${recipe.coffee} ${recipe.notes}`.toLocaleLowerCase("ru");
    return (!normalized || haystack.includes(normalized)) &&
      (method === "all" || recipe.method === method) &&
      (favorites !== "favorites" || recipe.favorite);
  });
  if (sort === "name") result.sort((a,b) => a.name.localeCompare(b.name,"ru"));
  if (sort === "time") result.sort((a,b) => a.brewTime - b.brewTime);
  if (sort === "newest") result.sort((a,b) => b.createdAt - a.createdAt);
  return result;
}
