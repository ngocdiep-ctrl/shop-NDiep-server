import { products, generateId } from "../data/products.js";

// số hợp lệ cho giá / tồn kho: là number, hữu hạn, không âm
const soKhongAm = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;

// Dùng chung cho POST và PUT
function hoaHopLe(p) {
  const coTen = typeof p.name === "string" && p.name.trim().length > 0;
  const coLoai = typeof p.category === "string" && p.category.trim().length > 0;
  return coTen && coLoai && soKhongAm(p.price) && soKhongAm(p.stock);
}

const timViTri = (id) => products.findIndex((p) => p.id === Number(id));

// GET /api/products?keyword=hồng&category=Hoa bó
export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  const kw = keyword.toLowerCase();
  const result = products.filter(
    (p) => p.name.toLowerCase().includes(kw) && (!category || p.category === category)
  );
  res.json(result);
}

// GET /api/products/:id
export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(product);
}

// POST /api/products
export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body ?? {};
  if (!hoaHopLe({ name, price, category, stock })) {
    return res.status(400).json({ message: "Thiếu name, category hoặc price không hợp lệ" });
  }
  const product = { id: generateId(), name, price, category, stock };
  products.push(product);
  res.status(201).json(product); // 201 Created
}

// PUT /api/products/:id – trộn dữ liệu mới vào bản cũ rồi kiểm tra như lúc tạo
export function update(req, res) {
  const index = timViTri(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  const banMoi = { ...products[index], ...req.body, id: products[index].id };
  if (!hoaHopLe(banMoi)) {
    return res.status(400).json({ message: "Tên, danh mục không được trống; giá và tồn kho phải là số >= 0" });
  }
  products[index] = banMoi;
  res.json(banMoi);
}

// PATCH /api/products/:id/stock – body đúng một khóa "stock"
export function setStock(req, res) {
  const index = timViTri(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  const body = req.body ?? {};
  const chiCoStock = Object.keys(body).join() === "stock";
  if (!chiCoStock || !Number.isInteger(body.stock) || body.stock < 0) {
    return res.status(400).json({ message: "Body chỉ gồm stock là số nguyên từ 0 trở lên" });
  }
  products[index].stock = body.stock;
  res.json(products[index]);
}

// DELETE /api/products/:id
export function remove(req, res) {
  const index = timViTri(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  products.splice(index, 1);
  res.status(204).end(); // 204 No Content
}
