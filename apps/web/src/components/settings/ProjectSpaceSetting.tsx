import { useGT } from "gt-react";
import { useRef } from "react";

import { Input } from "../ui/input";
import { SettingsRow } from "./settingsLayout";
import { useSettingsScope } from "./SettingsScopeContext";
import {
  useScopedSettings,
  useScopedSettingsMixed,
  useUpdateScopedSettings,
} from "./useScopedSettings";

export function ProjectSpaceSetting() {
  const gt = useGT();
  const { space } = useScopedSettings();
  const { targets } = useSettingsScope();
  const mixed = useScopedSettingsMixed(["space"]);
  const updateSettings = useUpdateScopedSettings();
  const edited = useRef(false);
  const scopeKey = targets.map((target) => `${target.environmentId}:${target.projectId}`).join(",");
  const title = gt({ context: "named set of projects, such as Work" })`Space`;
  return (
    <SettingsRow
      serverScoped
      settingKeys={["space"]}
      title={title}
      description={gt`Projects with the same space, such as Work, can be shown on their own in the sidebar.`}
      control={
        <Input
          key={`${scopeKey}:${mixed}:${space}`}
          size="sm"
          className="w-full sm:w-64"
          aria-label={title}
          maxLength={40}
          placeholder={
            mixed
              ? gt({ context: "values differ across targets" })`Mixed`
              : gt({ context: "no space is set" })`None`
          }
          defaultValue={mixed ? "" : space}
          onChange={() => {
            edited.current = true;
          }}
          onBlur={(event) => {
            const value = event.target.value.trim();
            if (edited.current && (mixed || value !== space)) updateSettings({ space: value });
            edited.current = false;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
          }}
        />
      }
    />
  );
}
