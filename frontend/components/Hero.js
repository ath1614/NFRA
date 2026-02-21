export default function Hero({ title, subtitle, ctaText, ctaHref = '/dashboard' }) {
  return (
    <section className="py-20 text-center hero-section mb-12">
      <div className="flex items-center justify-center gap-4 mb-8">
        <div className="relative">
          <img 
            src="/yellowsense-logo.png" 
            alt="YellowSense Technologies" 
            className="w-20 h-20 border-4 border-black shadow-yellow-lg"
          />
          <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-yellow-400 border-2 border-black"></div>
        </div>
        <div className="text-left">
          <div className="text-3xl font-black tracking-tight">
            <span className="yellow-highlight">Yellow</span>Sense
          </div>
          <div className="text-sm font-bold uppercase tracking-wider text-gray-600">Technologies</div>
        </div>
      </div>
      <div className="inline-block mb-6 px-6 py-2 bg-black text-white font-bold uppercase text-xs tracking-widest border-2 border-black shadow-yellow">
        AI-Powered Analysis
      </div>
      <h1 className="text-6xl md:text-7xl font-black mb-6 tracking-tighter leading-none">
        {title}
      </h1>
      <p className="text-lg font-medium max-w-2xl mx-auto mb-10 text-gray-700 leading-relaxed">{subtitle}</p>
      <a href={ctaHref} className="btn-cta">
        {ctaText}
      </a>
    </section>
  )
}
