// ====================================================================
// Landing Page - Blue theme with ArcheLab logo
// ====================================================================

import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen relative">
      {/* Background Image with Lighter Overlay */}
      <div 
  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
  style={{
    backgroundImage: "url('/background.jpg')",  // Update with your image filename
  }}
>
        {/* Lighter, more subtle overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 via-slate-900/60 to-blue-800/70"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Navbar - White background */}
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              {/* Left: Logo */}
              <div className="flex items-center space-x-3">
                <img 
                  src="/logo.png"
                  alt="ArcheLab Logo" 
                  className="h-14 w-auto object-contain"
                />
              </div>
              
              {/* Right: Login & Get Started */}
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-blue-600 font-semibold transition px-4 py-2"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold transition shadow-lg"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
              AI-Powered Market Research
              <br />
              <span className="text-blue-400">for Ghanaian Entrepreneurs</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white mb-10 max-w-4xl mx-auto leading-relaxed drop-shadow-md">
              Validate your business idea with comprehensive market analysis, competitor insights, 
              and funding opportunities - all powered by artificial intelligence.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-xl font-bold text-lg transition shadow-2xl hover:shadow-blue-500/50"
              >
                Start Free Research →
              </Link>
              <Link
                to="/login"
                className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 px-10 py-4 rounded-xl font-bold text-lg transition border-2 border-white/50"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>

         
         

        {/* Features Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-8 border border-white/30 hover:bg-white/20 transition shadow-xl">
              <div className="text-5xl mb-4">📊</div>
              <h3 className="text-2xl font-bold text-white mb-4">Market Analysis</h3>
              <p className="text-white/90 leading-relaxed">
                Get detailed insights into your Total Addressable Market (TAM), market size, 
                and growth potential in the Ghanaian market.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-8 border border-white/30 hover:bg-white/20 transition shadow-xl">
              <div className="text-5xl mb-4">🏢</div>
              <h3 className="text-2xl font-bold text-white mb-4">Competitor Insights</h3>
              <p className="text-white/90 leading-relaxed">
                Understand your competition with AI-powered analysis of competitors, 
                market positioning, and competitive advantages.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-8 border border-white/30 hover:bg-white/20 transition shadow-xl">
              <div className="text-5xl mb-4">💰</div>
              <h3 className="text-2xl font-bold text-white mb-4">Funding Opportunities</h3>
              <p className="text-white/90 leading-relaxed">
                Discover grants, loans, and investment opportunities tailored to your 
                business and industry in Ghana.
              </p>
            </div>

          </div>
        </div>

        {/* How It Works Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-16 drop-shadow-lg">How It Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            <div className="text-center">
              <div className="bg-blue-600 w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-6 shadow-2xl">
                1
              </div>
              <h4 className="text-xl font-bold text-white mb-3">Sign Up</h4>
              <p className="text-white/80">Create your free account in seconds</p>
            </div>

            <div className="text-center">
              <div className="bg-blue-600 w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-6 shadow-2xl">
                2
              </div>
              <h4 className="text-xl font-bold text-white mb-3">Describe Your Idea</h4>
              <p className="text-white/80">Tell us about your business concept</p>
            </div>

            <div className="text-center">
              <div className="bg-blue-600 w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-6 shadow-2xl">
                3
              </div>
              <h4 className="text-xl font-bold text-white mb-3">AI Analysis</h4>
              <p className="text-white/80">Our AI researches your market</p>
            </div>

            <div className="text-center">
              <div className="bg-blue-600 w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-6 shadow-2xl">
                4
              </div>
              <h4 className="text-xl font-bold text-white mb-3">Get Results</h4>
              <p className="text-white/80">Receive comprehensive insights</p>
            </div>

          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="bg-white/15 backdrop-blur-lg rounded-3xl p-12 border border-white/30 shadow-2xl">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Validate Your Business Idea?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join hundreds of Ghanaian entrepreneurs who trust ArcheLab for market research.
            </p>
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-5 rounded-xl font-bold text-xl transition shadow-2xl hover:shadow-blue-500/50 inline-block"
            >
              Start Your Free Research Now →
            </Link>
          </div>
        </div>

        {/* Footer - White background for logo visibility */}
        <footer className="bg-white shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <img 
                  src="/logo.png"
                  alt="ArcheLab Logo" 
                  className="h-16 w-auto object-contain"
                />
              </div>
              <p className="text-gray-700 mb-2 font-semibold">© 2024 ArcheLab. All rights reserved.</p>
              <p className="text-sm text-gray-600">Empowering Ghanaian entrepreneurs with AI-powered insights.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
