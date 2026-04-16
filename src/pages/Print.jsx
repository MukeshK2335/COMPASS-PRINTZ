import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import PriceCalculator from '../components/PriceCalculator';
import { ShoppingBag, ChevronRight, Settings, Layout, Layers, Hash, FileText, Loader2 } from 'lucide-react';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { createOrder, validateOrderInput, calculatePrice } from '../firebaseService';

const Print = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const [paperSize, setPaperSize] = useState('A4');
  const [printType, setPrintType] = useState('Black & White');
  const [copies, setCopies] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const totalPrice = calculatePrice(paperSize, printType, pages, copies);

  const handleOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('Please log in to place an order');
      return;
    }

    if (!file) {
      setError('Please upload a file first!');
      return;
    }

    const orderData = {
      uid: user.uid,
      colorOrBW: printType,
      paperSize,
      numberOfPages: pages,
      numberOfCopies: copies,
      price: totalPrice,
      file: file,
      fileName: file.name
    };

    const validation = validateOrderInput(orderData);
    if (!validation.isValid) {
      setError(validation.errors.join(', '));
      return;
    }

    setLoading(true);
    try {
      const result = await createOrder(orderData);
      
      if (result.success) {
        alert(`Order placed successfully! Order ID: ${result.orderId}`);
        navigate('/orders');
      }
    } catch (err) {
      console.error("Error placing order: ", err);
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 text-sm text-gray-400 mb-10">
          <Link to="/" className="hover:text-primary transition-colors font-bold">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-primary font-black uppercase tracking-widest">Print Service</span>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-600 font-bold text-center">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-10">
            <div className="card p-10 bg-white border border-gray-100 shadow-xl">
              <h2 className="text-3xl font-black text-primary mb-10 flex items-center space-x-4">
                <div className="bg-secondary/10 p-3 rounded-2xl"><Layout className="w-8 h-8 text-secondary" /></div>
                <span>Upload your document</span>
              </h2>
              <FileUpload onFileSelect={setFile} />
              {file && (
                <p className="mt-4 text-sm font-bold text-green-600">
                  ✓ File selected: {file.name}
                </p>
              )}
            </div>

            <div className="card p-10 bg-white border border-gray-100 shadow-xl">
              <h2 className="text-3xl font-black text-primary mb-10 flex items-center space-x-4">
                <div className="bg-secondary/10 p-3 rounded-2xl"><Settings className="w-8 h-8 text-secondary" /></div>
                <span>Print Configuration</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Paper Size */}
                <div className="space-y-5">
                  <label className="text-xs font-black text-gray-500 flex items-center space-x-2 uppercase tracking-[0.2em]">
                    <Layers className="w-4 h-4 text-secondary" />
                    <span>Paper Size</span>
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {['A4', 'A3', 'A2'].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPaperSize(size)}
                        className={`py-4 rounded-2xl border-2 font-black text-lg transition-all duration-300 ${
                          paperSize === size
                            ? 'border-secondary bg-secondary/5 text-primary shadow-lg shadow-secondary/10'
                            : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Print Type */}
                <div className="space-y-5">
                  <label className="text-xs font-black text-gray-500 flex items-center space-x-2 uppercase tracking-[0.2em]">
                    <Settings className="w-4 h-4 text-secondary" />
                    <span>Print Type</span>
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { id: 'Black & White', label: 'B/W' },
                      { id: 'Color', label: 'Color' },
                    ].map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setPrintType(type.id)}
                        className={`py-4 rounded-2xl border-2 font-black text-lg transition-all duration-300 ${
                          printType === type.id
                            ? 'border-secondary bg-secondary/5 text-primary shadow-lg shadow-secondary/10'
                            : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Copies */}
                <div className="space-y-5">
                  <label className="text-xs font-black text-gray-500 flex items-center space-x-2 uppercase tracking-[0.2em]">
                    <Hash className="w-4 h-4 text-secondary" />
                    <span>Number of Copies</span>
                  </label>
                  <div className="flex items-center space-x-6">
                    <button
                      onClick={() => setCopies(Math.max(1, copies - 1))}
                      className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-2xl hover:bg-primary-light shadow-lg shadow-primary/20 transition-all"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={copies}
                      onChange={(e) => setCopies(parseInt(e.target.value) || 1)}
                      className="w-24 h-14 text-center rounded-2xl border-2 border-gray-100 font-black text-2xl focus:border-secondary focus:outline-none"
                    />
                    <button
                      onClick={() => setCopies(copies + 1)}
                      className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-2xl hover:bg-primary-light shadow-lg shadow-primary/20 transition-all"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Pages */}
                <div className="space-y-5">
                  <label className="text-xs font-black text-gray-500 flex items-center space-x-2 uppercase tracking-[0.2em]">
                    <FileText className="w-4 h-4 text-secondary" />
                    <span>Total Pages</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={pages}
                    onChange={(e) => setPages(parseInt(e.target.value) || 1)}
                    placeholder="Enter total pages"
                    className="w-full h-14 px-6 rounded-2xl border-2 border-gray-100 font-black text-xl focus:border-secondary focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Price Calculator Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            <div className="sticky top-28">
              <PriceCalculator
                paperSize={paperSize}
                printType={printType}
                copies={copies}
                pages={pages}
              />
              <button
                onClick={handleOrder}
                disabled={loading || !user}
                className={`btn-primary w-full py-6 text-2xl mt-8 shadow-[0_20px_50px_rgba(255,184,0,0.3)] flex items-center justify-center space-x-4 group ${loading || !user ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : (
                  <ShoppingBag className="w-8 h-8 transition-transform duration-300 group-hover:scale-110" />
                )}
                <span>{loading ? 'Processing Order...' : 'Place Order Now'}</span>
              </button>
              {!user && (
                <p className="text-center text-sm font-bold text-red-500 mt-4">
                  Please log in to place an order
                </p>
              )}
              <p className="text-center text-sm font-bold text-gray-400 mt-6 uppercase tracking-widest">
                100% Satisfaction Guarantee
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Print;
