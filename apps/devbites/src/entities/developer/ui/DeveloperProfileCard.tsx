import type { ReactNode } from "react";
import {
  Building2,
  Calendar,
  ExternalLink,
  FileCode2,
  FolderGit2,
  Link2,
  MapPin,
  Users,
} from "lucide-react";
import { Badge, Card, CardBody } from "@portfolio/ui";
import { formatShortDate } from "@/shared";
import type { DeveloperProfile } from "../model/types";

/** Props de `DeveloperProfileCard`. */
export interface DeveloperProfileCardProps {
  profile: DeveloperProfile;
  fromCache?: boolean;
  actions?: ReactNode;
}

/** Tarjeta principal Bento del perfil de un desarrollador de GitHub. */
export function DeveloperProfileCard({
  profile,
  fromCache = false,
  actions,
}: DeveloperProfileCardProps) {
  const metrics = [
    {
      label: "Repositorios",
      value: profile.publicRepos,
      icon: FolderGit2,
    },
    {
      label: "Seguidores",
      value: profile.followers,
      icon: Users,
    },
    {
      label: "Siguiendo",
      value: profile.following,
      icon: Users,
    },
    {
      label: "Gists",
      value: profile.publicGists,
      icon: FileCode2,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardBody className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <img
              src={profile.avatarUrl}
              alt={`Avatar de ${profile.name ?? profile.login}`}
              width={80}
              height={80}
              className="size-20 shrink-0 rounded-card border border-separator bg-surface-elevated object-cover"
            />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-content-main">
                  {profile.name ?? profile.login}
                </h2>
                {fromCache && (
                  <Badge tone="neutral">En caché</Badge>
                )}
              </div>
              <p className="text-sm font-medium text-brand-primary">@{profile.login}</p>
              {profile.bio && (
                <p className="max-w-xl text-sm text-content-muted">{profile.bio}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-separator bg-surface-elevated px-3.5 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-section"
            >
              <span>Ver en GitHub</span>
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="sr-only">(abre en una nueva pestaña)</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-content-muted sm:text-sm">
          {profile.company && (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{profile.company}</span>
            </span>
          )}
          {profile.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>{profile.location}</span>
            </span>
          )}
          {profile.blogUrl && (
            <a
              href={profile.blogUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-brand-primary hover:underline"
            >
              <Link2 className="size-4 shrink-0" aria-hidden="true" />
              <span className="max-w-xs truncate">{profile.blogUrl}</span>
              <span className="sr-only">(abre en una nueva pestaña)</span>
            </a>
          )}
          {profile.createdAt && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>Miembro desde {formatShortDate(profile.createdAt)}</span>
            </span>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-control border border-separator bg-surface-elevated p-3.5"
            >
              <dt className="flex items-center gap-1.5 text-xs font-medium text-content-muted">
                <Icon className="size-3.5 text-brand-primary" aria-hidden="true" />
                <span>{label}</span>
              </dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-content-main">
                {value.toLocaleString("es-PE")}
              </dd>
            </div>
          ))}
        </dl>
      </CardBody>
    </Card>
  );
}
