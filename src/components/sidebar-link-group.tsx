import catalog from "@/lib/catalog.json";
import { SidebarLink } from "@/components/ui/sidebar";

export default function SidebarLinkGroup({ title }: { title: "Design Tokens" | "Components" }) {
  return (
    <nav aria-label={title} className="flex flex-col">
      <p className="mb-2 font-semibold uppercase tracking-tighter opacity-75">{title}</p>
      {catalog.filter(({ group }) => group === title).map(({ name, slug }) => (
        <SidebarLink key={slug} link={{ label: name, href: `/${slug}` }} />
      ))}
    </nav>
  );
}
