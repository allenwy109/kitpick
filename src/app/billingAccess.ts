"use client";
import { useLayoutEffect, useSyncExternalStore } from "react";

// In-memory only. A checkout receipt is never sufficient for access.
type Access = { verify:()=>Promise<boolean> };
let access:Access|null=null;
const listeners=new Set<()=>void>();
export function publish(next:Access|null){
  access=next;
  listeners.forEach(fn=>fn());
}
function subscribe(fn:()=>void){
  listeners.add(fn);
  return ()=>{listeners.delete(fn)};
}
const projectKey = "aiotfy-billing-project";
let currentProject: string | null = null;

export function readProject() {
  return currentProject && sessionStorage.getItem(projectKey) === currentProject
    ? currentProject : null;
}

export function useAccess(sources: readonly unknown[]){
  // The workbench replaces sources only on file changes. Keep file data local.
  useLayoutEffect(() => {
    if (!process.env.NEXT_PUBLIC_BILLING_SANDBOX) return;
    try {
      if (!sources[0]) {
        sessionStorage.removeItem(projectKey);
        return;
      }
      const id = crypto.randomUUID();
      sessionStorage.setItem(projectKey, id);
      currentProject = id;
    } catch {
      // Storage may be disabled. Free exports must still work.
      return;
    }
    return () => {
      currentProject = null;
      try { sessionStorage.removeItem(projectKey); } catch { /* Storage was disabled. */ }
    };
  }, [sources]);
  return useSyncExternalStore(subscribe,()=>access,()=>null);
}
