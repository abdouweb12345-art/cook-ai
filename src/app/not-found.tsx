import Link from 'next/link';

export default function NotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-dvh flex-col items-center justify-center bg-[#faf6f0] px-6 text-center text-[#231f1d]">
        <h1 className="text-4xl font-bold text-[#3e5c45]">404</h1>
        <p className="mt-2 text-base text-[#5f564f]">الصفحة غير موجودة</p>
        <Link
          href="/ar"
          className="mt-6 rounded-xl bg-[#3e5c45] px-5 py-2.5 text-sm font-semibold text-[#faf6f0]"
        >
          العودة للرئيسية
        </Link>
      </body>
    </html>
  );
}
