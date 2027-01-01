import { createContext, useContext } from "react";

export const TasksContext = createContext(null);

export const useTasks = () => useContext(TasksContext);
