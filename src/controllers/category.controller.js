import { products } from "../data/products.js";

// GET /api/categories (BTVN 2: danh sách tên danh mục không trùng)
export function getAll(req, res) {
  res.json([...new Set(products.map((p) => p.category))]);
}
