import { useState, useEffect, Fragment } from 'react';
import { Link } from 'react-router-dom';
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
  Loader2,
  ExternalLink,
  Eye,
  MapPin,
  Phone,
  Settings,
  IndianRupee
} from 'lucide-react';
import { db, storage } from '../firebase';
import { ref, getBlob } from 'firebase/storage';
import { getAllOrders, updateOrderStatus } from '../firebaseService';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filter States
  const [filterPaperSize, setFilterPaperSize] = useState('All');
  const [filterPrintType, setFilterPrintType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  
  // Delivery Info State
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deliveryId, setDeliveryId] = useState('');
  const [deliveryProvider, setDeliveryProvider] = useState('');
  const [targetStatus, setTargetStatus] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAllOrders();
      setOrders(result.orders);
      setFilteredOrders(result.orders);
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

  useEffect(() => {
    let result = [...orders];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(order => 
        order.orderId?.toLowerCase().includes(term) ||
        order.fileName?.toLowerCase().includes(term) ||
        order.userName?.toLowerCase().includes(term) ||
        order.userEmail?.toLowerCase().includes(term)
      );
    }

    // Paper Size filter
    if (filterPaperSize !== 'All') {
      result = result.filter(order => order.paperSize === filterPaperSize);
    }

    // Print Type filter
    if (filterPrintType !== 'All') {
      result = result.filter(order => order.colorOrBW === filterPrintType);
    }

    // Status filter
    if (filterStatus !== 'All') {
      result = result.filter(order => order.status === filterStatus);
    }

    setFilteredOrders(result);
  }, [orders, searchTerm, filterPaperSize, filterPrintType, filterStatus]);

  const statusOptions = ['Pending', 'Printing', 'Ready', 'Delivered'];

  const handleStatusChange = async (order, newStatus) => {
    // If transitioning to Ready or Delivered, show the modal to optionally add delivery info
    if (newStatus === 'Ready' || newStatus === 'Delivered') {
      setSelectedOrder(order);
      setTargetStatus(newStatus);
      setDeliveryId(order.deliveryId || '');
      setDeliveryProvider(order.deliveryProvider || '');
      setShowDeliveryModal(true);
      return;
    }
    
    await submitStatusChange(order, newStatus);
  };

  const submitStatusChange = async (order, newStatus, deliveryInfo = {}) => {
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
      // Optimistically update UI
      setOrders(prevOrders => 
        prevOrders.map(o => o.docId === order.docId ? { ...o, status: newStatus, progress: progress, ...deliveryInfo } : o)
      );

      await updateOrderStatus(order.userId, order.docId, newStatus, progress, deliveryInfo);
      // Optional: fetch orders again to ensure consistency with DB (but optional for speed)
      // await fetchOrders(); 
    } catch (err) {
      console.error("Error updating status: ", err);
      alert('Failed to update status');
      // Rollback UI on error
      await fetchOrders();
    }
  };

  const handleDeliverySubmit = async (e) => {
    e.preventDefault();
    const deliveryInfo = {
      deliveryId,
      deliveryProvider,
      deliveryUpdatedDate: new Date().toISOString()
    };
    
    await submitStatusChange(selectedOrder, targetStatus, deliveryInfo);
    setShowDeliveryModal(false);
    setSelectedOrder(null);
    setDeliveryId('');
    setDeliveryProvider('');
  };

  const handleDownload = async (order) => {
    const { fileURL, fileName, filePath } = order;
    
    try {
      // Create a reference to the file
      const fileRef = ref(storage, filePath || fileURL);
      
      // Fetch the blob directly using Firebase SDK
      const blob = await getBlob(fileRef);
      
      // Create a local URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Trigger download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName || 'document');
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Direct download failed:", error);
      // Fallback: If getBlob fails (usually CORS), we have to open in new tab
      // but we warn the user why.
      const confirmDownload = window.confirm("Direct download blocked by browser security (CORS). Would you like to open it in a new tab to 'Right-click > Save As'?");
      if (confirmDownload) {
        window.open(fileURL, '_blank');
      }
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
          <p className="text-lg text-gray-500 font-medium tracking-tight">Manage all printing requests and track their progress in real-time.</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={fetchOrders}
            className="flex items-center space-x-3 px-6 py-4 bg-white border border-gray-200 rounded-2xl font-black text-gray-600 hover:border-secondary hover:text-primary transition-all shadow-sm"
          >
            <Loader2 className="w-5 h-5" />
            <span>Refresh</span>
          </button>
          
          {/* Paper Size Filter */}
          <div className="relative">
            <select
              value={filterPaperSize}
              onChange={(e) => setFilterPaperSize(e.target.value)}
              className="appearance-none pl-6 pr-12 py-4 bg-white border border-gray-200 rounded-2xl font-black text-gray-600 hover:border-secondary hover:text-primary transition-all shadow-sm focus:outline-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='3' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1.5rem center',
                backgroundSize: '1rem'
              }}
            >
              <option value="All">All Sizes</option>
              <option value="A4">A4</option>
              <option value="A3">A3</option>
              <option value="A2">A2</option>
            </select>
          </div>

          {/* Print Type Filter */}
          <div className="relative">
            <select
              value={filterPrintType}
              onChange={(e) => setFilterPrintType(e.target.value)}
              className="appearance-none pl-6 pr-12 py-4 bg-white border border-gray-200 rounded-2xl font-black text-gray-600 hover:border-secondary hover:text-primary transition-all shadow-sm focus:outline-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='3' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1.5rem center',
                backgroundSize: '1rem'
              }}
            >
              <option value="All">All Types</option>
              <option value="Black & White">B/W</option>
              <option value="Color">Color</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="appearance-none pl-6 pr-12 py-4 bg-white border border-gray-200 rounded-2xl font-black text-gray-600 hover:border-secondary hover:text-primary transition-all shadow-sm focus:outline-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='3' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1.5rem center',
                backgroundSize: '1rem'
              }}
            >
              <option value="All">All Status</option>
              {statusOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Delivery Info Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" onClick={() => setShowDeliveryModal(false)} />
          <div className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md p-10 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-primary mb-2">Delivery Details</h3>
            <p className="text-gray-500 font-bold mb-8 uppercase tracking-widest text-xs">Optional tracking information</p>
            
            <form onSubmit={handleDeliverySubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Delivery Provider</label>
                <input 
                  type="text" 
                  value={deliveryProvider}
                  onChange={(e) => setDeliveryProvider(e.target.value)}
                  placeholder="e.g. BlueDart, Delhivery, In-house"
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-primary focus:outline-none focus:border-secondary transition-all"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Tracking ID / Delivery ID</label>
                <input 
                  type="text" 
                  value={deliveryId}
                  onChange={(e) => setDeliveryId(e.target.value)}
                  placeholder="Enter tracking number"
                  className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl font-bold text-primary focus:outline-none focus:border-secondary transition-all"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowDeliveryModal(false)}
                  className="flex-1 py-4 bg-gray-50 text-gray-500 font-black rounded-2xl hover:bg-gray-100 transition-all"
                >
                  Skip
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-primary text-secondary font-black rounded-2xl hover:bg-primary-light transition-all shadow-lg shadow-primary/10"
                >
                  Save & Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Orders Table Container */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl overflow-hidden relative group">
        <div className="p-8 border-b border-gray-50 bg-white sticky top-0 z-20 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative group max-w-md w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-300 group-focus-within:text-secondary transition-colors" />
            <input 
              type="text" 
              placeholder="Search by order ID, file, or customer..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-6 py-5 bg-gray-50 border border-transparent rounded-2xl font-bold text-primary focus:outline-none focus:ring-4 focus:ring-secondary/10 focus:border-secondary transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-400 font-bold uppercase tracking-widest">
            <span>Showing {filteredOrders.length} orders</span>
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
          ) : filteredOrders.length === 0 ? (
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
                {filteredOrders.map((order) => {
                  const config = getStatusConfig(order.status);
                  const isExpanded = expandedOrder === order.docId;

                  return (
                    <Fragment key={order.docId}>
                      <tr className={`hover:bg-gray-50/50 transition-colors group ${isExpanded ? 'bg-gray-50/50' : ''}`}>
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
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-gray-700">{order.userName || 'Unknown'}</span>
                              <Link 
                                to={`/admin/customers?search=${order.userEmail}`}
                                className="text-[10px] font-black text-secondary hover:text-secondary-dark uppercase tracking-widest flex items-center space-x-1"
                              >
                                <span>View Customer</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </Link>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-8 max-w-[220px]">
                          <div className="flex items-center space-x-3">
                            <div className="bg-gray-50 p-2 rounded-lg border border-gray-100 flex-shrink-0">
                              <FileText className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="flex flex-col min-w-0 flex-grow">
                              <span className="text-sm font-bold text-primary truncate block mb-1" title={order.fileName}>
                                {order.fileName || 'Document'}
                              </span>
                              <div className="flex items-center space-x-3">
                                <a 
                                  href={order.fileURL} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-secondary transition-colors flex items-center space-x-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>View</span>
                                </a>
                                <div className="w-1 h-1 rounded-full bg-gray-200" />
                                <button 
                                  onClick={() => handleDownload(order)}
                                  className="flex items-center space-x-1 text-[10px] font-black text-secondary uppercase tracking-widest hover:text-secondary-dark transition-colors"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Download</span>
                                </button>
                              </div>
                            </div>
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
                              onChange={(e) => handleStatusChange(order, e.target.value)}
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
                          <button 
                            onClick={() => setExpandedOrder(isExpanded ? null : order.docId)}
                            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
                              isExpanded 
                                ? 'bg-primary text-secondary shadow-lg shadow-primary/20' 
                                : 'bg-white border border-gray-100 text-gray-400 hover:text-primary hover:border-primary hover:shadow-md'
                            }`}
                          >
                            <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                            <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan="7" className="px-8 py-10 bg-gray-50/50 border-t border-gray-100">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 animate-in fade-in slide-in-from-top-4 duration-300">
                              {/* Customer & Address */}
                              <div className="space-y-4">
                                <div className="flex items-center space-x-3 text-primary">
                                  <MapPin className="w-5 h-5 text-secondary" />
                                  <h4 className="font-black uppercase tracking-widest text-[10px]">Delivery Information</h4>
                                </div>
                                <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                                  <div className="space-y-1">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer Email</p>
                                    <p className="text-sm font-bold text-primary">{order.userEmail}</p>
                                  </div>
                                  <div className="space-y-1 pt-4 border-t border-gray-50">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number</p>
                                    <p className="text-sm font-black text-primary">{order.phone || 'Not provided'}</p>
                                  </div>
                                  <div className="space-y-1 pt-4 border-t border-gray-50">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Delivery Address</p>
                                    <p className="text-sm font-bold text-primary leading-relaxed">{order.address || 'Not provided'}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Order Specifications */}
                              <div className="space-y-4">
                                <div className="flex items-center space-x-3 text-primary">
                                  <Settings className="w-5 h-5 text-secondary" />
                                  <h4 className="font-black uppercase tracking-widest text-[10px]">Order Specifications</h4>
                                </div>
                                <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Paper Size</p>
                                      <p className="text-sm font-black text-primary">{order.paperSize}</p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Print Type</p>
                                      <p className="text-sm font-black text-primary">{order.colorOrBW}</p>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                                    <div className="space-y-1">
                                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pages</p>
                                      <p className="text-sm font-black text-primary">{order.numberOfPages}</p>
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Copies</p>
                                      <p className="text-sm font-black text-primary">{order.numberOfCopies}</p>
                                    </div>
                                  </div>
                                  <div className="pt-4 border-t border-gray-50">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Amount</p>
                                    <div className="flex items-center text-xl font-black text-secondary">
                                      <IndianRupee className="w-4 h-4 mr-1" />
                                      <span>{order.price?.toLocaleString('en-IN')}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Action Summary */}
                              <div className="space-y-4">
                                <div className="flex items-center space-x-3 text-primary">
                                  <Package className="w-5 h-5 text-secondary" />
                                  <h4 className="font-black uppercase tracking-widest text-[10px]">Print Metadata</h4>
                                </div>
                                <div className="bg-primary p-6 rounded-[2rem] text-white shadow-lg shadow-primary/20 space-y-4">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black opacity-60 uppercase tracking-widest">File Name</span>
                                    <span className="text-xs font-bold truncate max-w-[120px]">{order.fileName}</span>
                                  </div>
                                  <div className="flex justify-between items-center pt-4 border-t border-white/10">
                                    <span className="text-[10px] font-black opacity-60 uppercase tracking-widest">Total Pages</span>
                                    <span className="text-xs font-bold">{order.numberOfPages * order.numberOfCopies} total units</span>
                                  </div>
                                  <div className="pt-4 border-t border-white/10">
                                    <button 
                                      onClick={() => handleDownload(order)}
                                      className="w-full py-3 bg-secondary text-primary font-black rounded-xl hover:bg-secondary-dark transition-all flex items-center justify-center space-x-2"
                                    >
                                      <Download className="w-4 h-4" />
                                      <span>Download for Print</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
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
