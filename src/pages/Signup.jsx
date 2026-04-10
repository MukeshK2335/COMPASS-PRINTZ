import { Link } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, ArrowRight, CheckCircle } from 'lucide-react';
import logo from '../assets/COMPASS PRINTZ.png';

const Signup = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Account created successfully!');
  };

  return (
    <div className="min-h-screen pt-24 pb-16 bg-primary flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-navy-gradient opacity-50 z-0" />
      <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-secondary/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-secondary/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center space-x-3 mb-6 group">
            <img src={logo} alt="COMPASS PRINTZ" className="w-16 h-16 object-contain group-hover:scale-110 transition-transform duration-300" />
            <span className="text-4xl font-black text-white tracking-tighter">COMPASS PRINTZ</span>
          </Link>
          <h1 className="text-3xl font-black text-white mb-2">Create Account</h1>
          <p className="text-gray-400 font-medium">Join us for premium printing services.</p>
        </div>

        <div className="card p-10 bg-primary-light/30 backdrop-blur-xl border border-primary-light/50 shadow-2xl relative overflow-hidden group">
          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="space-y-3">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Full Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-secondary transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <input
                  required
                  type="text"
                  className="w-full pl-12 pr-4 py-4 bg-primary/50 border-2 border-primary-light rounded-2xl focus:border-secondary focus:bg-primary-light/50 focus:outline-none transition-all duration-300 font-medium text-white placeholder:text-gray-600"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-secondary transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  required
                  type="email"
                  className="w-full pl-12 pr-4 py-4 bg-primary/50 border-2 border-primary-light rounded-2xl focus:border-secondary focus:bg-primary-light/50 focus:outline-none transition-all duration-300 font-medium text-white placeholder:text-gray-600"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-secondary transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  required
                  type="password"
                  className="w-full pl-12 pr-4 py-4 bg-primary/50 border-2 border-primary-light rounded-2xl focus:border-secondary focus:bg-primary-light/50 focus:outline-none transition-all duration-300 font-medium text-white placeholder:text-gray-600"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-start space-x-2 text-xs text-gray-400 py-2">
              <CheckCircle className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
              <p>By creating an account, you agree to our Terms of Service and Privacy Policy.</p>
            </div>

            <button
              type="submit"
              className="btn-primary w-full py-4 text-xl shadow-2xl shadow-secondary/20 flex items-center justify-center space-x-3 group"
            >
              <span>Sign Up</span>
              <UserPlus className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            <p className="text-gray-400 font-medium">
              Already have an account?{' '}
              <Link to="/login" className="text-secondary font-black hover:text-secondary-dark transition-colors inline-flex items-center space-x-1">
                <span>Log In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
