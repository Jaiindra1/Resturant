import { useState, useEffect } from "react";
import { createMenuItem, updateMenuItem } from "../services/api";

export default function MenuForm({ onClose, onSuccess, editItem }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Appetizer",
    price: "",
    ingredients: "",
    preparationTime: "",
    imageUrl: "",
    stock: ""
  });

  useEffect(() => {
    if (editItem) {
      setForm({
        ...editItem,
        ingredients: editItem.ingredients?.join(",") || "",
        stock: editItem.stock || ""
      });
    }
  }, [editItem]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      price: Number(form.price),
      preparationTime: Number(form.preparationTime),
      stock: Number(form.stock),
      ingredients: form.ingredients
        ? form.ingredients.split(",").map((i) => i.trim())
        : []
    };

    if (editItem) {
      await updateMenuItem(editItem._id, payload);
    } else {
      await createMenuItem(payload);
    }

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black opacity-40"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div
        className="relative z-50 bg-white rounded-lg shadow-xl w-full max-w-lg p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-medium mb-4">
          {editItem ? "Edit Menu Item" : "Add New Menu Item"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-3">

          <input
            name="name"
            placeholder="Item name"
            value={form.name}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <textarea
            name="description"
            placeholder="Item description"
            value={form.description}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          >
            <option value="Appetizer">Appetizer</option>
            <option value="Main Course">Main Course</option>
            <option value="Dessert">Dessert</option>
            <option value="Beverage">Beverage</option>
          </select>

          <input
            name="price"
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <input
            name="ingredients"
            placeholder="Ingredients (comma separated)"
            value={form.ingredients}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <input
            name="preparationTime"
            type="number"
            placeholder="Preparation time"
            value={form.preparationTime}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <input
            name="stock"
            type="number"
            placeholder="Stock quantity"
            value={form.stock}
            onChange={handleChange}
            className="border p-2 w-full rounded"
          />

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-400 px-4 py-2 rounded text-white"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="bg-blue-600 px-4 py-2 rounded text-white"
            >
              {editItem ? "Update" : "Add"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
