export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='min-h-screen flex items-center justify-center'>
      <div className='absolute inset-0 bg-black/20' />
      <div className='relative max-w-md w-full'>{children}</div>
    </div>
  );
}
