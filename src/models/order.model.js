import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";
import { returnItemsToStock } from "../services/inventory.service.js";

// Giỏ có thể gửi một mẫu hoa ở 2 dòng -> cộng dồn thành 1 dòng trước khi kiểm kho
function gopSoLuong(items) {
  const gop = new Map();
  for (const { productId, quantity } of items) {
    gop.set(productId, (gop.get(productId) ?? 0) + quantity);
  }
  return gop;
}

// Tạo đơn hàng trong một TRANSACTION: hoặc tất cả thành công, hoặc không có gì thay đổi
export async function create({ customerName, phone, address, items, userId = null }) {
  const canMua = gopSoLuong(items);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Khóa tất cả dòng cần mua bằng một câu, theo id tăng dần -> các đơn song song khóa cùng thứ tự, không deadlock
    const [rows] = await conn.query(
      "SELECT id, name, price, stock FROM products WHERE id IN (?) ORDER BY id FOR UPDATE",
      [[...canMua.keys()]]
    );
    const kho = new Map(rows.map((r) => [r.id, r]));

    let total = 0;
    for (const [productId, quantity] of canMua) {
      const product = kho.get(productId);
      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }
      total += product.price * quantity; // giá lấy từ CSDL, không tin giá client gửi lên
    }

    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total]
    );
    const orderId = result.insertId;

    const dongHang = [...canMua].map(([pid, qty]) => [orderId, pid, qty, kho.get(pid).price]);
    await conn.query("INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ?", [dongHang]);
    for (const [pid, qty] of canMua) {
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [qty, pid]);
    }

    await conn.commit();
    return findById(orderId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function findById(id) {
  const [orders] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders WHERE id = ?`,
    [id]
  );
  const order = orders[0];
  if (!order) return undefined;

  const [items] = await pool.query(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id]
  );
  return { ...order, items };
}

export async function findByUser(userId) {
  const [rows] = await pool.query(
    `SELECT id, total, status, created_at AS createdAt
     FROM orders WHERE user_id = ? ORDER BY id DESC`,
    [userId]
  );
  return rows;
}

// Danh sách đơn cho người quản lý, mới nhất lên đầu; status bỏ trống = lấy hết
export async function findMany(status) {
  const dieuKien = status ? "WHERE status = ?" : "";
  const [rows] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders ${dieuKien} ORDER BY id DESC`,
    status ? [status] : []
  );
  return rows;
}

export async function changeStatus(id, next) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[hienTai]] = await conn.query("SELECT status FROM orders WHERE id = ? FOR UPDATE", [id]);
    if (!hienTai) throw new HttpError(404, "Không tìm thấy đơn hàng");
    if (hienTai.status === "cancelled") {
      throw new HttpError(409, `Đơn #${id} đã hủy, không chuyển sang "${next}" được nữa`);
    }
    // hoa của đơn đã giao xong không còn trong tiệm, hủy lúc này sẽ cộng kho ảo
    if (hienTai.status === "done" && next === "cancelled") {
      throw new HttpError(409, `Đơn #${id} đã giao xong, không hủy được`);
    }
    if (next === "cancelled") await returnItemsToStock(conn, id);
    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [next, id]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  return findById(id);
}
