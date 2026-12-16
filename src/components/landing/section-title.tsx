export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-center text-[30px] leading-[1.15] font-extrabold tracking-[-0.02em] text-balance sm:text-[40px]">
      {children}
    </h2>
  );
}
