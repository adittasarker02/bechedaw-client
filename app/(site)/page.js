import Hero from "@/components/home/Hero";
import FeaturedListings from "@/components/home/FeaturedListings";
import HowItWorks from "@/components/home/HowItWorks";
import PopularCategories from "@/components/home/PopularCategories";
import WhyChoose from "@/components/home/WhyChoose";
import Testimonials from "@/components/home/Testimonials";
import SellCta from "@/components/home/SellCta";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedListings />
      <HowItWorks />
      <PopularCategories />
      <WhyChoose />
      <Testimonials />
      <SellCta />
    </>
  );
}
