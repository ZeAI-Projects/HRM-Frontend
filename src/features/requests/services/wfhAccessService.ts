import { storageService } from "@/services/storage/localStorage";

/*
 * One common on/off switch for WFH requests, set by the HR Manager and applied
 * to everyone, the HR Manager included. No backend contract exists yet, so it
 * is kept in browser storage and is on by default.
 * The server must enforce this once an endpoint exists.
 */
const STORAGE_KEY = "zeka_wfh_all_disabled_v1";

export const wfhAccessService = {
  isEnabled(): boolean {
    return !storageService.get<boolean>(STORAGE_KEY, false);
  },
  setEnabled(enabled: boolean): void {
    storageService.set(STORAGE_KEY, !enabled);
  },
};
