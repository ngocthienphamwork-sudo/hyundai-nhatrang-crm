import "./style.css";
export const metadata = { title: "Nha Trang • CRM" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
