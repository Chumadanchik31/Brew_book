const API_BASE = "https://world.openfoodfacts.org/cgi/search.pl";
export async function searchCoffeeProducts(query, signal) {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: "1",
    action: "process",
    json: "1",
    page_size: "8",
    fields: "product_name,brands,categories_tags,code"
  });
  const response = await fetch(`${API_BASE}?${params}`, {
    signal,
    headers: {"Accept":"application/json"}
  });
  if (!response.ok) throw new Error(`Сервис ответил с кодом ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.products)) throw new Error("Сервис вернул данные в неожиданном формате");
  return data.products
    .filter(item => item.product_name && item.product_name.trim())
    .map(item => ({
      name: item.product_name.trim(),
      brand: item.brands || "Бренд не указан",
      code: item.code || "—"
    }));
}
