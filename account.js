import {auth, renderAccountHeader} from './account-header.js?v=20261228-profile2';
import {
  GoogleAuthProvider, browserPopupRedirectResolver, signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail,
  onAuthStateChanged, signOut, reload, updateProfile
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const el=id=>document.getElementById(id), say=t=>el('status').textContent=t;
const email=()=>el('email').value.trim(), pass=()=>el('password').value;
const adult=()=>{if(!el('adult').checked)throw new Error('adult')};
const messages={'auth/popup-blocked':'Please allow pop-ups and try again in Safari or Chrome.','auth/popup-closed-by-user':'Sign-in cancelled. Try again.','auth/unauthorized-domain':'This website domain is not authorised.','auth/network-request-failed':'Check your internet connection.','auth/too-many-requests':'Too many attempts. Try again later.','auth/weak-password':'Choose a stronger password.','auth/account-exists-with-different-credential':'Sign in using your original sign-in method.'};
let busy=false;const run=async fn=>{if(busy)return;busy=true;document.querySelectorAll('.panel button').forEach(b=>b.disabled=true);try{await fn()}catch(e){say(e.message==='adult'?'Please confirm you are 18 or older.':e.message==='password'?'Use at least 12 characters.':messages[e.code]||'Unable to complete the request. Check your details and try again.')}finally{busy=false;document.querySelectorAll('.panel button').forEach(b=>b.disabled=false)}};
function render(u){el('profile-form').hidden=!u||!!u.displayName?.trim();const next=document.querySelector('.panel > a[href="/"]');if(next)next.textContent=u?'Continue exploring':'Continue without signing in';el('guest').hidden=!!u;el('member').hidden=!u;el('verify').hidden=!u||u.emailVerified;el('dashboard').hidden=!u||!u.emailVerified;el('welcome').textContent=u?'Namaskara, '+(u.displayName||'Parent')+'!':'';say(u?(u.emailVerified?'You are signed in.':'Please verify your email.'):'Welcome! Sign in or create a parent account.');}
onAuthStateChanged(auth,render,()=>say('Authentication unavailable. Please try again.'));
el('google').onclick=()=>run(async()=>{adult();await signInWithPopup(auth,new GoogleAuthProvider(),browserPopupRedirectResolver)});
el('form').onsubmit=e=>{e.preventDefault();run(()=>signInWithEmailAndPassword(auth,email(),pass()))};
el('register').onclick=()=>run(async()=>{adult();if(!el('email').reportValidity())return;if(pass().length<12)throw new Error('password');const c=await createUserWithEmailAndPassword(auth,email(),pass());await sendEmailVerification(c.user);say('Verification email sent. Check your inbox.')});
el('reset').onclick=()=>run(async()=>{if(!el('email').reportValidity())return;try{await sendPasswordResetEmail(auth,email())}catch(e){if(e.code!=='auth/user-not-found')throw e}say('If an account exists, a reset email will be sent.')});
el('resend').onclick=()=>run(async()=>{if(auth.currentUser){await sendEmailVerification(auth.currentUser);say('Verification email sent.')}});
el('refresh').onclick=()=>run(async()=>{if(auth.currentUser){await reload(auth.currentUser);render(auth.currentUser)}});
el('logout').onclick=()=>run(()=>signOut(auth));

el('profile-form').addEventListener('submit', event => {
  event.preventDefault();
  run(async () => {
    const name = el('profile-name').value.trim();
    if (!name) {
      say('Enter the name you want to show in the header.');
      el('profile-name').focus();
      return;
    }
    const user = auth.currentUser;
    if (!user) return;
    await updateProfile(user, { displayName: name });
    if (auth.currentUser !== user) return;
    render(user);
    renderAccountHeader(user);
    el('profile-name').value = '';
    say('Your name has been saved.');
  });
});
