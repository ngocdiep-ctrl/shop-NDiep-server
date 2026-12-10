// Cộng lại kho cho mọi mẫu hoa trong một đơn (khi đơn bị hủy).
// Nhận conn của transaction đang mở để cùng commit / rollback với việc đổi trạng thái.
export async function returnItemsToStock(conn, orderId) {
  await conn.query(
    `UPDATE products p
     JOIN (SELECT product_id, SUM(quantity) AS qty
           FROM order_items WHERE order_id = ? GROUP BY product_id) back
       ON back.product_id = p.id
     SET p.stock = p.stock + back.qty`,
    [orderId]
  );
}
