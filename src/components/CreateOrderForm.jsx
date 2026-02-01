import { useEffect, useState } from "react";
import { getMenuItems, createOrder } from "../services/api";
import Toast from "./Toast";

export default function CreateOrderForm({ onClose, onSuccess }) {
  const [menu, setMenu] = useState([]);
  const [items, setItems] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({});

  useEffect(() => {
    getMenuItems()
      .then((res) => setMenu(res.data))
      .catch(() => {
        setToast({ message: "Failed to load menu items", type: "error" });
      });
  }, []);

  const addItem = () => {
    setItems([...items, { menuItem: "", quantity: 1, price: 0 }]);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    if (field === "menuItem") {
      const selected = menu.find((m) => m._id === value);
      if (selected) {
        updated[index].price = selected.price;
      }
    }

    setItems(updated);
  };

  const totalAmount = items.reduce(
    (sum, i) => sum + i.quantity * i.price,
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerName || !tableNumber || items.length === 0 || items.some(i => !i.menuItem)) {
      setToast({ message: "Please fill all fields and add at least one item", type: "error" });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        items,
        customerName,
        tableNumber: Number(tableNumber)
      };

      await createOrder(payload);

      setToast({ message: "Order created successfully", type: "success" });

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Create order error:", error);
      setToast({ message: "Failed to create order", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <Toast {...toast} onClose={() => setToast({})} />

      {/* Overlay */}
      <div
        className="fixed inset-0 bg-gray-500 opacity-75"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div
        className="relative z-50 bg-white rounded-lg shadow-xl max-w-2xl w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Create New Order
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Customer Name
            </label>
            <input
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter customer name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Table Number
            </label>
            <input
              type="number"
              min="1"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter table number"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
            />
          </div>
        </div>

        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">
            Order Items
          </h4>

          {items.map((item, index) => (
            <div
              key={index}
              className="flex items-center space-x-2 mb-2 p-3 bg-gray-50 rounded-md"
            >
              <select
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={item.menuItem}
                onChange={(e) =>
                  updateItem(index, "menuItem", e.target.value)
                }
              >
                <option value="">Select Item</option>
                {menu.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name} - ₹{m.price}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                className="w-20 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                value={item.quantity}
                onChange={(e) =>
                  updateItem(index, "quantity", Number(e.target.value))
                }
              />

              {item.menuItem && (
                <span className="text-sm text-gray-600">
                  ₹{item.price * item.quantity}
                </span>
              )}
            </div>
          ))}

          <button
            onClick={addItem}
            disabled={loading}
            className="mt-2 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            + Add Item
          </button>
        </div>

        <div className="border-t border-gray-200 pt-4 mb-4">
          <div className="flex justify-between text-lg font-bold">
            <span>Total Amount:</span>
            <span>₹{totalAmount}</span>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
