import BlogSection from '@/components/home/BlogSection';
import HeroSection from '@/components/home/HeroSection';
import NewsletterSection from '@/components/home/NewsletterSection';
import ProjectsSection from '@/components/home/ProjectsSection';
import StatsSection from '@/components/home/StatsSection';
import TestimonialsSection from '@/components/home/testimonials-section';
import WhyUsSection from '@/components/home/WhyUsSection';

export default function HomePageClient({ content, projects, blogs, successStories = [] }) {
  return (
    <div className="min-h-screen bg-[#f8faff]">
      <HeroSection hero={content.hero} />
      <StatsSection stats={content.stats} />
      <ProjectsSection section={content.projectsSection} projects={projects} />
      <WhyUsSection whyUs={content.whyUs} />
      <TestimonialsSection stories={successStories} />
      <BlogSection blogSection={content.blogSection} blogs={blogs} />
      <NewsletterSection newsletter={content.newsletter} />
    </div>
  );
}
