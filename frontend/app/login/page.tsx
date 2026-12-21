"use client";

import React,{useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowRight,CirclePlay} from "lucide-react";
import {useAuth} from "@/lib/AuthContext";
import {Brand} from "../Workspace";
import {SignalScene} from "../SignalScene";

export default function LoginPage(){
  const {login}=useAuth();
  const router=useRouter();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    setBusy(true);setError("");
    try{
      await login(String(form.get("email")).trim(),String(form.get("password")));
      router.replace("/");
    }catch(err){
      setError(err instanceof Error&&err.message!=="Failed to fetch"?err.message:"Couldn’t sign in. Check your account and the API connection.");
      setBusy(false);
    }
  }
  return <main className="mc-auth">
    <section className="mc-auth-art"><Brand/><SignalScene simple/></section>
    <form className="mc-auth-card" onSubmit={submit}>
      <Brand/><h1>Welcome back</h1><p>Sign in to your Micraft workspace.</p>
      <label>Work email<input className="mc-field" name="email" autoComplete="username" type="email" required placeholder="name@company.com"/></label>
      <label>Password<input className="mc-field" name="password" type="password" required autoComplete="current-password"/></label>
      {error&&<p role="alert">{error}</p>}
      <button className="mc-primary" type="submit" disabled={busy}>{busy?"Signing in…":"Sign in"}<ArrowRight/></button>
      <a href="/?preview=1" className="mc-secondary"><CirclePlay/>Try the interactive preview</a>
      <Link className="mc-link" href="/signup">Need workspace access?</Link>
    </form>
  </main>;
}
