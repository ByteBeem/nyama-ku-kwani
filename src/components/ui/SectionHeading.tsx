
type Props = {
  eyebrow: string;
  title: string;
  description?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
}: Props) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="section-label mb-4">{eyebrow}</p>

      <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 leading-7 text-[#A3A3A3]">
          {description}
        </p>
      )}
    </div>
  );
}
