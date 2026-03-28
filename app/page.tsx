import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import styles from "./page.module.css";
import Link from "next/link";
import { ArrowRight, Layers, Zap, Database } from "lucide-react";

export default function LandingPage() {
  const { userId } = auth();
  
  // If user is already authenticated, don't show the marketing page, drop them into the app
  if (userId) {
    redirect("/workflow");
  }

  return (
    <div className={styles.container}>
      {/* Navigation */}
      <nav className={styles.nav}>
        <div className={styles.logo}>
          <div className={styles.logoIcon} />
          <span>NextFlow</span>
        </div>
        <div className={styles.navActions}>
          <SignInButton mode="modal" forceRedirectUrl="/workflow">
            <button className={styles.signInBtn}>Log in</button>
          </SignInButton>
          <SignUpButton mode="modal" forceRedirectUrl="/workflow">
            <button className={styles.signUpBtn}>Sign up</button>
          </SignUpButton>
        </div>
      </nav>

      {/* Hero Section */}
      <main className={styles.main}>
        <div className={styles.heroBackground}>
           <div className={styles.glowBlob1} />
           <div className={styles.glowBlob2} />
        </div>
        
        <section className={styles.hero}>
          <div className={styles.pillBadge}>
            <span className={styles.pillPulse} />
            NextFlow v1.0 is now live
          </div>
          <h1 className={styles.headline}>
            Build Complex AI Workflows, <span className={styles.gradientText}>Visually.</span>
          </h1>
          <p className={styles.subheadline}>
            The ultimate drag-and-drop serverless engine to compose LLM chains, process dynamic media, and automate heavy-duty infrastructure without writing a single line of backend code.
          </p>
          <div className={styles.heroActions}>
            <SignUpButton mode="modal" forceRedirectUrl="/workflow">
              <button className={styles.primaryCta}>
                Get Started for Free
                <ArrowRight size={18} className={styles.btnIcon} />
              </button>
            </SignUpButton>
            <Link href="https://github.com/lucifer4330k/Galaxy-ai-intern" target="_blank" className={styles.secondaryCta}>
              View Documentation
            </Link>
          </div>
        </section>

        {/* Feature Grid */}
        <section className={styles.features}>
          <div className={styles.featureCard}>
            <div className={styles.featureIconWrapper}><Layers className={styles.featureIcon} size={24} /></div>
            <h3>Unified DAG Engine</h3>
            <p>Design multi-branch logic, image generation, and LLM text inferences all interconnected via a reactive canvas.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIconWrapper}><Zap className={styles.featureIcon} size={24} /></div>
            <h3>Serverless Scaling</h3>
            <p>Every node runs completely asynchronously on heavily distributed cloud infrastructure. Scale gracefully from Day 1.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIconWrapper}><Database className={styles.featureIcon} size={24} /></div>
            <h3>Persistent Results</h3>
            <p>Our persistent Postgres architecture automatically saves every single historical workflow state perfectly.</p>
          </div>
        </section>
      </main>
      
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>© 2026 NextFlow Engine. All rights reserved.</p>
          <p style={{ marginTop: "12px", color: "#a855f7" }}>Made with love by devil ❤️</p>
        </div>
      </footer>
    </div>
  );
}
