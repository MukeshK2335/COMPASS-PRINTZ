import { Mail, Phone, MapPin, Send, Instagram, Twitter, Facebook, Globe } from 'lucide-react';

const Contact = () => {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Thank you for contacting us! We will get back to you shortly.');
  };

  return (
    <div className="pt-24 pb-20 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto mb-20 space-y-6">
          <div className="inline-block px-4 py-2 bg-primary/5 rounded-full">
            <span className="text-primary font-black uppercase tracking-widest text-sm">Contact Support</span>
          </div>
          <h1 className="text-6xl font-black text-primary leading-tight tracking-tighter">Get in <span className="text-secondary">Touch</span></h1>
          <p className="text-gray-500 text-xl font-medium">Have questions or special requests? We're here to help you with all your printing needs at COMPASS PRINTZ.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Info */}
          <div className="lg:col-span-1 space-y-8">
            <div className="card p-10 bg-primary text-white border-none shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-secondary/20 transition-colors duration-500" />
              
              <h2 className="text-3xl font-black mb-12 relative z-10 border-b border-white/10 pb-8">Information</h2>
              
              <div className="space-y-12 relative z-10">
                <div className="flex items-start space-x-6 group/item">
                  <div className="bg-secondary p-4 rounded-2xl group-hover/item:scale-110 transition-transform duration-300 shadow-lg shadow-secondary/20">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-black text-secondary uppercase tracking-widest text-xs mb-3">Our Address</h4>
                    <p className="text-gray-300 font-medium text-lg leading-relaxed">123 Printing Street, Tech Hub,<br />New York, NY 10001</p>
                  </div>
                </div>

                <div className="flex items-start space-x-6 group/item">
                  <div className="bg-secondary p-4 rounded-2xl group-hover/item:scale-110 transition-transform duration-300 shadow-lg shadow-secondary/20">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-black text-secondary uppercase tracking-widest text-xs mb-3">Phone Number</h4>
                    <p className="text-gray-300 font-medium text-lg leading-relaxed">+1 (555) 123-4567<br />Mon-Fri 9am to 6pm</p>
                  </div>
                </div>

                <div className="flex items-start space-x-6 group/item">
                  <div className="bg-secondary p-4 rounded-2xl group-hover/item:scale-110 transition-transform duration-300 shadow-lg shadow-secondary/20">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-black text-secondary uppercase tracking-widest text-xs mb-3">Email Address</h4>
                    <p className="text-gray-300 font-medium text-lg leading-relaxed">support@compassprintz.com<br />contact@compassprintz.com</p>
                  </div>
                </div>
              </div>

              <div className="pt-12 mt-12 border-t border-white/10 relative z-10">
                <h4 className="font-black text-secondary uppercase tracking-widest text-xs mb-8">Follow Us</h4>
                <div className="flex space-x-4">
                  {[Instagram, Twitter, Facebook, Globe].map((Icon, i) => (
                    <a key={i} href="#" className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-white hover:bg-secondary hover:text-primary transition-all duration-300">
                      <Icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="card p-12 bg-white border border-gray-100 shadow-2xl relative overflow-hidden group">
              <h2 className="text-3xl font-black text-primary mb-12">Send us a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-4">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Full Name</label>
                    <input
                      required
                      type="text"
                      className="w-full px-8 py-5 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:border-primary focus:bg-white focus:outline-none transition-all duration-300 font-black text-primary placeholder:text-gray-300"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Email Address</label>
                    <input
                      required
                      type="email"
                      className="w-full px-8 py-5 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:border-primary focus:bg-white focus:outline-none transition-all duration-300 font-black text-primary placeholder:text-gray-300"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Subject</label>
                  <input
                    required
                    type="text"
                    className="w-full px-8 py-5 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:border-primary focus:bg-white focus:outline-none transition-all duration-300 font-black text-primary placeholder:text-gray-300"
                    placeholder="What's this about?"
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Message</label>
                  <textarea
                    required
                    rows="6"
                    className="w-full px-8 py-5 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:border-primary focus:bg-white focus:outline-none transition-all duration-300 font-black text-primary placeholder:text-gray-300 resize-none"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full py-6 text-2xl shadow-2xl shadow-secondary/20 flex items-center justify-center space-x-4 group"
                >
                  <span>Send Message</span>
                  <Send className="w-6 h-6 transition-transform duration-300 group-hover:translate-x-2 group-hover:-translate-y-2" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
