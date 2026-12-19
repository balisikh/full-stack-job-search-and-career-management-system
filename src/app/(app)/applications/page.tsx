import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_STYLES } from "@/lib/constants";
import { PageHeading } from "@/components/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KanbanBoard } from "@/components/kanban-board";

export default async function ApplicationsPage() {
  const user = await requireUser();
  const applications = await prisma.application.findMany({
    where: { userId: user.id },
    include: { company: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <PageHeading
        title="Applications"
        description="Track every role from saved posting to offer."
        actions={
          <Link
            href="/applications/new"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            New application
          </Link>
        }
      />

      <Tabs defaultValue="kanban">
        <TabsList>
          <TabsTrigger value="kanban">Board</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
        </TabsList>
        <TabsContent value="kanban" className="mt-4">
          <KanbanBoard applications={applications} />
        </TabsContent>
        <TabsContent value="list" className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {applications.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>
                    <Link href={`/applications/${app.id}`} className="font-medium underline">
                      {app.title}
                    </Link>
                  </TableCell>
                  <TableCell>{app.company.name}</TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${APPLICATION_STATUS_STYLES[app.status].badge}`}
                    >
                      {APPLICATION_STATUS_LABELS[app.status]}
                    </span>
                  </TableCell>
                  <TableCell>{app.updatedAt.toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>
    </div>
  );
}