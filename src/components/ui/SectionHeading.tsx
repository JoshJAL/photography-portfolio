export interface SectionHeadingProps {
  as?: 'h1' | 'h2';
  children: React.ReactNode;
  eyebrow?: string;
  id?: string;
}

export default function SectionHeading({ as = 'h2', children, eyebrow, id }: SectionHeadingProps) {
  const Tag = as;

  return (
    <div id={id} className='flex scroll-mt-28 flex-col gap-2'>
      {eyebrow ? <p className='text-sm font-medium tracking-widest text-champagne uppercase'>{eyebrow}</p> : null}
      <Tag className='font-display text-balance'>{children}</Tag>
      <div aria-hidden='true' className='h-0.5 w-16 rounded-full bg-linear-to-r from-naples-yellow to-bittersweet' />
    </div>
  );
}
