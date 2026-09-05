import { IndianRupee, Clock, Package, CheckCircle, Truck, ArrowRight, Download, Filter, Search, Plus, TrendingUp, ShoppingBag, Calendar, Loader2, FileText, ChevronDown, ChevronUp, MapPin, ExternalLink, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getUserOrders } from '../firebaseService';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const result = await getUserOrders(user.uid);
          setOrders(result.orders);
        } catch (err) {
          console.error("Error fetching orders: ", err);
          setError('Failed to load orders');
        }
      } else {
        setOrders([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const stats = [
    { label: 'Active Orders', value: orders.filter(o => o.status !== 'Delivered').length.toString(), icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Completed', value: orders.filter(o => o.status === 'Delivered').length.toString(), icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Total Spent', value: `₹${orders.reduce((acc, curr) => acc + curr.price, 0).toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-secondary', bg: 'bg-secondary/10' },
  ];

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Pending':
        return { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Clock, label: 'Order Pending' };
      case 'Printing':
        return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Package, label: 'Currently Printing' };
      case 'Ready':
        return { color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/20', icon: CheckCircle, label: 'Ready for Pickup' };
      case 'Delivered':
        return { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: Truck, label: 'Order Delivered' };
      default:
        return { color: 'text-gray-500', bg: 'bg-gray-500/10', border: 'border-gray-500/20', icon: Clock, label: status };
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
    <div className="pt-24 pb-20 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-12 space-y-8 lg:space-y-0">
          <div className="space-y-2">
            <h1 className="text-5xl font-black text-primary tracking-tight">
              My <span className="text-secondary underline decoration-4 underline-offset-8">Orders</span>
            </h1>
            <p className="text-lg text-gray-500 font-medium max-w-xl">
              Manage your print jobs and track their progress in real-time.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button className="flex items-center space-x-3 px-6 py-4 bg-white border border-gray-200 rounded-2xl font-black text-gray-600 hover:border-secondary hover:text-primary transition-all shadow-sm hover:shadow-md">
              <Filter className="w-5 h-5" />
              <span>Filter</span>
            </button>
            <Link to="/print" className="btn-primary py-4 px-8 text-lg flex items-center space-x-3">
              <Plus className="w-6 h-6" />
              <span>New Print Job</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center space-x-5">
              <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl`}>
                <stat.icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-primary">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Filter Bar */}
        <div className="relative mb-10 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-300 group-focus-within:text-secondary transition-colors" />
          <input 
            type="text" 
            placeholder="Search by order ID or file name..." 
            className="w-full pl-16 pr-6 py-6 bg-white border border-gray-100 rounded-3xl font-bold text-primary focus:outline-none focus:ring-4 focus:ring-secondary/10 focus:border-secondary transition-all shadow-sm"
          />
        </div>

        {/* Orders List */}
        <div className="space-y-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="w-12 h-12 text-secondary animate-spin" />
              <p className="text-xl font-black text-primary animate-pulse">Loading your orders...</p>
            </div>
          ) : error ? (
            <div className="bg-white rounded-[2.5rem] p-20 border border-gray-100 shadow-xl text-center space-y-6">
              <p className="text-2xl font-black text-red-500">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="btn-primary inline-flex py-4 px-10 text-lg"
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-[2.5rem] p-20 border border-gray-100 shadow-xl text-center space-y-6">
              <div className="bg-gray-50 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto">
                <ShoppingBag className="w-12 h-12 text-gray-200" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-primary mb-2">No orders yet</h3>
                <p className="text-gray-400 font-bold max-w-sm mx-auto">Looks like you haven't placed any orders yet. Start your first print job today!</p>
              </div>
              <Link to="/print" className="btn-primary inline-flex py-4 px-10 text-lg">
                Start Printing
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const config = getStatusConfig(order.status);
              const StatusIcon = config.icon;
              const isExpanded = expandedOrder === order.docId;

              return (
                <div key={order.docId} className="group relative bg-white rounded-[2.5rem] border border-gray-100 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
                  {/* Decorative Side Bar */}
                  <div className={`absolute left-0 top-0 bottom-0 w-2 ${config.bg.replace('/10', '')} transition-all duration-500 group-hover:w-3`} />
                  
                  <div className="p-8 lg:p-10">
                    <div className="flex flex-col lg:flex-row justify-between gap-10">
                      {/* Left: Order Info */}
                      <div className="flex-grow space-y-8">
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="bg-primary px-5 py-2 rounded-xl">
                            <span className="text-sm font-black text-secondary uppercase tracking-[0.2em]">{order.orderId}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-400 bg-gray-50 px-4 py-2 rounded-xl">
                            <Calendar className="w-4 h-4" />
                            <span className="text-xs font-black uppercase tracking-widest">{formatDate(order.createdAt)}</span>
                          </div>
                          <div className={`${config.bg} ${config.color} ${config.border} border px-5 py-2 rounded-xl flex items-center space-x-2`}>
                            <StatusIcon className="w-4 h-4" />
                            <span className="text-xs font-black uppercase tracking-widest">{config.label}</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-3xl font-black text-primary group-hover:text-secondary transition-colors duration-300 flex items-center gap-4">
                            <ShoppingBag className="w-8 h-8 text-gray-200 group-hover:text-secondary/30 transition-colors" />
                            {order.fileName || 'Document'}
                          </h3>
                          
                          <div className="flex flex-wrap gap-8">
                            {[
                              { label: 'Paper Size', value: order.paperSize, icon: Package },
                              { label: 'Print Type', value: order.colorOrBW, icon: Filter },
                              { label: 'Quantity', value: `${order.numberOfCopies} Copies`, icon: Plus },
                              { label: 'Pages', value: `${order.numberOfPages} Pages`, icon: FileText }
                            ].map((spec, i) => (
                              <div key={i} className="flex flex-col space-y-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{spec.label}</span>
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm font-black text-primary">{spec.value}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Progress Bar (Only for non-delivered) */}
                        {order.status !== 'Delivered' && (
                          <div className="space-y-3 max-w-md pt-4">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Printing Progress</span>
                              <span className={`text-xs font-black ${config.color}`}>{order.progress || 0}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${config.bg.replace('/10', '')} transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.1)]`} 
                                style={{ width: `${order.progress || 0}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right: Actions & Price */}
                      <div className="flex flex-col justify-between items-end min-w-[200px] lg:border-l border-gray-50 lg:pl-10">
                        <div className="text-right space-y-2">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Order Total</p>
                          <div className="flex items-center justify-end text-4xl font-black text-primary">
                            <IndianRupee className="w-8 h-8 text-secondary" />
                            <span>{order.price?.toLocaleString('en-IN') || 0}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4 w-full lg:w-auto pt-8 lg:pt-0">
                          {order.fileURL && (
                            <a 
                              href={order.fileURL} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex-1 lg:flex-none p-5 bg-gray-50 text-gray-400 rounded-2xl hover:bg-primary hover:text-white transition-all duration-300 shadow-sm group/btn"
                            >
                              <Download className="w-6 h-6 group-hover/btn:scale-110 transition-transform" />
                            </a>
                          )}
                          <button 
                            onClick={() => setExpandedOrder(isExpanded ? null : order.docId)}
                            className="flex-[3] lg:flex-none px-8 py-5 bg-secondary/10 text-secondary rounded-2xl hover:bg-secondary hover:text-primary font-black transition-all duration-300 flex items-center justify-center space-x-3 shadow-sm group/btn"
                          >
                            <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                            {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details Section */}
                    {isExpanded && (
                      <div className="mt-10 pt-10 border-t border-gray-50 animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                          <div className="space-y-4">
                            <div className="flex items-center space-x-3 text-primary">
                              <MapPin className="w-5 h-5 text-secondary" />
                              <h4 className="font-black uppercase tracking-widest text-xs">Delivery Address</h4>
                            </div>
                            <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 space-y-3">
                              <div className="flex items-start space-x-3">
                                <div className="mt-1 bg-white p-2 rounded-lg shadow-sm"><MapPin className="w-4 h-4 text-secondary" /></div>
                                <p className="text-sm font-bold text-primary leading-relaxed">
                                  {order.address || 'Address not provided'}
                                </p>
                              </div>
                              {order.phone && (
                                <div className="flex items-center space-x-3 pt-2 border-t border-gray-100">
                                  <div className="bg-white p-2 rounded-lg shadow-sm"><Phone className="w-4 h-4 text-secondary" /></div>
                                  <p className="text-sm font-black text-primary">{order.phone}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center space-x-3 text-primary">
                              <ExternalLink className="w-5 h-5 text-secondary" />
                              <h4 className="font-black uppercase tracking-widest text-xs">Order Timeline</h4>
                            </div>
                            <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                              <div className="relative pl-8">
                                <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-green-500 border-4 border-white shadow-sm" />
                                <p className="text-xs font-black text-primary">Order Placed</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase">{formatDate(order.createdAt)}</p>
                              </div>
                              <div className="relative pl-8">
                                <div className={`absolute left-0 top-1 w-4 h-4 rounded-full ${order.progress >= 50 ? 'bg-green-500' : 'bg-gray-200'} border-4 border-white shadow-sm`} />
                                <p className="text-xs font-black text-primary">Processing & Printing</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase">{order.progress >= 50 ? 'Completed' : 'Pending'}</p>
                              </div>
                              <div className="relative pl-8">
                                <div className={`absolute left-0 top-1 w-4 h-4 rounded-full ${order.status === 'Ready' || order.status === 'Delivered' ? 'bg-green-500' : 'bg-gray-200'} border-4 border-white shadow-sm`} />
                                <p className="text-xs font-black text-primary">Ready for Collection</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase">{order.status === 'Ready' || order.status === 'Delivered' ? 'Ready' : 'In Progress'}</p>
                              </div>
                            </div>

                            {/* Delivery Tracking Details inside View Details */}
                            {(order.deliveryId || order.deliveryProvider) && (
                              <div className="mt-6 pt-6 border-t border-gray-100">
                                <div className="flex items-center space-x-3 mb-4">
                                  <Truck className="w-4 h-4 text-secondary" />
                                  <h4 className="font-black uppercase tracking-widest text-[10px] text-gray-400">Tracking Info</h4>
                                </div>
                                <div className="bg-white p-4 rounded-2xl border border-gray-100 space-y-3">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Provider</span>
                                    <span className="text-xs font-bold text-primary">{order.deliveryProvider || 'In-House'}</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Tracking ID</span>
                                    <span className="text-xs font-black text-secondary bg-secondary/5 px-2 py-1 rounded-lg">{order.deliveryId}</span>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center space-x-3 text-primary">
                              <IndianRupee className="w-5 h-5 text-secondary" />
                              <h4 className="font-black uppercase tracking-widest text-xs">Payment Summary</h4>
                            </div>
                            <div className="bg-primary p-6 rounded-[2rem] text-white">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold opacity-60">Status</span>
                                <span className="text-xs font-black uppercase tracking-widest text-secondary">Paid</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold opacity-60">Method</span>
                                <span className="text-xs font-black uppercase tracking-widest">Online Payment</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
