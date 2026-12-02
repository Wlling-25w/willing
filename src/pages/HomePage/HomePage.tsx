import Navbar from '@/components/Navbar';
import FloatingContact from '@/components/FloatingContact';
import MediaGuard from '@/components/MediaGuard';
import CoverSection from './sections/CoverSection';
import AboutSection from './sections/AboutSection';
import ExperienceSection from './sections/ExperienceSection';
import ContactSection from './sections/ContactSection';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <FloatingContact />
      <MediaGuard />
      <main>
        <CoverSection />
        <AboutSection />
        <ExperienceSection />
        <ContactSection />
      </main>
    </div>
  );
}
