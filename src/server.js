import app from "./app.js";

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Tiệm hoa Shop-NDiep mở cửa tại http://localhost:${PORT}`);
});
