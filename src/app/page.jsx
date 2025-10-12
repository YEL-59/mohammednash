import Hero from "@/components/Hero";
import FeaturedProduct from "@/components/home/FeaturedProduct";
import AvailableOffers from "@/components/home/AvailableOffers";
import OurReviews from "@/components/home/OurReviews";
import Support from "@/components/home/Support";
import PopularVideo from "@/components/home/PopularVideo";
import BlogPost from "@/components/home/BlogPost";
import NewsLetter from "@/components/home/NewsLetter";
import { Suspense } from "react";
export default function Home() {
  return (
    <div className="space-y-8">
      <Suspense fallback={<div>Loading...</div>}>
        <Hero />
      </Suspense>
      {/* <FeaturedProduct/> */}
        <FeaturedProduct />
      <AvailableOffers />
      <OurReviews />
      <Support />
      <BlogPost />
      <PopularVideo />
      <NewsLetter />
      {/* <Dialog open={true}>
        <DialogTrigger asChild>
          <Button variant="outline">Open OTP Verification</Button>
        </DialogTrigger>
        <DialogContent className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
          <OtpVerify />
        </DialogContent>
      </Dialog> */}
    </div>
  );
}
