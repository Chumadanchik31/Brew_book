const formatTime = seconds => `${Math.floor(seconds/60)} мин ${seconds%60 ? `${seconds%60} сек` : ""}`.trim();
export function renderRecipes(recipes, grid) {
  const fragment = document.createDocumentFragment();
  recipes.forEach(recipe => {
    const card = document.createElement("article");
    card.className = "recipe-card";
    const top = document.createElement("div"); top.className = "card-top";
    const tag = document.createElement("span"); tag.className = "method-tag"; tag.textContent = recipe.method;
    const favorite = document.createElement("button"); favorite.className = "favorite-button"; favorite.type = "button";
    favorite.dataset.action = "favorite"; favorite.dataset.id = recipe.id;
    favorite.textContent = recipe.favorite ? "★" : "☆"; favorite.setAttribute("aria-label", recipe.favorite ? "Убрать из избранного" : "В избранное");
    top.append(tag,favorite);
    const title = document.createElement("h3"); title.textContent = recipe.name;
    const bean = document.createElement("p"); bean.className = "bean-line"; bean.textContent = recipe.coffee || "Кофе не указан";
    const metrics = document.createElement("div"); metrics.className = "recipe-metrics";
    [["Кофе",`${recipe.coffeeGrams} г`],["Вода",`${recipe.waterMl} мл`],["Температура",`${recipe.temperature}°`]].forEach(([label,value]) => {
      const item = document.createElement("div"); item.className = "metric";
      const small = document.createElement("span"); small.textContent = label;
      const strong = document.createElement("strong"); strong.textContent = value;
      item.append(small,strong); metrics.append(item);
    });
    const bottom = document.createElement("div"); bottom.className = "card-bottom";
    const time = document.createElement("span"); time.className = "card-time"; time.textContent = `◷ ${formatTime(recipe.brewTime)}`;
    const actions = document.createElement("div"); actions.className = "card-actions";
    [["edit","Изменить"],["delete","Удалить"]].forEach(([action,label]) => {
      const button = document.createElement("button"); button.className = `text-button ${action==="delete"?"delete":""}`;
      button.type = "button"; button.dataset.action = action; button.dataset.id = recipe.id; button.textContent = label; actions.append(button);
    });
    bottom.append(time,actions); card.append(top,title,bean,metrics,bottom); fragment.append(card);
  });
  grid.replaceChildren(fragment);
}
export function renderProducts(products, container) {
  const fragment = document.createDocumentFragment();
  products.forEach(product => {
    const card = document.createElement("article"); card.className = "external-product";
    const title = document.createElement("h3"); title.textContent = product.name;
    const brand = document.createElement("p"); brand.textContent = `Бренд: ${product.brand}`;
    const code = document.createElement("code"); code.textContent = `Штрихкод: ${product.code}`;
    card.append(title,brand,code); fragment.append(card);
  });
  container.replaceChildren(fragment);
}
