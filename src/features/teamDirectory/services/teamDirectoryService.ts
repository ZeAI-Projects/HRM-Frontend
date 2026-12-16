import { TEAM_DIRECTORY_EMPLOYEES } from "@/features/teamDirectory/data/teamDirectory.data";
import type { TeamDirectoryEmployee } from "@/features/teamDirectory/types/teamDirectory.types";

export const teamDirectoryService = {
  async getEmployees(): Promise<TeamDirectoryEmployee[]> {
    return TEAM_DIRECTORY_EMPLOYEES;
  },
};
