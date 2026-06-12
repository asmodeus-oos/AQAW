import Link from 'next/link';
import { ArrowRight, Lock, MessageSquare, Shield } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b border-border bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <Link className="flex items-center justify-center" href="#">
          <span className="text-2xl font-bold tracking-tighter">AQA</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/login">
            Login
          </Link>
          <Link className="text-sm font-medium hover:underline underline-offset-4" href="/register">
            Get Started
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 flex items-center justify-center">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none max-w-3xl">
                  Ask Anything. <br />
                  <span className="text-accent">Stay Anonymous.</span>
                </h1>
                <p className="mx-auto max-w-[700px] text-secondary md:text-xl/relaxed lg:text-2xl/relaxed">
                  The premium anonymous Q&A platform. Connect with your audience and receive honest feedback.
                </p>
              </div>
              <div className="space-x-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center btn-premium bg-primary text-primary-foreground shadow transition-colors hover:bg-primary/90"
                >
                  Create Your Link
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link
                  href="#features"
                  className="inline-flex items-center justify-center btn-premium border border-border bg-white text-primary shadow-sm hover:bg-accent/5"
                >
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-white flex items-center justify-center">
          <div className="container px-4 md:px-6">
            <div className="grid gap-12 lg:grid-cols-3">
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-accent/10 rounded-2xl">
                  <Lock className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Total Privacy</h3>
                <p className="text-secondary">
                  Your identity is protected. Send and receive questions with complete peace of mind.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-accent/10 rounded-2xl">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold">AI Moderation</h3>
                <p className="text-secondary">
                  Our advanced Gemini AI filters spam, abuse, and toxicity before it ever reaches you.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-accent/10 rounded-2xl">
                  <MessageSquare className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Permanent Links</h3>
                <p className="text-secondary">
                  Get your own unique aqa.app/ask/yourname link and share it on your social profiles.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-border bg-white">
        <p className="text-xs text-secondary">© 2026 AQA. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4" href="/terms">
            Terms of Service
          </Link>
          <Link className="text-xs hover:underline underline-offset-4" href="/privacy">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
