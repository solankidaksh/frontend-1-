import Button from '../UI/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../UI/Card';
import { CheckCircle2, Heart, MessageSquare, Shield } from 'lucide-react';

export default function LandingPage({ onGetStarted, onSignIn, onProfileClick }) {
  return (
    <div className="min-h-screen" style={{ background: 'transparent', position: 'relative', zIndex: 10 }}>
      {/* Header */}
      <header className="border-b border-border sticky top-0 z-50" style={{ background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
        <div className="container mx-auto px-4 py-6">
          <div className="items-center justify-between flex">
            <div className="flex items-center gap-2">
              <Heart className="w-8 h-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Novus</h1>
            </div>
            <nav className="hidden md:flex gap-8">
              <a href="#" onClick={(e) => { e.preventDefault(); onProfileClick(); }} className="text-foreground hover:text-primary transition-colors font-medium">Profile</a>
              <a href="#" className="text-foreground hover:text-primary transition-colors">Dashboard</a>
              <a href="#" className="text-foreground hover:text-primary transition-colors">Patients</a>
              <a href="#" className="text-foreground hover:text-primary transition-colors">Reports</a>
            </nav>
            <Button onClick={onSignIn} className="bg-primary hover:bg-accent text-primary-foreground">Sign In</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 text-balance">
              Modern Healthcare Management
            </h2>
            <p className="text-lg text-white mb-8 text-pretty">
              Streamline patient care with our intuitive medical platform. Built with healthcare professionals in mind.
            </p>
            <div className="flex gap-4">
              <Button
                onClick={onGetStarted}
                className="bg-primary hover:bg-accent text-primary-foreground text-lg px-8 py-6"
              >
                Get Started
              </Button>
              <Button variant="outline" className="text-lg px-8 py-6">
                Learn More
              </Button>
            </div>
          </div>
          <div className="rounded-xl p-6 border border-primary/20 flex justify-center items-center" style={{ width: "380px", height: "280px", margin: "0 auto", background: "rgba(37, 99, 235, 0.1)", backdropFilter: "blur(10px)" }}>
            <Heart className="w-24 h-24 text-white opacity-80 heart-beat" />
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section className="py-20" style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-white mb-12 text-center text-balance">Key Features</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: 'Secure', desc: 'HIPAA compliant data protection' },
              { icon: Heart, title: 'Patient-Centric', desc: 'Designed for patient outcomes' },
              { icon: MessageSquare, title: 'Communication', desc: 'Seamless team collaboration' },
              { icon: CheckCircle2, title: 'Efficient', desc: 'Streamlined workflows' },
            ].map((feature, idx) => (
              <Card key={idx} className="border-border/50 hover:border-primary/50 transition-colors" style={{ background: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}>
                <CardHeader>
                  <feature.icon className="w-8 h-8 text-primary mb-3" />
                  <CardTitle className="text-foreground">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="text-primary-foreground py-20" style={{ background: 'rgba(37, 99, 235, 0.8)', backdropFilter: 'blur(10px)' }}>
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[
              { stat: '50K+', label: 'Active Patients' },
              { stat: '99.9%', label: 'Uptime' },
              { stat: '24/7', label: 'Support' },
            ].map((item, idx) => (
              <div key={idx}>
                <p className="text-4xl font-bold mb-2">{item.stat}</p>
                <p className="text-primary-foreground/90">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="border-primary/20" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)' }}>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl text-foreground mb-4">Ready to Transform Your Practice?</CardTitle>
            <CardDescription className="text-lg text-white">
              Join healthcare providers nationwide using MediCare to improve patient outcomes.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-4">
            <Button
              onClick={onGetStarted}
              className="bg-primary hover:bg-accent text-primary-foreground px-8 py-6 text-lg"
            >
              Start Free Trial
            </Button>
            <Button variant="outline" className="px-8 py-6 text-lg">
              Schedule Demo
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12" style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)' }}>
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers'] },
              { title: 'Resources', links: ['Docs', 'Support', 'Community'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Compliance'] },
            ].map((col, idx) => (
              <div key={idx}>
                <h3 className="font-semibold text-foreground mb-4">{col.title}</h3>
                <ul className="space-y-2">
                  {col.links.map((link, lidx) => (
                    <li key={lidx}>
                      <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 MediCare. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

