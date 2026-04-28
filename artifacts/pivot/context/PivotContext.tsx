import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Suggestion, Goal, STARTER_PICKS, STARTER_GOALS } from "../constants/data";
import { todayKey, calcStreak, totalPoints, levelFromPoints } from "../lib/calc";

const KEYS = {
  USER: "pivot:user",
  ACTIONS: "pivot:actions",
  COMPLETIONS: "pivot:completions",
  GOALS: "pivot:goals",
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
  isLoading: boolean;
  
  // Derived
  todayDone: string[];
  streak: number;
  points: number;
  levelInfo: { level: number; progress: number; needed: number };

  // Methods
  signUp: (name: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
  toggleAction: (actionId: string) => void;
  addAction: (sug: Suggestion) => void;
  /** Add many suggestions at once, deduping. Returns count actually added. */
  addActions: (sugs: Suggestion[]) => number;
  removeAction: (id: string) => void;
  addGoal: (goal: Goal) => void;
}

const PivotContext = createContext<PivotContextType | null>(null);

export function PivotProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [actions, setActions] = useState<Suggestion[]>([]);
  const [completions, setCompletions] = useState<Record<string, string[]>>({});
  const [goals, setGoals] = useState<Goal[]>([]);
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

  const signUp = async (name: string, email: string) => {
    setUser({ name, email, joinedAt: new Date().toISOString() });
  };

  const logout = async () => {
    setUser(null);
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
        isLoading,
        todayDone,
        streak,
        points,
        levelInfo,
        signUp,
        logout,
        toggleAction,
        addAction,
        addActions,
        removeAction,
        addGoal,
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
