-- Dữ liệu mẫu tiệm hoa tươi Shop-NDiep: 4 danh mục hoa và 12 mẫu thiết kế hoa tươi
SET NAMES utf8mb4;
USE shopndiep;

INSERT INTO categories (name) VALUES
  ('Hoa bó'),
  ('Hoa nhập khẩu'),
  ('Giỏ hoa'),
  ('Hoa chậu');

INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Bó hoa hồng tươi sắc thắm',        450000, '/images/hoa-hong-do.jpg',     'Bó hoa hồng nhung đỏ rực phối cành hồng vàng tươi tắn, thích hợp trao tặng dịp sinh nhật, kỷ niệm và chúc mừng.', 10, 1),
  ('Hoa hướng dương nắng sớm',         320000, '/images/hoa-huong-duong.jpg', 'Đóa hướng dương cánh vàng rực rỡ mang thông điệp lạc quan, vươn lên và thành công trong học tập, công việc.',       14, 1),
  ('Hoa tulip hồng Hà Lan',            520000, '/images/hoa-tulip-hong.jpg',  'Những búp tulip hồng phấn nhập khẩu từ Hà Lan với dáng cánh thanh lịch, biểu trưng cho sự dịu dàng và trân quý.',    0, 2),
  ('Giỏ hoa cẩm tú cầu xanh',          480000, '/images/hoa-cam-tu-cau.jpg',  'Cẩm tú cầu xanh lam nở tròn đầy đặn kết từ hàng trăm cánh hoa nhỏ tinh tế, giữ tươi lâu trong không gian mát.',     5, 3),
  ('Chậu lan hồ điệp trắng',           890000, '/images/lan-ho-diep.jpg',     'Chậu lan hồ điệp trắng nhụy vàng sang trọng, cành khỏe bền hoa từ 3–5 tuần, rất hợp trưng bày hoặc mừng khai trương.', 4, 4),
  ('Giỏ hoa cúc trắng tinh khôi',      290000, '/images/cuc-hoa-mi.jpg',      'Sắc cúc trắng muốt giản dị, trong trẻo mang lại cảm giác bình yên, nhẹ nhàng cho bàn làm việc và góc phòng.',       18, 3),
  ('Bó hồng pastel sương mai',         390000, '/images/hoa-hong-do.jpg',     'Sự kết hợp nhẹ nhàng giữa hồng kem phấn và lá bạc khuynh diệp thơm dịu theo phong cách bó giấy tối giản.',          12, 1),
  ('Hoa mẫu đơn hồng Peony nhập khẩu', 680000, '/images/hoa-tulip-hong.jpg',  'Đóa mẫu đơn Peony cánh xếp tầng bung nở kiêu sa, mang ý nghĩa thịnh vượng và hạnh phúc viên mãn.',                   6, 2),
  ('Giỏ hướng dương rực rỡ chúc mừng', 460000, '/images/hoa-huong-duong.jpg', 'Giỏ mây đan thủ công cắm hướng dương chủ đạo điểm cúc tana nhỏ xinh dành tặng lễ tốt nghiệp và thăng chức.',        9, 3),
  ('Chậu cẩm tú cầu sương khói Đà Lạt', 370000, '/images/hoa-cam-tu-cau.jpg', 'Chậu cẩm tú cầu trồng sẵn gốc khỏe, chuyển sắc xanh tím mộng mơ phù hợp đặt ban công hoặc hiên nhà sáng.',          7, 4),
  ('Bó cúc họa mi thu Hà Nội',         260000, '/images/cuc-hoa-mi.jpg',      'Bó cúc họa mi cánh trắng nhụy vàng tươi mới trong ngày, gói giấy kraft mộc mạc đậm chất thơ.',                      20, 1),
  ('Chậu lan hồ điệp tiểu cảnh ba cành', 1250000, '/images/lan-ho-diep.jpg',  'Thiết kế ba cành lan hồ điệp tuyển chọn ghép chậu sứ trắng cao cấp kèm nơ lụa sang trọng cho dịp tân gia.',          3, 4);
