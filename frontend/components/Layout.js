export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <header className="header sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img 
                src="/yellowsense-logo.png" 
                alt="YellowSense Technologies" 
                className="w-12 h-12 border-2 border-black"
              />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-yellow-400 border border-black"></div>
            </div>
            <div>
              <div className="text-xl font-black tracking-tight">
                <span className="yellow-highlight">Yellow</span>Sense Technologies
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-gray-600">NFRA Compliance Suite</div>
            </div>
          </div>
        </div>
        <nav className="flex items-center gap-2">
          <a href="/">Home</a>
          <a href="/dashboard">Dashboard</a>
          <a href="/tutorial">Tutorial</a>
        </nav>
      </header>

      <main className="flex-1 w-full px-8 py-12 max-w-7xl mx-auto">{children}</main>

      <footer className="py-8 border-t-4 border-black bg-white">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img 
                  src="/yellowsense-logo.png" 
                  alt="YellowSense Technologies" 
                  className="w-10 h-10 border-2 border-black"
                />
                <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-yellow-400 border border-black"></div>
              </div>
              <div>
                <div className="text-sm font-black">
                  <span className="yellow-highlight">Yellow</span>Sense Technologies
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-gray-600">
                  © {new Date().getFullYear()} All Rights Reserved
                </div>
              </div>
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Powered by AI • NFRA Compliance
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
