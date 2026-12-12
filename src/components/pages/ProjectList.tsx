import { getProjects } from "@/lib/content";
import { getDict } from "@/i18n";
import { type Locale } from "@/lib/routes";
import { CONTAINER_WIDE } from "@/lib/site";
import { FilterGrid } from "@/components/FilterGrid";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCard } from "@/components/cards";

// Trang danh sách để riêng file với ProjectDetail: nếu chung file, bundler gộp JS phía client của
// trang chi tiết (video, ảnh phóng to trong MDX) vào trang danh sách.
export async function ProjectsPage({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const projects = await getProjects(locale);
  const industries = [...new Set(projects.map((p) => p.industry))];
  return (
    <div className={`${CONTAINER_WIDE} pb-8`}>
      <PageHeader title={t.projects.title} lead={t.projects.lead} />
      <FilterGrid
        label={t.projects.filterIndustry}
        allLabel={t.ui.all}
        options={industries.map((v) => ({
          value: v,
          label: t.enums.industry[v],
        }))}
        cats={projects.map((p) => [p.industry])}
        unit={t.projects.unit}
        className="md:grid-cols-2"
      >
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} p={p} locale={locale} priority={i === 0} />
        ))}
      </FilterGrid>
    </div>
  );
}
