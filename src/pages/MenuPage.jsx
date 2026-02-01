import { useEffect, useState } from "react";
import { getMenuItems, searchMenu, deleteMenuItem, toggleAvailability } from "../services/api";
import { useDebounce } from "../hooks/useDebounce";
import MenuForm from "../components/MenuForm";
import Toast from "../components/Toast";

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search);
  const [category, setCategory] = useState("");
  const [isAvailable, setIsAvailable] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [toast, setToast] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category) params.category = category;
      if (isAvailable !== "") params.isAvailable = isAvailable;
      const res = await getMenuItems(params);
      setMenu(res.data);
    } catch (error) {
      setToast({ message: "Failed to load menu items", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMenu(); }, [category, isAvailable]);

  useEffect(() => {
    if (!debounced) {
      fetchMenu();
    } else {
      setLoading(true);
      searchMenu(debounced).then(res => {
        setMenu(res.data);
        setLoading(false);
      }).catch(() => {
        setToast({ message: "Search failed", type: "error" });
        setLoading(false);
      });
    }
  }, [debounced]);

  const handleToggle = async id => {
    const prev = [...menu];
    setMenu(menu.map(i => i._id === id ? { ...i, isAvailable: !i.isAvailable } : i));
    try {
      await toggleAvailability(id);
    } catch {
      setMenu(prev);
      setToast({ message: "Toggle failed", type: "error" });
    }
  };

  const handleDelete = async id => {
    setLoading(true);
    try {
      await deleteMenuItem(id);
      fetchMenu();
    } catch {
      setToast({ message: "Delete failed", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 sm:px-0">
      <Toast {...toast} onClose={() => setToast({})} />
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Menu Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium"
          disabled={loading}
        >
          Add Item
        </button>
      </div>

      <div className="mb-4 flex space-x-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search menu items..."
          className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Categories</option>
          <option value="Appetizer">Appetizer</option>
          <option value="Main Course">Main Course</option>
          <option value="Dessert">Dessert</option>
          <option value="Beverage">Beverage</option>
        </select>
        <select
          value={isAvailable}
          onChange={e => setIsAvailable(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>
      </div>

      {loading && <div className="text-center py-4">Loading...</div>}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Available</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {menu.map(i => (
              <tr key={i._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{i.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{i.category}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{i.price}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{i.stock}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    i.isAvailable ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                    {i.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleToggle(i._id)}
                    className="text-indigo-600 hover:text-indigo-900"
                    disabled={loading}
                  >
                    Toggle
                  </button>
                  <button
                    onClick={() => { setEditItem(i); setShowForm(true); }}
                    className="text-blue-600 hover:text-blue-900"
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(i._id)}
                    className="text-red-600 hover:text-red-900"
                    disabled={loading}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && <MenuForm editItem={editItem} onClose={() => { setShowForm(false); setEditItem(null); }} onSuccess={fetchMenu} />}
    </div>
  );
}
