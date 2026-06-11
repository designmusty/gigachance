import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.maintenance.metaTitle };
}

export default async function MaintenancePage() {
  const dict = await getDictionary();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFF8F2] px-4 text-center">
      <p className="text-6xl mb-6">🔧</p>
      <h1 className="font-bold text-3xl text-[#1A0A0A] mb-3">
        {dict.maintenance.title}
      </h1>
      <p className="text-[#1A0A0A]/70 text-lg max-w-md">
        {dict.maintenance.message}
      </p>
      <p className="mt-8 text-sm text-[#1A0A0A]/40">
        Giga Tacos Morges &mdash;{" "}
        <a
          href="https://instagram.com/gigatacos_morges"
          className="underline hover:text-[#CC1414]"
          target="_blank"
          rel="noopener noreferrer"
        >
          @gigatacos_morges
        </a>
      </p>
    </div>
  );
}
