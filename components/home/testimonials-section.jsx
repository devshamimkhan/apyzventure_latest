import TestimonialsSlider from "@/components/home/testimonials-slider";
import SectionHeading from "@/components/home/SectionHeading";

export default function TestimonialsSection({ stories = [] }) {
  if (!stories.length) return null;

  return (
    <section className="bg-[#f8faff] px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          tag={"Testimonials"}
          title={"Investor Success Story"}
          sub={""}
        />
        <TestimonialsSlider stories={stories} />
      </div>
    </section>
  );
}
