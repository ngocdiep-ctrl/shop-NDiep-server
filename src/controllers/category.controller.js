import { products } from "../data/products.js";

// GET /api/categories -> ["Hoa bó", "Hoa nhập khẩu", ...], mỗi tên một lần
export function listNames(req, res) {
  const names = new Set(products.map((p) => p.category));
  res.json(Array.from(names));
}
