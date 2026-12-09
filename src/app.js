import express from "express";
import cors from "cors";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";

const app = express();

// Middleware dùng chung
app.use(cors()); // cho phép front-end ở cổng khác gọi API
app.use(express.json()); // đọc body JSON vào req.body

// Kiểm tra server còn sống
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Nhóm route sản phẩm và danh mục
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);

// Không khớp route nào: 404
app.use((req, res) => {
  res.status(404).json({ message: `Không tìm thấy ${req.method} ${req.originalUrl}` });
});

export default app;
