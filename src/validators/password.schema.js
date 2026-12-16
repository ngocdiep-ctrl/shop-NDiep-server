import { z } from "zod";
import { passwordRule } from "./auth.schema.js";

// PUT /api/auth/password
export const passwordChangeSchema = z
  .object({
    oldPassword: z.string().min(1, "Chưa nhập mật khẩu đang dùng"),
    newPassword: passwordRule,
  })
  .refine((b) => b.newPassword !== b.oldPassword, {
    message: "Mật khẩu mới không được giống mật khẩu đang dùng",
    path: ["newPassword"],
  });
