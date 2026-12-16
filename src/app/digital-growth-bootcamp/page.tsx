import { Header } from "@/components/layout/header";
import { Hero } from "@/components/sections/hero";
import { QualifierGrid } from "@/components/sections/qualifier-grid";
import { Syllabus } from "@/components/sections/syllabus";
import { Audience } from "@/components/sections/audience";
import { VideoTestimonials } from "@/components/sections/video-testimonials";
import { Mentor } from "@/components/sections/mentor";
import { Certificate } from "@/components/sections/certificate";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";
import { AutoRegistrationPopup } from "@/components/payment/AutoRegistrationPopup";
import { digitalGrowthBootcampContent } from "@/content/digitalGrowthBootcampCopy";

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Digital Growth Bootcamp | Do Originals",
  description: "2-Day Business Digital Growth Bootcamp for Small Business Owners.",
  openGraph: {
    title: "Digital Growth Bootcamp | Do Originals",
    description: "2-Day Business Digital Growth Bootcamp for Small Business Owners.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Growth Bootcamp | Do Originals",
    description: "2-Day Business Digital Growth Bootcamp for Small Business Owners.",
  }
};

export default function DigitalGrowthBootcampPage() {
  return (
    <main className="flex min-h-screen flex-col">
      <Header content={digitalGrowthBootcampContent} />
      <Hero content={digitalGrowthBootcampContent} />
      <QualifierGrid content={digitalGrowthBootcampContent} />
      <Syllabus content={digitalGrowthBootcampContent} />
      <Audience content={digitalGrowthBootcampContent} />
      <VideoTestimonials />
      <Mentor content={digitalGrowthBootcampContent} />
      <Certificate content={digitalGrowthBootcampContent} />
      <Faq content={digitalGrowthBootcampContent} />
      <FinalCta content={digitalGrowthBootcampContent} />
      <AutoRegistrationPopup
        course={digitalGrowthBootcampContent.course}
        badgeText="Live Bootcamp · Limited Seats"
      />
    </main>
  );
}
