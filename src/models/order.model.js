import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

const SELECT_ORDER = `
  SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
         total, status, created_at AS createdAt
  FROM orders
`;

// Tạo đơn hàng trong một TRANSACTION: hoặc tất cả thành công, hoặc không có gì thay đổi
export async function create({ customerName, phone, address, items, userId = null }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];
    for (const { productId, quantity } of items) {
      // FOR UPDATE: khóa dòng sản phẩm cho tới khi commit, tránh hai người mua cùng lúc
      const [rows] = await conn.query(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      const product = rows[0];
      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }
      total += product.price * quantity; // giá lấy từ CSDL, không tin giá client gửi lên
      lines.push({ ...product, quantity });
    }

    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total]
    );
    const orderId = result.insertId;

    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderId, line.id, line.quantity, line.price]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [line.quantity, line.id]);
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
  const [orders] = await pool.query(`${SELECT_ORDER} WHERE id = ?`, [id]);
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

// BTVN: danh sách đơn, lọc theo trạng thái nếu có
export async function findAll({ status }) {
  const [rows] = status
    ? await pool.query(`${SELECT_ORDER} WHERE status = ? ORDER BY id DESC`, [status])
    : await pool.query(`${SELECT_ORDER} ORDER BY id DESC`);
  return rows;
}

// BTVN: đổi trạng thái; chuyển sang cancelled thì cộng lại tồn kho, cùng một transaction
export async function updateStatus(id, status) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query("SELECT status FROM orders WHERE id = ? FOR UPDATE", [id]);
    if (!rows[0]) throw new HttpError(404, "Không tìm thấy đơn hàng");
    if (rows[0].status === "cancelled") {
      throw new HttpError(409, "Đơn hàng đã hủy, không đổi trạng thái được nữa");
    }

    if (status === "cancelled") {
      const [items] = await conn.query(
        "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
        [id]
      );
      // Cộng từng dòng: một đơn có thể có hai dòng cùng sản phẩm
      for (const item of items) {
        await conn.query("UPDATE products SET stock = stock + ? WHERE id = ?", [item.quantity, item.product_id]);
      }
    }
    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [status, id]);

    await conn.commit();
    return findById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
