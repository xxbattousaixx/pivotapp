import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Suggestion, Goal, STARTER_PICKS, STARTER_GOALS } from "../constants/data";
import { todayKey, calcStreak, totalPoints, levelFromPoints } from "../lib/calc";
import { Objective, ObjectiveEntry, OBJECTIVE_TEMPLATES } from "../constants/objectives";

const KEYS = {
  USER: "pivot:user",
  ACTIONS: "pivot:actions",
  COMPLETIONS: "pivot:completions",
  GOALS: "pivot:goals",
  OBJECTIVES: "pivot:objectives",
  ENTRIES: "pivot:entries"
};

interface User {
  name: string;
  email: string;
  joinedAt: string;
}

interface PivotContextType {
  user: User | null;
  actions: Suggestion[];
  completions: Record<string, string[]>;
  goals: Goal[];
  objectives: Objective[];
  entries: Record<string, ObjectiveEntry[]>;
  isLoading: boolean;
  
  // Derived
  todayDone: string[];
  streak: number;
  points: number;
  levelInfo: { level: number; progress: number; needed: number };

  // Methods
  signUp: (name: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (patch: Partial<User>) => void;
  toggleAction: (actionId: string) => void;
  addAction: (sug: Suggestion) => void;
  addActions: (sugs: Suggestion[]) => number;
  removeAction: (id: string) => void;
  addGoal: (goal: Goal) => void;
  
  addObjective: (o: Omit<Objective, "id" | "createdAt">) => Objective;
  removeObjective: (id: string) => void;
  updateObjective: (id: string, patch: Partial<Objective>) => void;
  logEntry: (objectiveId: string, value: number, date?: string) => void;
  removeEntry: (objectiveId: string, date: string) => void;
}

const PivotContext = createContext<PivotContextType | null>(null);

function createSeedObjectives(): Objective[] {
  const steps = OBJECTIVE_TEMPLATES.find(t => t.title === "Steps")!;
  const reading = OBJECTIVE_TEMPLATES.find(t => t.title === "Reading")!;
  const netWorth = OBJECTIVE_TEMPLATES.find(t => t.title === "Net worth")!;
  
  const now = new Date().toISOString();
  return [
    { ...steps, id: "obj_steps", createdAt: now },
    { ...reading, id: "obj_reading", createdAt: now },
    { ...netWorth, id: "obj_networth", createdAt: now }
  ];
}

export function PivotProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [actions, setActions] = useState<Suggestion[]>([]);
  const [completions, setCompletions] = useState<Record<string, string[]>>({});
  const [goals, setGoals] = useState<Goal[]>([]);
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [entries, setEntries] = useState<Record<string, ObjectiveEntry[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const u = await AsyncStorage.getItem(KEYS.USER);
        if (u) setUser(JSON.parse(u));
        
        const a = await AsyncStorage.getItem(KEYS.ACTIONS);
        setActions(a ? JSON.parse(a) : STARTER_PICKS.slice(0, 4));
        
        const c = await AsyncStorage.getItem(KEYS.COMPLETIONS);
        setCompletions(c ? JSON.parse(c) : {});
        
        const g = await AsyncStorage.getItem(KEYS.GOALS);
        setGoals(g ? JSON.parse(g) : STARTER_GOALS);
        
        const o = await AsyncStorage.getItem(KEYS.OBJECTIVES);
        setObjectives(o ? JSON.parse(o) : createSeedObjectives());
        
        const e = await AsyncStorage.getItem(KEYS.ENTRIES);
        setEntries(e ? JSON.parse(e) : {});
      } catch (e) {
        console.error("Failed to load data", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
  }, [user, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(KEYS.ACTIONS, JSON.stringify(actions));
  }, [actions, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(KEYS.COMPLETIONS, JSON.stringify(completions));
  }, [completions, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
  }, [goals, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(KEYS.OBJECTIVES, JSON.stringify(objectives));
  }, [objectives, isLoading]);

  useEffect(() => {
    if (isLoading) return;
    AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
  }, [entries, isLoading]);

  const signUp = async (name: string, email: string) => {
    setUser({ name, email, joinedAt: new Date().toISOString() });
  };

  const logout = async () => {
    setUser(null);
  };
  
  const updateUser = (patch: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...patch } : null);
  };

  const toggleAction = (actionId: string) => {
    const today = todayKey();
    setCompletions((prev) => {
      const dayList = prev[today] || [];
      const has = dayList.includes(actionId);
      return {
        ...prev,
        [today]: has ? dayList.filter((id) => id !== actionId) : [...dayList, actionId],
      };
    });
  };

  const addAction = (sug: Suggestion) => {
    if (!actions.find((a) => a.id === sug.id)) {
      setActions((prev) => [...prev, sug]);
    }
  };

  const addActions = (sugs: Suggestion[]) => {
    let added = 0;
    setActions((prev) => {
      const existingIds = new Set(prev.map((a) => a.id));
      const next = [...prev];
      for (const s of sugs) {
        if (!existingIds.has(s.id)) {
          next.push(s);
          existingIds.add(s.id);
          added++;
        }
      }
      return next;
    });
    return added;
  };

  const removeAction = (id: string) => {
    setActions((prev) => prev.filter((a) => a.id !== id));
  };

  const addGoal = (goal: Goal) => {
    setGoals((prev) => [...prev, { ...goal, id: "g" + Date.now() }]);
  };
  
  const addObjective = (o: Omit<Objective, "id" | "createdAt">) => {
    const id = "obj_" + Date.now() + Math.random().toString(36).substring(2, 9);
    const newObj: Objective = { ...o, id, createdAt: new Date().toISOString() };
    setObjectives(prev => [...prev, newObj]);
    return newObj;
  };
  
  const removeObjective = (id: string) => {
    setObjectives(prev => prev.filter(o => o.id !== id));
    setEntries(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };
  
  const updateObjective = (id: string, patch: Partial<Objective>) => {
    setObjectives(prev => prev.map(o => o.id === id ? { ...o, ...patch } : o));
  };
  
  const logEntry = (objectiveId: string, value: number, date?: string) => {
    const entryDate = date || todayKey();
    setEntries(prev => {
      const current = prev[objectiveId] || [];
      return {
        ...prev,
        [objectiveId]: [...current, { date: entryDate, value }]
      };
    });
  };
  
  const removeEntry = (objectiveId: string, date: string) => {
    setEntries(prev => {
      const current = prev[objectiveId] || [];
      // we remove the first matching date or all matching dates?
      // remove one matching date
      const index = current.findIndex(e => e.date === date);
      if (index === -1) return prev;
      const next = [...current];
      next.splice(index, 1);
      return { ...prev, [objectiveId]: next };
    });
  };

  const today = todayKey();
  const todayDone = completions[today] || [];
  const streak = calcStreak(completions);
  const points = totalPoints(completions, actions);
  const levelInfo = levelFromPoints(points);

  return (
    <PivotContext.Provider
      value={{
        user,
        actions,
        completions,
        goals,
        objectives,
        entries,
        isLoading,
        todayDone,
        streak,
        points,
        levelInfo,
        signUp,
        logout,
        updateUser,
        toggleAction,
        addAction,
        addActions,
        removeAction,
        addGoal,
        addObjective,
        removeObjective,
        updateObjective,
        logEntry,
        removeEntry
      }}
    >
      {children}
    </PivotContext.Provider>
  );
}

export function usePivot() {
  const ctx = useContext(PivotContext);
  if (!ctx) throw new Error("usePivot must be used within PivotProvider");
  return ctx;
}