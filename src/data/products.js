// Buổi 5: dữ liệu tạm trong bộ nhớ. Tắt server là mất thay đổi.
// Buổi 6 sẽ thay bằng MySQL (database/seed.sql).
export const products = [
  { id: 1, name: "Bó hoa hồng tươi sắc thắm", price: 450000, category: "Hoa bó", stock: 10 },
  { id: 2, name: "Hoa hướng dương nắng sớm", price: 320000, category: "Hoa bó", stock: 14 },
  { id: 3, name: "Hoa tulip hồng Hà Lan", price: 520000, category: "Hoa nhập khẩu", stock: 0 },
  { id: 4, name: "Giỏ hoa cẩm tú cầu xanh", price: 480000, category: "Giỏ hoa", stock: 5 },
  { id: 5, name: "Chậu lan hồ điệp trắng", price: 890000, category: "Hoa chậu", stock: 4 },
  { id: 6, name: "Giỏ hoa cúc trắng tinh khôi", price: 290000, category: "Giỏ hoa", stock: 18 },
];

let nextId = products.length + 1;
export const generateId = () => nextId++;
