import { useState } from "react";
import { createMenuItem } from "../services/api";

export default function AddMenuForm({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Appetizer",
    price: "",
    ingredients: "",
    preparationTime: "",
    imageUrl: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.price || !form.category) {
      setError("Name, Price and Category are required");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      preparationTime: Number(form.preparationTime),
      ingredients: form.ingredients
        ? form.ingredients.split(",").map(i => i.trim())
        : []
    };

    try {
      setLoading(true);
      await createMenuItem(payload);
      onSuccess();
      onClose();
    } catch (err) {
      console.error("Add menu error:", err);
      setError("Failed to add menu item");
    } finally {
      setLoading(false);
    }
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
        className="relative z-50 bg-white p-6 w-96 rounded shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold mb-3">Add Menu Item</h2>

        {error && <p className="text-red-500 mb-2">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-2">

          <input
            name="name"
            placeholder="Name"
            className="border p-2 w-full"
            value={form.name}
            onChange={handleChange}
          />

          <textarea
            name="description"
            placeholder="Description"
            className="border p-2 w-full"
            value={form.description}
            onChange={handleChange}
          />

          <select
            name="category"
            className="border p-2 w-full"
            value={form.category}
            onChange={handleChange}
          >
            <option>Appetizer</option>
            <option>Main Course</option>
            <option>Dessert</option>
            <option>Beverage</option>
          </select>

          <input
            name="price"
            type="number"
            placeholder="Price"
            className="border p-2 w-full"
            value={form.price}
            onChange={handleChange}
          />

          <input
            name="ingredients"
            placeholder="Ingredients (comma separated)"
            className="border p-2 w-full"
            value={form.ingredients}
            onChange={handleChange}
          />

          <input
            name="preparationTime"
            type="number"
            placeholder="Preparation Time (min)"
            className="border p-2 w-full"
            value={form.preparationTime}
            onChange={handleChange}
          />

          <input
            name="imageUrl"
            placeholder="Image URL"
            className="border p-2 w-full"
            value={form.imageUrl}
            onChange={handleChange}
          />

          <div className="flex justify-between mt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="bg-gray-400 px-4 py-2 rounded"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              {loading ? "Saving..." : "Add"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
