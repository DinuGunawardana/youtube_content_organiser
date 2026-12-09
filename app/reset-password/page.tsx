"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function ResetPasswordPage(){
  const [ready,setReady]=useState(false);
  const [valid,setValid]=useState(false);
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");

  useEffect(()=>{
    if(!supabase){setMessage("Supabase is not configured. Please contact the site administrator.");setReady(true);return;}
    let active=true;
    // Supabase processes the recovery URL and stores the temporary session.
    supabase.auth.getSession().then(({data,error})=>{
      if(!active)return;
      setValid(Boolean(data.session));
      if(error)setMessage(error.message);
      if(!data.session&&!error)setMessage("This reset link is invalid or has expired. Request a new password reset link.");
      setReady(true);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
      if(!active)return;
      if(event==="PASSWORD_RECOVERY"||session)setValid(Boolean(session));
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);

  async function submit(e:FormEvent){
    e.preventDefault();
    if(!supabase||busy)return;
    setMessage("");
    if(password.length<6){setMessage("Use at least 6 characters for your new password.");return;}
    if(password!==confirm){setMessage("The passwords do not match.");return;}
    setBusy(true);
    try{
      const {error}=await supabase.auth.updateUser({password});
      if(error){setMessage(error.message);return;}
      setMessage("Your password has been updated successfully. You can now sign in with your new password.");
      setValid(false);
    }catch(err){
      setMessage(err instanceof Error?err.message:"Unable to update your password. Please try again.");
    }finally{setBusy(false);}
  }

  return <main className="authPage">
    <section className="authFormSide" style={{minHeight:"100vh",width:"100%",padding:24}}>
      <div className="authMobileBrand">
        <span className="authBrandMark" aria-hidden="true">↗</span>
        <span>Content<span className="authBrandLight">Organiser</span></span>
      </div>
      <div className="authFormWrap">
        <div className="authWelcome">
          <span className="authEyebrow">ACCOUNT SECURITY</span>
          <h2>Choose a new password</h2>
          <p>Set a new password for your Content Organiser account.</p>
        </div>
        {!ready?<div className="authLoading"><span className="authSpinner"/><strong>Validating reset link</strong></div>
          :valid?<form className="authForm" onSubmit={submit}>
            <label className="authField"><span>New password</span><div className="authInputWrap"><input type={showPassword?"text":"password"} autoComplete="new-password" minLength={6} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/><button className="authShowPassword" type="button" onClick={()=>setShowPassword(v=>!v)}>{showPassword?"Hide":"Show"}</button></div></label>
            <label className="authField"><span>Confirm new password</span><div className="authInputWrap"><input type={showPassword?"text":"password"} autoComplete="new-password" minLength={6} required value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Re-enter new password"/></div></label>
            <button className="authSubmit" type="submit" disabled={busy}>{busy?"Updating password…":"Update password"} <span aria-hidden="true">→</span></button>
          </form>:null}
        {message&&<div role="status" aria-live="polite" className={`authMessage ${message.startsWith("Your password has been updated")?"success":""}`}>{message}</div>}
        <p className="authSwitchPrompt"><Link href="/" style={{color:"#087f78",fontWeight:800}}>← Back to sign in</Link></p>
        <div className="authSecurityNote">Your password is securely managed by Supabase.</div>
      </div>
    </section>
  </main>;
}
