import * as Order from "../models/order.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function create(req, res) {
  const order = await Order.create(req.valid.body);
  res.status(201).json(order);
}

export async function getById(req, res) {
  const order = await Order.findById(req.valid.params.id);
  if (!order) throw new HttpError(404, "Không tìm thấy đơn hàng");
  res.json(order);
}

export async function list(req, res) {
  res.json(await Order.findMany(req.valid.query.status));
}

export async function changeStatus(req, res) {
  res.json(await Order.changeStatus(req.valid.params.id, req.valid.body.status));
}
