import { useEffect, useState } from "react";
import { getOrders, getOrderById, updateOrderStatus, getMenuItems } from "../services/api";
import OrderDetailsModal from "../components/OrderDetailsModal";
import CreateOrderForm from "../components/CreateOrderForm";
import Toast from "../components/Toast";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [menuItemsMap, setMenuItemsMap] = useState({});
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({});

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 5 };
      if (status) params.status = status;
      const res = await getOrders(params);
      setOrders(res.data);
    } catch (error) {
      setToast({ message: "Failed to load orders", type: error });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, status]);
  useEffect(() => {
    getMenuItems().then(res => {
      const menuMap = res.data.reduce((acc, item) => {
        acc[item._id] = item;
        return acc;
      }, {});
      setMenuItemsMap(menuMap);
    }).catch(() => {
      setToast({ message: "Failed to load menu items", type: "error" });
    });
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateOrderStatus(id, newStatus);
      fetchOrders();
    } catch {
      setToast({ message: "Failed to update status", type: "error" });
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const res = await getOrderById(id);
      setSelectedOrder(res.data);
    } catch {
      setToast({ message: "Failed to load order details", type: "error" });
    }
  };

  return (
    <div className="px-4 py-6 sm:px-0">
      <Toast {...toast} onClose={() => setToast({})} />
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Orders Dashboard</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md font-medium"
          disabled={loading}
        >
          Create Order
        </button>
      </div>

      <div className="mb-4">
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Preparing">Preparing</option>
          <option value="Ready">Ready</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading && <div className="text-center py-4">Loading...</div>}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Number</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Table</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders.map(o => (
              <tr key={o._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{o.orderNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{o.customerName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{o.tableNumber}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  <div className="max-w-xs truncate">
                    {o.items.map((item, index) => (
                      <span key={item._id}>
                        {menuItemsMap[item.menuItem]?.name || 'Unknown Item'} x{item.quantity}
                        {index < o.items.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">₹{o.totalAmount}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    o.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                    o.status === "Preparing" ? "bg-blue-100 text-blue-800" :
                    o.status === "Ready" ? "bg-green-100 text-green-800" :
                    o.status === "Delivered" ? "bg-purple-100 text-purple-800" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleViewDetails(o._id)}
                    className="text-indigo-600 hover:text-indigo-900"
                    disabled={loading}
                  >
                    View Details
                  </button>
                  <select
                    value={o.status}
                    onChange={e => handleStatusChange(o._id, e.target.value)}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    disabled={loading}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Ready">Ready</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center mt-6">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1 || loading}
          className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span className="text-sm text-gray-700">Page {page}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={loading}
          className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Next
        </button>
      </div>

      {selectedOrder && (
        <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}

      {showCreate && (
        <CreateOrderForm
          onClose={() => setShowCreate(false)}
          onSuccess={fetchOrders}
        />
      )}
    </div>
  );
}
