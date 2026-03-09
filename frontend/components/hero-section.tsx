export function HeroSection() {
  return (
    <section className="relative bg-gradient-to-r from-slate-900 to-slate-800 text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl">
          <h1 className="text-5xl font-bold mb-6 leading-tight">ShopSphere Premium Fashion Destination</h1>
          <p className="text-xl text-slate-200 mb-8">
            Discover traditional and contemporary clothing that celebrates craftsmanship and modern style.
          </p>
          <div className="flex gap-4">
            <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-lg font-semibold transition-colors">
              Shop Now
            </button>
            <button className="border-2 border-white hover:bg-white hover:text-slate-900 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              Learn More
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
