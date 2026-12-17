"use client";

import Link from "next/link";
import type { ApplicationStatus } from "@prisma/client";
import { updateApplicationStatus } from "@/app/actions/applications";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
} from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export type KanbanApplication = {
  id: string;
  title: string;
  status: ApplicationStatus;
  company: { name: string };
};

export function KanbanBoard({ applications }: { applications: KanbanApplication[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {APPLICATION_STATUSES.map((status) => {
        const column = applications.filter((a) => a.status === status);
        return (
          <Card key={status} className="flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-sm font-medium">
                {APPLICATION_STATUS_LABELS[status]}
                <Badge variant="secondary">{column.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 pt-0">
              <ScrollArea className="h-[420px] pr-2">
                <ul className="space-y-2">
                  {column.map((app) => (
                    <li key={app.id} className="rounded-md border bg-background p-3">
                      <Link
                        href={`/applications/${app.id}`}
                        className="font-medium hover:underline"
                      >
                        {app.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">{app.company.name}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {APPLICATION_STATUSES.filter((s) => s !== status).map((next) => (
                          <form key={next} action={updateApplicationStatus.bind(null, app.id, next)}>
                            <Button type="submit" variant="ghost" size="sm" className="h-7 px-2 text-xs">
                              → {APPLICATION_STATUS_LABELS[next]}
                            </Button>
                          </form>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}