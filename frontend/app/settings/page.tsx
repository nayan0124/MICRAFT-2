"use client";

import {useTheme} from "@/components/theme-provider";
import {useAuth} from "@/lib/AuthContext";
import {Moon,Sun,LogOut} from "lucide-react";
import {useQueryClient} from "@tanstack/react-query";
import {useRouter} from "next/navigation";

export default function SettingsPage(){
  const {theme,toggleTheme}=useTheme();
  const {user,logout,isAdmin}=useAuth();
  const cache=useQueryClient();
  const router=useRouter();
  return <div className="mc-stack">
    <h1>Settings</h1>
    <section className="mc-panel">
      <h2>My account</h2><p>{user?.full_name} · {isAdmin?"Administrator":"Sales owner"}</p><p>{user?.email}</p>
      <button className="mc-secondary" onClick={()=>{cache.clear();logout();router.replace("/login")}}><LogOut/>Sign out</button>
    </section>
    <section className="mc-panel"><h2>Appearance</h2><p>Your theme is saved in this browser. Motion follows your device’s accessibility preference.</p>
      <button className="mc-primary" onClick={toggleTheme}>{theme==="dark"?<Sun/>:<Moon/>}Use {theme==="dark"?"light":"dark"} theme</button>
    </section>
    <section className="mc-panel"><h2>Interactive preview</h2><p>Try the pipeline with fictional leads in a separate local workspace.</p>
      <a href="/?preview=1" className="mc-secondary">Open preview</a></section>
  </div>;
}
