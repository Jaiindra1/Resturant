import axios from "axios";

const API = axios.create({
  baseURL: "https://restarent-server.onrender.com/api"
});

export const getMenuItems = (params) => API.get("/menu", { params });
export const searchMenu = (q) => API.get(`/menu/search?q=${q}`);
export const createMenuItem = (data) => API.post("/menu", data);
export const updateMenuItem = (id, data) => API.put(`/menu/${id}`, data);
export const deleteMenuItem = (id) => API.delete(`/menu/${id}`);
export const toggleAvailability = (id) =>API.patch(`/menu/${id}/availability`);

export const getOrders = (params) => API.get("/orders", { params });
export const getOrderById = (id) => API.get(`/orders/${id}`);
export const updateOrderStatus = (id, status) =>API.patch(`/orders/${id}/status`, { status });
export const createOrder = (data) => API.post("/orders", data);
