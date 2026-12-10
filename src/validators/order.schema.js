import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự").max(100),
  phone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại gồm 10 số, bắt đầu bằng 0"),
  address: z.string().trim().min(5, "Địa chỉ quá ngắn").max(255),
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1, "Số lượng tối thiểu là 1").max(99),
      })
    )
    .min(1, "Giỏ hàng đang trống"),
});

// Giống ENUM cột orders.status trong schema.sql
export const ORDER_STATES = ["pending", "confirmed", "shipping", "done", "cancelled"];
const trangThai = z.enum(ORDER_STATES, {
  error: "Trạng thái chỉ nhận: pending, confirmed, shipping, done, cancelled",
});

export const orderFilterSchema = z.object({ status: trangThai.optional() });
export const statusBodySchema = z.object({ status: trangThai });
