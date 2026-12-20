import { PROJECT_TOOLS } from "@/lib/project-tools";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ToolsPage() {
  const grouped = PROJECT_TOOLS.reduce<Record<string, string[]>>((acc, tool) => {
    acc[tool.category] = [...(acc[tool.category] ?? []), tool.name];
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <PageHeading
        title="Project tools"
        description="HTML, CSS, and JavaScript in the browser, with a Next.js server, PostgreSQL for the live app, and the PHP MySQL career app."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(grouped).map(([category, names]) => (
          <Card key={category}>
            <CardHeader>
              <CardTitle className="text-base">{category}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-1 text-sm">
                {names.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
