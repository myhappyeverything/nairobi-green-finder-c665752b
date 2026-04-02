import { Link } from 'react-router-dom';
import { MapPin, Truck, ArrowRight, Recycle, Leaf, Search } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { MATERIAL_TYPES } from '@/lib/constants';
import { useLandingStats } from '@/hooks/useData';

const features = [
  {
    icon: Search,
    title: 'Find Drop-off Points',
    description: 'Locate the nearest recycling spot on an interactive map with real-time distance calculations.',
  },
  {
    icon: Truck,
    title: 'Book a Pickup',
    description: 'Browse recyclers who come to your doorstep. Schedule via WhatsApp or phone in seconds.',
  },
  {
    icon: Leaf,
    title: 'Community Powered',
    description: 'Anyone can submit new spots and recyclers. Together we build a greener city.',
  },
];

export default function LandingPage() {
  const { data: landingStats } = useLandingStats();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="container relative py-10 md:py-16">
          <div className="max-w-2xl mx-auto text-center">
            <div className="animate-slide-up">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide uppercase text-primary bg-primary/10 px-4 py-2 rounded-2xl mb-6">
                <Recycle className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Like the Yellow Pages. But for recycling.</span>
                <span className="sm:hidden text-center leading-snug">Like the Yellow Pages.<br />But for recycling.</span>
              </span>
            </div>

            <h1 className="animate-slide-up-delay-1 text-4xl md:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
              Find it.{' '}
              <span className="text-primary">Recycle it.</span>
            </h1>

            <p className="animate-slide-up-delay-2 mt-6 text-lg md:text-xl text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Find recycling drop-off spots near you, or connect with pickup services - all in one place.
            </p>

            <div className="animate-slide-up-delay-3 mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/map">
                <Button size="lg" className="text-base px-8 h-12 rounded-full shadow-lg shadow-primary/20">
                  <MapPin className="h-4 w-4 mr-2" />
                  Find Recycling Spots
                </Button>
              </Link>
              <Link to="/pickup-recyclers">
                <Button size="lg" variant="outline" className="text-base px-8 h-12 rounded-full">
                  <Truck className="h-4 w-4 mr-2" />
                  Pickup Services
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md mx-auto">
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-black text-foreground">{landingStats?.spots ?? '—'}</div>
              <div className="text-xs text-muted-foreground mt-1">Recycling Spots</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-black text-foreground">{MATERIAL_TYPES.length}</div>
              <div className="text-xs text-muted-foreground mt-1">Materials Tracked</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-black text-foreground">{landingStats?.recyclers ?? '—'}</div>
              <div className="text-xs text-muted-foreground mt-1">Pickup Services</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-10 border-t bg-muted/30">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">How it works</h2>
            <p className="text-muted-foreground mt-2">Three simple ways to recycle</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="group relative bg-card border rounded-2xl p-6 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground text-lg leading-tight">{f.title}</h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-8">
        <div className="container">
          <div className="relative overflow-hidden bg-primary rounded-3xl p-8 md:p-12 text-center">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_hsl(155_40%_55%_/_0.3),_transparent_60%)]" />
            <div className="relative">
              <h2 className="text-2xl md:text-3xl font-bold text-primary-foreground">
                Know a recycling spot?
              </h2>
              <p className="text-primary-foreground/80 mt-2 max-w-md mx-auto">
                Help your community by adding it to our directory. No account needed.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link to="/submit">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full px-8">
                    Submit a Spot
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
                <Link to="/submit-recycler">
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full px-8 border-primary-foreground/30 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
                  >
                    Add a Recycler
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
