# Shop-NDiep – back-end tiệm hoa tươi

API Express 5 cho tiệm hoa Shop-NDiep, làm dần qua Lab 5 đến Lab 8 môn Công nghệ lập trình hiện đại.
Dữ liệu nằm trong MySQL (CSDL `shopndiep`), dữ liệu gửi lên được kiểm tra bằng zod 4, đặt hàng chạy trong transaction.
Từ Lab 8 có tài khoản: mật khẩu băm bằng bcrypt, đăng nhập nhận JWT, chủ shop (admin) mới được sửa hàng và quản lý đơn.

## Chạy thử trên máy

Cần có: Node.js 20 trở lên, MySQL 8 hoặc XAMPP (MariaDB).

1. Tạo CSDL: mở phpMyAdmin (hoặc Workbench), chạy `database/schema.sql` trước, `database/seed.sql` sau.
   Xong sẽ có 4 nhóm hoa và 12 mẫu hoa.
2. Tạo file `.env` từ `.env.example`. Những chỗ phải sửa:
   - `DB_PASSWORD`: mật khẩu MySQL trên máy mình (XAMPP để trống).
   - `JWT_SECRET`: chuỗi ngẫu nhiên từ 32 ký tự trở lên, thiếu là server không chịu chạy.
     Sinh nhanh: `node -e "console.log(crypto.randomBytes(48).toString('hex'))"`.
   - `CLIENT_URL`: địa chỉ trang React (mặc định `http://localhost:5173`), sai là trình duyệt báo lỗi CORS.
3. Cài thư viện và tạo tài khoản chủ shop:

   ```bash
   npm install
   npm run create-admin -- admin@shopndiep.vn MatKhau123 "Quản trị viên"
   ```

   Chạy lại lệnh với cùng email thì chỉ đổi mật khẩu và đặt lại quyền admin, không tạo thêm dòng.
4. `npm run dev` rồi mở `http://localhost:4000/api/health`.
5. Mở `requests.http` bằng extension REST Client, bấm Send Request lần lượt từ trên xuống.
   Mỗi tiêu đề có ghi "(mong đợi ...)" là mã HTTP đúng phải nhận được.

## Các đường dẫn API

Ký hiệu quyền: **ai cũng được**, **đăng nhập** (gửi `Authorization: Bearer <token>`), **admin**.

| Phương thức | Đường dẫn | Quyền | Làm gì |
|---|---|---|---|
| GET | `/api/health` | ai cũng được | Kiểm tra server |
| POST | `/api/auth/register` | ai cũng được | Tạo tài khoản khách, trả `{ user, token }` |
| POST | `/api/auth/login` | ai cũng được | Đăng nhập, tối đa 10 lần / 15 phút mỗi IP |
| GET | `/api/auth/me` | đăng nhập | Thông tin tài khoản đang dùng |
| PUT | `/api/auth/password` | đăng nhập | Đổi mật khẩu `{ oldPassword, newPassword }` |
| GET | `/api/categories` | ai cũng được | Danh sách nhóm hoa `[{ id, name }]` |
| GET | `/api/products` | ai cũng được | Lọc, sắp xếp, phân trang (xem dưới) |
| GET | `/api/products/:id` | ai cũng được | Chi tiết một mẫu hoa |
| POST | `/api/products` | admin | Thêm mẫu hoa |
| PUT | `/api/products/:id` | admin | Sửa toàn bộ thông tin |
| PATCH | `/api/products/:id/stock` | admin | Chỉ sửa tồn kho, body đúng `{ "stock": số }` |
| DELETE | `/api/products/:id` | admin | Xóa (409 nếu hoa đã có trong đơn) |
| POST | `/api/orders` | đăng nhập | Đặt hàng, `userId` lấy từ token |
| GET | `/api/orders/my` | đăng nhập | Đơn của chính mình, mới nhất trước |
| GET | `/api/orders/:id` | đăng nhập | Xem một đơn (đơn người khác trả 404, admin xem được hết) |
| GET | `/api/orders?status=` | admin | Danh sách đơn, lọc theo trạng thái |
| PATCH | `/api/orders/:id/status` | admin | Đổi trạng thái đơn |

