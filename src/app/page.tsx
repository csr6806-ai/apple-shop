import Cultivation from "@/components/home/Cultivation";
import FAQ from "@/components/home/FAQ";
import FarmGallery from "@/components/home/FarmGallery";
import FarmStory from "@/components/home/FarmStory";
import Hero from "@/components/home/Hero";
import HomeJumpNav from "@/components/home/HomeJumpNav";
import HomeRecentlyViewed from "@/components/home/HomeRecentlyViewed";
import ProductSection from "@/components/home/ProductSection";
import Reviews from "@/components/home/Reviews";
import SeasonGuide from "@/components/home/SeasonGuide";
import ValueBanner from "@/components/home/ValueBanner";

export default function Home() {
  return (
    <>
      <HomeJumpNav />
      <Hero />
      <ValueBanner />
      <FarmStory />
      <SeasonGuide />
      <ProductSection />
      <Cultivation />
      <FarmGallery />
      <Reviews />
      <FAQ variant="preview" previewLimit={5} />
      <HomeRecentlyViewed />
    </>
  );
}
