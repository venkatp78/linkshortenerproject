import { auth } from '@clerk/nextjs/server'
import { ExternalLink, Link2 } from 'lucide-react'
import { DeleteLinkDialog } from '@/components/dashboard/delete-link-dialog'
import { LinkFormDialog } from '@/components/dashboard/link-form-dialog'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getLinksByUserId } from '@/data/links'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export default async function DashboardPage() {
  const { userId } = await auth.protect()
  const links = await getLinksByUserId(userId)

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Your links</h1>
          <p className="text-sm text-muted-foreground">
            Create, edit and delete your short links.
          </p>
        </div>
        <LinkFormDialog />
      </div>

      {links.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Link2 />
            </EmptyMedia>
            <EmptyTitle>No links yet</EmptyTitle>
            <EmptyDescription>
              Create your first short link to see it here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <LinkFormDialog />
          </EmptyContent>
        </Empty>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All links</CardTitle>
            <CardDescription>
              {links.length} {links.length === 1 ? 'link' : 'links'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Short code</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-24 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell>
                      <Badge variant="secondary">{link.shortCode}</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs sm:max-w-md">
                      <a
                        href={link.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 hover:underline"
                      >
                        <span className="truncate">{link.originalUrl}</span>
                        <ExternalLink
                          aria-hidden="true"
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                      </a>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {dateFormatter.format(link.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <LinkFormDialog
                          link={{
                            id: link.id,
                            originalUrl: link.originalUrl,
                            shortCode: link.shortCode,
                          }}
                        />
                        <DeleteLinkDialog
                          id={link.id}
                          shortCode={link.shortCode}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  )
}