Tham số của `GET /api/products`: `keyword` (tìm theo tên, không phân biệt dấu), `categoryId`,
`inStock=true` (chỉ hoa còn hàng), `sort` = `newest` | `price_asc` | `price_desc`, `page`, `limit` (tối đa 50).
Kết quả trả về dạng `{ items, total, page, totalPages }`.

Trạng thái đơn: `pending` → `confirmed` → `shipping` → `done`, hoặc `cancelled`.
Khi đơn chuyển sang `cancelled`, số hoa trong đơn được cộng trả lại kho ngay trong cùng transaction.
Đơn đã hủy thì khóa luôn, đổi tiếp sẽ nhận 409. Đơn đã giao xong (`done`) cũng không hủy được (409), vì hoa không còn trong tiệm để cộng lại kho.

Lỗi luôn là JSON: `{ "message": "..." }`, riêng lỗi kiểm tra dữ liệu có thêm `errors: [{ field, message }]`.

## Một vài chỗ em tự làm thêm

- **Đặt hàng:** trước khi kiểm kho, các dòng trùng cùng một mẫu hoa được cộng dồn số lượng.
  Sau đó khóa tất cả mẫu hoa cần mua bằng một câu `SELECT ... WHERE id IN (...) ORDER BY id FOR UPDATE`,
  nên hai đơn đặt cùng lúc luôn khóa theo cùng thứ tự id, không bị deadlock.
- **Hủy đơn:** phần trả hàng về kho để riêng trong `src/services/inventory.service.js`,
  một câu `UPDATE ... JOIN` cộng lại cho mọi mẫu hoa trong đơn.
- **Đổi mật khẩu:** controller riêng `password.controller.js`. Gõ sai mật khẩu hiện tại trả **400**
  chứ không phải 401, vì front-end gặp 401 là tự đăng xuất. Mật khẩu mới theo cùng luật với lúc đăng ký
  (ít nhất 8 ký tự, có chữ và số) và phải khác mật khẩu đang dùng.
  Đổi mật khẩu có giới hạn riêng: sai 5 lần trong 15 phút thì tài khoản đó bị chặn đổi tạm thời (lần đổi thành công không bị tính).
- Không API nào trả cột `password_hash` ra ngoài.

## Thư mục

```text
database/       schema.sql (5 bảng) và seed.sql (dữ liệu hoa mẫu)
docs/           ảnh chụp nộp bài Lab 5
src/
  app.js        helmet, CORS, giới hạn body 100kb, gắn các nhóm route
  server.js     thử kết nối MySQL rồi mới mở cổng
  config/       pool kết nối mysql2
  routes/       auth, products, categories, orders
  controllers/  nhận request, gọi model, trả JSON
  models/       toàn bộ câu SQL nằm ở đây
  services/     trả hàng về kho khi hủy đơn
  validators/   schema zod cho từng loại dữ liệu
  middlewares/  validate, requireAuth / requireRole, xử lý lỗi
  utils/        HttpError, ký và kiểm tra JWT
  scripts/      create-admin.js
requests.http   kịch bản thử toàn bộ API bằng REST Client
```

## Kết quả npm audit

Ngày kiểm tra: 2026-12-17 (Node.js 24.19.0, npm 11.17.0), chạy `npm audit` trong thư mục server.

- Quét 95 gói (94 gói chạy thật, 0 gói dev): **found 0 vulnerabilities**, không có mức low, moderate, high hay critical.
- Xử lý: không có lỗ hổng nên chưa phải nâng hay gỡ thư viện nào.
- Nếu lần sau có cảnh báo: chạy `npm audit fix` trước, chạy lại `requests.http` xem API còn đúng không.
  Chỉ dùng `npm audit fix --force` sau khi đọc kỹ, vì nó có thể nhảy lên bản chính mới và làm hỏng code.
