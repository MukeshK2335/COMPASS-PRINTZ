import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  Download, 
  ChevronRight, 
  MoreVertical,
  ArrowUpDown,
  FileText,
  Clock,
  Package,
  CheckCircle,
  Truck,
  Loader2
} from 'lucide-react';
import { db } from '../firebase';
import { getAllOrders, updateOrderStatus } from '../firebaseService';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAllOrders();
      setOrders(result.orders);
    } catch (err) {
      console.error("Error fetching orders: ", err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const statusOptions = ['Pending', 'Printing', 'Ready', 'Delivered'];

  const handleStatusChange = async (order) => {
    const newStatus = order.status;
    let progress = 0;
    
    switch (newStatus) {
      case 'Pending':
        progress = 0;
        break;
      case 'Printing':
        progress = 50;
        break;
      case 'Ready':
        progress = 90;
        break;
      case 'Delivered':
        progress = 100;
        break;
      default:
        progress = 0;
    }

    try {
      await updateOrderStatus(order.userId, order.docId, newStatus, progress);
      await fetchOrders();
    } catch (err) {
      console.error("Error updating status: ", err);
      alert('Failed to update status');
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Pending': return { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Clock };
      case 'Printing': return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Package };
      case 'Ready': return { color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: CheckCircle };
      case 'Delivered': return { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: Truck };
      default: return { color: 'text-gray-500', bg: 'bg-gray-500/10', border: 'border-gray-500/20', icon: Clock };
    }
  };

  const formatDate = (date) => {
    if (!date) return 'Just now';
    if (date instanceof Date) {
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }
    return 'Just now';
  };

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-primary tracking-tight">Order Management</h1>
          <p className="text-lg text-gray-500 font-medium tracking-tight">Manage all printing requests and track their status.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={fetchOrders}
            className="flex items-center space-x-3 px-6 py-4 bg-white border border-gray-200 rounded-2xl font-black text-gray-600 hover:border-secondary hover:text-primary transition-all shadow-sm"
          >
            <Loader2 className="w-5 h-5" />
            <span>Refresh</span>
          </button>
          <button className="flex items-center space-x-3 px-6 py-4 bg-primary text-secondary rounded-2xl font-black transition-all shadow-lg shadow-primary/20 hover:bg-primary-light">
            <Download className="w-5 h-5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Orders Table Container */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden relative group">
        <div className="p-8 border-b border-gray-50 bg-white sticky top-0 z-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative group max-w-md w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-300 group-focus-within:text-secondary transition-colors" />
            <input 
              type="text" 
              placeholder="Search by order ID, file, or customer..." 
              className="w-full pl-16 pr-6 py-5 bg-gray-50 border border-transparent rounded-2xl font-bold text-primary focus:outline-none focus:ring-4 focus:ring-secondary/10 focus:border-secondary transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-400 font-bold uppercase tracking-widest">
            <span>Showing {orders.length} orders</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="w-12 h-12 text-secondary animate-spin" />
              <p className="text-xl font-black text-primary animate-pulse">Loading orders...</p>
            </div>
          ) : error ? (
            <div className="py-20 text-center">
              <p className="text-2xl font-black text-red-500 mb-4">{error}</p>
              <button 
                onClick={fetchOrders} 
                className="btn-primary inline-flex py-4 px-10 text-lg"
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-2xl font-black text-gray-300">No orders found</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">
                    <div className="flex items-center space-x-2 cursor-pointer hover:text-primary transition-colors group/head">
                      <span>Order ID</span>
                      <ArrowUpDown className="w-3 h-3 group-hover/head:scale-110" />
                    </div>
                  </th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">Customer</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap">File Details</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap text-center">Specs</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap text-center">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap text-right">Amount</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] whitespace-nowrap"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => {
                  const config = getStatusConfig(order.status);

                  return (
                    <tr key={order.docId} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-8 py-8">
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-primary mb-1">{order.orderId}</span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{formatDate(order.createdAt)}</span>
                        </div>
                      </td>
                      <td className="px-8 py-8">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 rounded-xl bg-primary text-secondary flex items-center justify-center font-black text-sm shadow-lg shadow-primary/10">
                            {order.userName?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <span className="text-sm font-bold text-gray-700">{order.userName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-8 max-w-[200px]">
                        <div className="flex items-center space-x-3 group/file">
                          <div className="bg-gray-50 p-2 rounded-lg border border-gray-100 group-hover/file:bg-secondary/10 group-hover/file:border-secondary transition-colors">
                            <FileText className="w-5 h-5 text-gray-400 group-hover/file:text-secondary" />
                          </div>
                          <a 
                            href={order.fileURL} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-primary truncate group-hover:text-secondary transition-colors" 
                            title={order.fileName}
                          >
                            {order.fileName || 'Document'}
                          </a>
                        </div>
                      </td>
                      <td className="px-8 py-8">
                        <div className="flex flex-col items-center gap-1">
                          <span className="px-3 py-1 bg-gray-50 text-[10px] font-black text-gray-500 uppercase tracking-widest rounded-lg border border-gray-100">
                            {order.paperSize} • {order.colorOrBW}
                          </span>
                          <span className="text-[10px] font-bold text-gray-400">{order.numberOfCopies} Copies • {order.numberOfPages} Pages</span>
                        </div>
                      </td>
                      <td className="px-8 py-8">
                        <div className="flex justify-center">
                          <select 
                            value={order.status}
                            onChange={() => handleStatusChange(order)}
                            className={`appearance-none px-4 py-2 pr-8 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm cursor-pointer focus:outline-none focus:ring-4 focus:ring-black/5 transition-all ${config.bg} ${config.color} ${config.border}`}
                            style={{
                              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='3' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                              backgroundRepeat: 'no-repeat',
                              backgroundPosition: 'right 0.75rem center',
                              backgroundSize: '0.75rem'
                            }}
                          >
                            {statusOptions.map(opt => (
                              <option key={opt} value={opt} className="font-bold text-primary bg-white">{opt}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-8 py-8 text-right">
                        <span className="text-lg font-black text-primary">₹{order.price?.toLocaleString('en-IN') || 0}</span>
                      </td>
                      <td className="px-8 py-8 text-right">
                        <button className="p-3 text-gray-300 hover:text-primary transition-colors">
                          <MoreVertical className="w-6 h-6" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
