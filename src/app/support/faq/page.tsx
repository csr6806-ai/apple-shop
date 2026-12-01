import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import FAQ from "@/components/home/FAQ";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "FAQ 전체",
  description: `${BRAND.name} 자주 묻는 질문 전체 목록`,
};

export default function SupportFaqPage() {
  return (
    <div className="bg-cream">
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-12">
        <Breadcrumbs
          items={[
            { label: "홈", href: "/" },
            { label: "고객센터", href: "/support" },
            { label: "FAQ 전체" },
          ]}
        />
      </div>
      <FAQ variant="full" />
    </div>
  );
}
