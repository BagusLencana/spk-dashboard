export default function PrintLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-black">
      <main className="mx-auto w-full max-w-[1120px] px-6 py-8">
        {children}
      </main>
    </div>
  );
}
