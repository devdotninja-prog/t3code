import { type ProjectSpace, projectSpaceKey } from "@t3tools/client-runtime/state/project-spaces";
import { T, useGT } from "gt-react";
import { useState } from "react";

import type { SidebarProjectSnapshot } from "~/sidebarProjectGrouping";
import { ProjectFavicon } from "../ProjectFavicon";
import { useSetProjectSpaces } from "../settings/useScopedSettings";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "../ui/dialog";
import { Input } from "../ui/input";

/** Creates a space, or edits `space`. Deleting one only takes its projects out of it. */
export function ProjectSpaceDialog(props: {
  readonly space: ProjectSpace<SidebarProjectSnapshot> | null;
  readonly spaces: readonly ProjectSpace<SidebarProjectSnapshot>[];
  readonly projectGroups: readonly SidebarProjectSnapshot[];
  /** Ticked when the dialog creates a space. */
  readonly initialProjectKeys: readonly string[];
  /** The saved space's key; null once it is deleted. */
  readonly onSaved: (spaceKey: string | null) => void;
  readonly onClose: () => void;
}) {
  const gt = useGT();
  const { space } = props;
  const setProjectSpaces = useSetProjectSpaces();
  const [name, setName] = useState(space?.name ?? "");
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(space?.groups.map((group) => group.projectKey) ?? props.initialProjectKeys),
  );
  const trimmedName = name.trim();
  const nameTaken = props.spaces.some(
    (other) => other.key !== space?.key && other.key === projectSpaceKey(trimmedName),
  );

  const save = (projectKeys: ReadonlySet<string>) => {
    const added = props.projectGroups.filter((group) => projectKeys.has(group.projectKey));
    const removed = space?.groups.filter((group) => !projectKeys.has(group.projectKey)) ?? [];
    // Projects that stay are left out, so one on an offline machine does not block the rest.
    const moved =
      trimmedName === space?.name ? added.filter((group) => !space.groups.includes(group)) : added;
    if (moved.length > 0 || removed.length > 0) {
      setProjectSpaces([
        { members: moved.flatMap((group) => group.memberProjects), space: trimmedName },
        { members: removed.flatMap((group) => group.memberProjects), space: "" },
      ]);
    }
    props.onSaved(added.length > 0 ? projectSpaceKey(trimmedName) : null);
    props.onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogPopup className="sm:max-w-md">
        <form
          className="flex min-h-0 flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            if (trimmedName && !nameTaken && selected.size > 0) save(selected);
          }}
        >
          <DialogHeader>
            <DialogTitle>{space ? gt`Edit space` : gt`New space`}</DialogTitle>
            <DialogDescription>
              <T>Switch to a space to see only the threads of its projects.</T>
            </DialogDescription>
          </DialogHeader>
          <DialogPanel>
            <Input
              autoFocus
              aria-label={gt`Space name`}
              placeholder={gt`Space name, such as Work`}
              value={name}
              maxLength={40}
              aria-invalid={nameTaken}
              onChange={(event) => setName(event.target.value)}
            />
            {nameTaken ? (
              <p role="alert" className="mt-1.5 text-xs text-destructive-foreground">
                <T>A space with this name already exists.</T>
              </p>
            ) : null}
            <div role="group" aria-label={gt`Projects`} className="mt-3 flex flex-col">
              {props.projectGroups.map((group) => {
                const otherSpace = props.spaces.find(
                  (other) => other.key !== space?.key && other.groups.includes(group),
                );
                return (
                  <label
                    key={group.projectKey}
                    className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent"
                  >
                    <Checkbox
                      checked={selected.has(group.projectKey)}
                      onCheckedChange={(checked) =>
                        setSelected((current) => {
                          const next = new Set(current);
                          if (checked) next.add(group.projectKey);
                          else next.delete(group.projectKey);
                          return next;
                        })
                      }
                    />
                    <ProjectFavicon project={group} className="size-4 shrink-0" />
                    <span dir="auto" className="min-w-0 flex-1 truncate">
                      {group.displayName}
                    </span>
                    {otherSpace ? (
                      <span dir="auto" className="max-w-32 truncate text-xs text-muted-foreground">
                        {otherSpace.name}
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>
          </DialogPanel>
          <DialogFooter>
            {space ? (
              <Button
                type="button"
                variant="destructive-outline"
                className="sm:mr-auto"
                onClick={() => save(new Set())}
              >
                <T>Delete space</T>
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={props.onClose}>
              <T>Cancel</T>
            </Button>
            <Button type="submit" disabled={!trimmedName || nameTaken || selected.size === 0}>
              {space ? gt`Save` : gt`Create space`}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
