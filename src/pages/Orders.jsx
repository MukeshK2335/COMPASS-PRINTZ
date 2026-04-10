import { IndianRupee, Clock, Package, CheckCircle, Truck, ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const Orders = () => {
  const mockOrders = [
    {
      id: 'ORD-2026-001',
      fileName: 'Project_Report_v2.pdf',
      paperSize: 'A4',
      printType: 'Color',
      copies: 5,
      totalPrice: 250,
      status: 'Delivered',
      date: 'April 08, 2026',
    },
    {
      id: 'ORD-2026-002',
      fileName: 'Poster_Design_Final.png',
      paperSize: 'A3',
      printType: 'Color',
      copies: 2,
      totalPrice: 40,
      status: 'Printing',
      date: 'April 09, 2026',
    },
    {
      id: 'ORD-2026-003',
      fileName: 'Exam_Notes.docx',
      paperSize: 'A4',
      printType: 'BW',
      copies: 10,
      totalPrice: 20,
      status: 'Pending',
      date: 'April 10, 2026',
    },
  ];

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Pending':
        return { bg: 'bg-amber-100', text: 'text-amber-700', icon: Clock };
      case 'Printing':
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: Package };
      case 'Ready':
        return { bg: 'bg-purple-100', text: 'text-purple-700', icon: CheckCircle };
      case 'Delivered':
        return { bg: 'bg-green-100', text: 'text-green-700', icon: Truck };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700', icon: Clock };
    }
  };

  return (
    <div className="pt-24 pb-20 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 space-y-6 md:space-y-0">
          <div>
            <h1 className="text-5xl font-black text-primary mb-3">My Orders</h1>
            <p className="text-xl text-gray-500 font-medium">Track your active and previous print jobs at COMPASS PRINTZ.</p>
          </div>
          <div className="flex space-x-4">
            <button className="px-8 py-4 border-2 border-gray-200 bg-white rounded-2xl font-black text-gray-500 hover:border-primary hover:text-primary transition-all shadow-sm">
              Export History
            </button>
            <Link to="/print" className="btn-primary py-4 px-8 text-lg">New Order</Link>
          </div>
        </div>

        <div className="space-y-8">
          {mockOrders.map((order) => {
            const statusStyle = getStatusStyles(order.status);
            const StatusIcon = statusStyle.icon;

            return (
              <div key={order.id} className="card p-10 bg-white border border-gray-100 group transition-all duration-500 hover:scale-[1.02] shadow-xl">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-8 lg:space-y-0">
                  <div className="flex items-center space-x-8">
                    <div className={`p-6 rounded-[2rem] ${statusStyle.bg} ${statusStyle.text} group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                      <StatusIcon className="w-10 h-10" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-4 mb-2">
                        <span className="text-sm font-black text-secondary uppercase tracking-[0.2em]">{order.id}</span>
                        <span className="text-gray-200">/</span>
                        <span className="text-sm text-gray-400 font-bold uppercase tracking-widest">{order.date}</span>
                      </div>
                      <h3 className="text-3xl font-black text-primary group-hover:text-secondary transition-colors leading-tight">{order.fileName}</h3>
                      <div className="flex flex-wrap gap-6 mt-4">
                        {[
                          { label: 'Size', value: order.paperSize },
                          { label: 'Type', value: order.printType },
                          { label: 'Qty', value: `${order.copies} Copies` }
                        ].map((spec, i) => (
                          <div key={i} className="flex items-center space-x-2">
                            <span className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_10px_rgba(255,184,0,0.5)]" />
                            <span className="text-sm font-black text-gray-500 uppercase tracking-widest">{spec.label}:</span>
                            <span className="text-sm font-black text-primary">{spec.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center space-y-6 md:space-y-0 md:space-x-12 w-full lg:w-auto pt-8 lg:pt-0 border-t lg:border-t-0 border-gray-50">
                    <div className="text-left md:text-right">
                      <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Total Amount</p>
                      <div className="flex items-center text-3xl font-black text-primary">
                        <IndianRupee className="w-6 h-6 text-secondary" />
                        <span>{order.totalPrice.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className={`px-6 py-3 rounded-2xl ${statusStyle.bg} ${statusStyle.text} font-black text-sm uppercase tracking-[0.1em] shadow-sm`}>
                        {order.status}
                      </div>
                      <button className="p-4 bg-gray-50 text-gray-400 rounded-2xl hover:bg-primary hover:text-white transition-all duration-300 shadow-sm">
                        <Download className="w-6 h-6" />
                      </button>
                      <button className="p-4 bg-secondary/10 text-secondary rounded-2xl hover:bg-secondary hover:text-primary transition-all duration-300 group/btn shadow-sm">
                        <ArrowRight className="w-6 h-6 group-hover/btn:translate-x-2 transition-transform duration-300" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Orders;
