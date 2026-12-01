import FAQ from "@/components/home/FAQ";
import FarmStory from "@/components/home/FarmStory";
import Hero from "@/components/home/Hero";
import ProductSection from "@/components/home/ProductSection";
import Reviews from "@/components/home/Reviews";
import ValueBanner from "@/components/home/ValueBanner";

export default function Home() {
  return (
    <>
      <Hero />
      <ValueBanner />
      <FarmStory />
      <ProductSection />
      <Reviews />
      <FAQ />
    </>
  );
}
