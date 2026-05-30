import { dashboardRepository } from "./dashboard.repository.js";

export const dashboardService = {
  summary() {
    return dashboardRepository.summary();
  }
};
