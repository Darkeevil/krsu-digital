// Feature flags: IT can switch modules off per environment (FEATURE_<NAME>=false). Checked in proxy.ts.
export const MODULES = { alumni: "/alumni", careers: "/alumni/careers", mentorship: "/alumni/mentorship", events: "/events", research: "/research", international: "/international", assistant: "/assistant", admin: "/admin" } as const;
export type Module = keyof typeof MODULES;
export const enabled = (m: Module) => process.env[`FEATURE_${m.toUpperCase()}`] !== "false";
export function disabledFor(path: string) {
  return (Object.entries(MODULES) as [Module, string][]).sort((a, b) => b[1].length - a[1].length).find(([m, p]) => (path === p || path.startsWith(p + "/")) && !enabled(m))?.[0];
}
