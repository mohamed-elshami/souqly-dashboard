import { ArrowLeft, Eye, Pencil, Trash2 } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Link, NavLink } from "react-router";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/api";
import { imageUrl } from "@/lib/format";
import type { Image } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: string;
  description?: ReactNode;
  back?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start gap-3">
      <title>{`${title} · Souqly`}</title>
      {back && (
        <Button asChild variant="outline" size="icon">
          <Link to={back} aria-label="Back">
            <ArrowLeft />
          </Link>
        </Button>
      )}
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="ml-auto flex flex-wrap gap-2">{children}</div>
    </header>
  );
}

export function Thumb({ image, name, round }: { image: Image; name: string; round?: boolean }) {
  return (
    <Avatar size="lg" className={cn(!round && "rounded-md after:rounded-md")}>
      <AvatarImage src={imageUrl(image)} alt="" className={cn(!round && "rounded-md")} />
      <AvatarFallback className={cn(!round && "rounded-md")}>
        {name.slice(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}

/** Picture plus name, linking to the record. */
export function NameCell({
  to,
  name,
  image,
  round,
  subtitle,
}: {
  to: string;
  name: string;
  image: Image;
  round?: boolean;
  subtitle?: ReactNode;
}) {
  return (
    <Link to={to} className="group flex items-center gap-3">
      <Thumb image={image} name={name} round={round} />
      <span className="min-w-0">
        <span className="block max-w-64 truncate font-medium group-hover:underline">{name}</span>
        {subtitle && <span className="block text-xs text-muted-foreground">{subtitle}</span>}
      </span>
    </Link>
  );
}

export const RowActions = ({ children }: { children: ReactNode }) => (
  <div className="flex justify-end gap-1">{children}</div>
);

export function ViewButton({ to, label }: { to: string; label: string }) {
  return (
    <Button asChild variant="ghost" size="icon-sm">
      <Link to={to} aria-label={label} title={label}>
        <Eye />
      </Link>
    </Button>
  );
}

type IconButtonProps = ComponentProps<typeof Button> & { label: string };

export const EditButton = ({ label, ...props }: IconButtonProps) => (
  <Button variant="ghost" size="icon-sm" aria-label={label} title={label} {...props}>
    <Pencil />
  </Button>
);

export const DeleteButton = ({ label, ...props }: IconButtonProps) => (
  <Button variant="ghost" size="icon-sm" aria-label={label} title={label} {...props}>
    <Trash2 className="text-destructive" />
  </Button>
);

export function Confirm({
  trigger,
  title,
  description,
  action = "Delete",
  onConfirm,
}: {
  trigger: ReactNode;
  title: string;
  description: string;
  action?: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Label and value pairs for detail pages. */
export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="break-words">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RouteTabs({ tabs }: { tabs: { to: string; label: string; end?: boolean }[] }) {
  return (
    <nav className="flex gap-1 overflow-x-auto border-b">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          preventScrollReset
          className={({ isActive }) =>
            cn(
              "-mb-px border-b-2 px-3 py-2 text-sm whitespace-nowrap transition-colors",
              isActive
                ? "border-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

/** Loading and error states for a page that shows one record. */
export function PageState({ error, back }: { error: unknown; back: string }) {
  if (!error) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  return <PageHeader back={back} title="Couldn't load this page" description={errorMessage(error)} />;
}
