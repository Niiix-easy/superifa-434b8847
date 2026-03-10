import { createContext, useContext, useState, ReactNode } from "react";
import { AppUser, uid } from "@/lib/mockData";

interface AuthContextType {
  user: AppUser | null;
  adminUser: AppUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  adminLogout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [adminUser, setAdminUser] = useState<AppUser | null>(null);

  const login = async (email: string, _password: string) => {
    await new Promise(r => setTimeout(r, 800));
    setUser({ id: uid(), name: email.split("@")[0], email, role: "USER" });
  };

  const register = async (name: string, email: string, _password: string) => {
    await new Promise(r => setTimeout(r, 800));
    setUser({ id: uid(), name, email, role: "USER" });
  };

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 700));
    if (email === "neersoftwarebr@gmail.com" && password === "25150605T@p") {
      setAdminUser({ id: uid(), name: "Admin", email, role: "OWNER" });
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);
  const adminLogout = () => setAdminUser(null);

  return (
    <AuthContext.Provider value={{ user, adminUser, login, register, adminLogin, logout, adminLogout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
