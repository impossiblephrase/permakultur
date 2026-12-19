import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import PageHead from "@/components/PageHead";
import PlantLibrary from "@/components/PlantLibrary";

export const metadata: Metadata = { title: "Pustaka Tanaman" };

export default async function PlantsPage() {
  const { plants } = await getContent();
  return (
    <>
      <PageHead eyebrow="Pustaka tanaman" title="Siapa mengisi lapis yang mana" lead="Daftar tanaman yang cocok untuk kebun permakultur tropis, lengkap dengan lapis hutan pangan, fungsinya di kebun, dan bulan tanam yang disarankan." />
      <section className="mx-auto max-w-6xl px-5">
        <PlantLibrary plants={plants} />
      </section>
    </>
  );
}
