import type { ScopedProjectRef } from "@t3tools/contracts/environment";

import { projectKey } from "./entities.ts";

export interface ProjectSpace<Group> {
  /** Shares the key space of the thread list's project filter. */
  readonly key: string;
  readonly name: string;
  readonly groups: ReadonlyArray<Group>;
}

/** Machines store the name, so "work" on one and "Work" on another are the same space. */
export const projectSpaceKey = (name: string) => `space:${name.trim().toLowerCase()}`;

/** The spaces in use, by name. A project group belongs to every space one of its checkouts names. */
export function buildProjectSpaces<Group>(
  groups: ReadonlyArray<Group>,
  refsOf: (group: Group) => ReadonlyArray<ScopedProjectRef>,
  spaceByProject: ReadonlyMap<string, string>,
): ReadonlyArray<ProjectSpace<Group>> {
  const spaces = new Map<string, { key: string; name: string; groups: Group[] }>();
  for (const group of groups) {
    for (const ref of refsOf(group)) {
      const name = spaceByProject.get(projectKey(ref));
      if (name === undefined) continue;
      const key = projectSpaceKey(name);
      const space = spaces.get(key) ?? { key, name, groups: [] };
      if (!space.groups.includes(group)) space.groups.push(group);
      spaces.set(key, space);
    }
  }
  return [...spaces.values()].sort((left, right) => left.name.localeCompare(right.name));
}
