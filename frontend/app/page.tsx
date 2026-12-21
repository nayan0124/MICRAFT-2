"use client";

import React from "react";
import { useDashboardSummary } from "@/hooks/useUnifiedLeads";
import { Overview } from "./Overview";

export default function DashboardPage(){
  const {data,isLoading,refetch}=useDashboardSummary();
  if(isLoading)return <div className="mc-loading" role="status">Loading your pipeline…</div>;
  if(!data)return <section className="mc-panel" role="alert"><h1>Couldn’t load your dashboard</h1>
    <p>Check the connection to the Micraft API and try again.</p>
    <button className="mc-primary" onClick={()=>refetch()}>Try again</button></section>;
  return <Overview data={data}/>;
}
