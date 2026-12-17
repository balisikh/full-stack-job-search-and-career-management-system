import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { createCompany } from "@/app/actions/companies";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function CompaniesPage() {
  const user = await requireUser();
  const companies = await prisma.company.findMany({
    where: { userId: user.id },
    include: { _count: { select: { applications: true, contacts: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-8">
      <PageHeading title="Companies" description="Organizations you are tracking." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add company</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createCompany} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input id="website" name="website" type="url" placeholder="https://" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={3} />
            </div>
            <Button type="submit" className="md:col-span-2 w-fit">
              Save company
            </Button>
          </form>
        </CardContent>
      </Card>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Applications</TableHead>
            <TableHead>Contacts</TableHead>
            <TableHead>Website</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((c) => (
            <TableRow key={c.id}>
              <TableCell className="font-medium">{c.name}</TableCell>
              <TableCell>{c._count.applications}</TableCell>
              <TableCell>{c._count.contacts}</TableCell>
              <TableCell>
                {c.website ? (
                  <a href={c.website} className="underline" target="_blank" rel="noreferrer">
                    Link
                  </a>
                ) : (
                  "—"
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}