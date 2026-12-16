import bcrypt from "bcryptjs";
import * as User from "../models/user.model.js";
import { HttpError } from "../utils/HttpError.js";

// PUT /api/auth/password { oldPassword, newPassword } – đã qua requireAuth nên có req.user
export async function changePassword(req, res) {
  const { oldPassword, newPassword } = req.valid.body;
  // req.user không chứa hash, lấy lại qua email (findByEmail là hàm duy nhất trả hash)
  const { passwordHash } = await User.findByEmail(req.user.email);
  const dungMatKhauCu = await bcrypt.compare(oldPassword, passwordHash);
  // cố ý trả 400: front-end gặp 401 sẽ tự đăng xuất, người dùng chỉ gõ nhầm thôi
  if (!dungMatKhauCu) throw new HttpError(400, "Mật khẩu hiện tại chưa đúng");

  await User.setPasswordHash(req.user.id, await bcrypt.hash(newPassword, 10));
  res.json({ message: "Đã đổi mật khẩu, lần đăng nhập sau dùng mật khẩu mới" });
}
