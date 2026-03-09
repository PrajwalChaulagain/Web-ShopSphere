import { ArrowRight, ShoppingBag } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative min-h-[80vh] flex items-center bg-slate-950 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-gradient-to-tr from-purple-500/10 to-transparent blur-3xl opacity-50 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-slate-300 text-sm font-medium">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              New Collection 2026
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight tracking-tight">
              Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">Style</span> with ShopSphere
            </h1>

            <p className="text-xl text-slate-400 max-w-xl leading-relaxed">
              Experience the fusion of timeless heritage and contemporary global trends. Curated collections for those who dare to stand out.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button className="group relative flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-full font-bold transition-all duration-300 shadow-lg shadow-primary/25 hover:-translate-y-1">
                Explore Collection
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-white px-8 py-4 rounded-full font-bold transition-all duration-300 hover:border-white/20">
                <ShoppingBag className="w-5 h-5 text-primary" />
                Featured Items
              </button>
            </div>

            <div className="flex items-center gap-8 pt-6 border-t border-white/5">
              <div>
                <p className="text-2xl font-bold text-white">10k+</p>
                <p className="text-sm text-slate-500">Premium Products</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <p className="text-2xl font-bold text-white">50k+</p>
                <p className="text-sm text-slate-500">Happy Customers</p>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <p className="text-2xl font-bold text-white">4.9/5</p>
                <p className="text-sm text-slate-500">Customer Rating</p>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="relative z-10 rounded-2xl overflow-hidden border border-white/10 bg-white/5 p-4 backdrop-blur-sm shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop"
                alt="Fashion Header"
                className="rounded-xl w-full h-[600px] object-cover"
              />
              <div className="absolute top-8 right-8 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl shadow-xl animate-bounce-slow">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <ShoppingBag className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-300 font-medium">Top Quality</p>
                    <p className="text-sm text-white font-bold">Premium Crafted</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Abstract Shapes */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  )
}

