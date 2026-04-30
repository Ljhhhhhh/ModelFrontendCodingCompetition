import { createContext, useContext } from "react";
import type { Dispatch, RefObject } from "react";
import type { Action, AppState, HealthSceneData, Task } from "./types";
import type { ChartData, DashboardStats } from "./selectors";

export type CommandCenterActions = {
  bootstrap: () => Promise<void>;
  saveWorkspace: () => Promise<void>;
  exportJson: () => void;
  importFile: (file: File) => Promise<void>;
  toggleTheme: () => void;
  requestCreateTask: () => void;
  requestSelectTask: (id: string) => void;
  requestDeleteTask: (id: string) => void;
  requestReset: () => void;
  submitDraft: () => Promise<void>;
  cancelDraft: () => void;
  confirmDialog: () => void;
  closeDialog: () => void;
};

export type CommandCenterContextValue = {
  state: AppState;
  dispatch: Dispatch<Action>;
  filteredTasks: Task[];
  sortedTasks: Task[];
  stats: DashboardStats;
  chartData: ChartData;
  healthData: HealthSceneData;
  allTags: string[];
  searchInputRef: RefObject<HTMLInputElement>;
  actions: CommandCenterActions;
  bootstrapError: string | null;
};

export const CommandCenterContext = createContext<CommandCenterContextValue | null>(null);

export function useCommandCenter(): CommandCenterContextValue {
  const context = useContext(CommandCenterContext);
  if (!context) {
    throw new Error("useCommandCenter must be used inside CommandCenterContext.");
  }
  return context;
}
