import MenuPage from "./pages/MenuPage";
import OrdersPage from "./pages/OrdersPage";
import { useState } from "react";

export default function App() {
  const [page, setPage] = useState("menu");

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex space-x-8">
              <button
                onClick={() => setPage("menu")}
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                  page === "menu"
                    ? "border-blue-500 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Menu Management
              </button>
              <button
                onClick={() => setPage("orders")}
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${
                  page === "orders"
                    ? "border-blue-500 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Orders Dashboard
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {page === "menu" ? <MenuPage /> : <OrdersPage />}
      </main>
    </div>
  );
}
