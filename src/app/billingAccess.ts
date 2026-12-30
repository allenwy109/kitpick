"use client";
import { useSyncExternalStore } from "react";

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
export function useAccess(){
  return useSyncExternalStore(subscribe,()=>access,()=>null);
}
