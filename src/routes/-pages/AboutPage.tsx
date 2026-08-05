import GlassPanel from '@/components/ui/GlassPanel';
import SectionHeading from '@/components/ui/SectionHeading';
import TiltCard from '@/components/ui/TiltCard';

export default function AboutPage() {
  return (
    <article className='rise-in'>
      <section className='gap-6'>
        <SectionHeading as='h1' eyebrow='About the work'>
          The eye behind the lens.
        </SectionHeading>
        <TiltCard className='max-w-4xl rounded-2xl' innerClassName='rounded-2xl' scale={1.01} tiltMax={4}>
          <GlassPanel tint='dark-cyan' className='space-y-5 text-base leading-8 text-white/80'>
            <p>
              This portfolio is a living archive of photographic work, organized chronologically to trace the evolution
              of a visual practice. Each monthly collection is curated to capture a specific mood, place, or moment in
              time.
            </p>
          </GlassPanel>
        </TiltCard>
      </section>
    </article>
  );
}
