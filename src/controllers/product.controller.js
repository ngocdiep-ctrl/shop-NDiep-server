import { products, generateId } from "../data/products.js";

const INVALID = "Thiếu name, category hoặc price không hợp lệ";
const isNonNegative = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0;
const isValid = ({ name, price, category, stock }) =>
  typeof name === "string" && name.trim() !== "" &&
  typeof category === "string" && category.trim() !== "" &&
  isNonNegative(price) && isNonNegative(stock);

const findIndex = (req) => products.findIndex((p) => p.id === Number(req.params.id));
const notFound = (res) => res.status(404).json({ message: "Không tìm thấy sản phẩm" });

// GET /api/products?keyword=hồng&category=Hoa bó
export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  const kw = String(keyword).toLowerCase();
  const result = products.filter(
    (p) => p.name.toLowerCase().includes(kw) && (!category || p.category === category)
  );
  res.json(result);
}

// GET /api/products/:id
export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return notFound(res);
  res.json(product);
}

// POST /api/products
export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body ?? {};
  if (!isValid({ name, price, category, stock })) {
    return res.status(400).json({ message: INVALID });
  }
  const product = { id: generateId(), name: name.trim(), price, category: category.trim(), stock };
  products.push(product);
  res.status(201).json(product); // 201 Created
}

// PUT /api/products/:id (BTVN 3: kiểm tra hợp lệ giống create, chặn price âm)
export function update(req, res) {
  const index = findIndex(req);
  if (index === -1) return notFound(res);
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: INVALID });
  }
  const candidate = { ...products[index], ...body, id: products[index].id };
  if (!isValid(candidate)) return res.status(400).json({ message: INVALID });
  products[index] = candidate;
  res.json(candidate);
}

// PATCH /api/products/:id/stock (BTVN 1: chỉ nhận { "stock": số }, trả 400 nếu âm)
export function updateStock(req, res) {
  const index = findIndex(req);
  if (index === -1) return notFound(res);
  const body = req.body ?? {};
  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== "stock" || !isNonNegative(body.stock)) {
    return res.status(400).json({ message: 'Chỉ nhận { "stock": số } và stock không được âm' });
  }
  products[index] = { ...products[index], stock: body.stock };
  res.json(products[index]);
}

// DELETE /api/products/:id
export function remove(req, res) {
  const index = findIndex(req);
  if (index === -1) return notFound(res);
  products.splice(index, 1);
  res.status(204).end(); // 204 No Content
}
