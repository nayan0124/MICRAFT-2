import Link from "next/link";
import {Brand} from "../Workspace";
import {SignalScene} from "../SignalScene";

export default function SignupPage(){
  return <main className="mc-auth">
    <section className="mc-auth-art"><Brand/><SignalScene simple/></section>
    <section className="mc-auth-card">
      <Brand/><h1>Join your workspace</h1>
      <p>Micraft accounts are managed by your team. Ask your workspace administrator to add your work email and assign a sales role.</p>
      <Link className="mc-primary" href="/login">Back to sign in</Link>
      <a className="mc-secondary" href="/?preview=1">Explore the sample workspace</a>
    </section>
  </main>;
}
