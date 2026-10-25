export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="flex flex-col">{children}</main>;
}
