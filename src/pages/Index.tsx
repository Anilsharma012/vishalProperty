import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Properties from "@/components/Properties";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import LiveChat from "@/components/LiveChat";
import InquiryDialog from "@/components/InquiryDialog";
import { useState, useEffect } from "react";

const Index = () => {
  const [showInquiry, setShowInquiry] = useState(false);

  useEffect(() => {
    // Show inquiry popup after 10 seconds
    const timer = setTimeout(() => {
      setShowInquiry(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <About />
        <Properties />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFloat />
      <LiveChat />
      <InquiryDialog open={showInquiry} onOpenChange={setShowInquiry} />
    </div>
  );
};

export default Index;
