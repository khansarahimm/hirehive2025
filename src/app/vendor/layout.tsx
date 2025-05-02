import { VendorNavbar } from "@/components/vendor/navbar/VendorNavbar";

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <VendorNavbar />
      <main>{children}</main>
    </>
  );
}
