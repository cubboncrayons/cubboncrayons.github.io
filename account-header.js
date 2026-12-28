import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence,
  browserSessionPersistence, onAuthStateChanged, signOut
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

const app = initializeApp({
  apiKey: 'AIzaSyBfwAiNBhNmssrQXTUrHxbFgkGkuUq6ajM',
  authDomain: 'cubbon-crayons.firebaseapp.com',
  projectId: 'cubbon-crayons',
  storageBucket: 'cubbon-crayons.firebasestorage.app',
  messagingSenderId: '50289945803',
  appId: '1:50289945803:web:39be72e777f0eda6b2ff4e'
});

// Match existing sessions. Only the account page opens an OAuth popup.
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence]
});

const slot = document.querySelector('[data-parent-account]');
const guestLink = slot.querySelector('a');
const kn = document.documentElement.lang === 'kn';
const profile = document.createElement('details');
const summary = document.createElement('summary');
const avatar = document.createElement('span');
const label = document.createElement('span');
const panel = document.createElement('div');

avatar.className = 'cc-avatar';
avatar.setAttribute('aria-hidden', 'true');
label.className = 'cc-account-name';
summary.append(avatar, label);
panel.className = 'cc-account-panel';
profile.append(summary, panel);

for (const [href, title] of [
  ['/account.html', kn ? 'ನನ್ನ ಖಾತೆ' : 'My account'],
  ['/activities.html', kn ? 'ಕುಟುಂಬದ ಚಟುವಟಿಕೆಗಳು' : 'Family activities'],
  ['/kindness-passport.html', kn ? 'ಕಾಳಜಿಯ ಪಾಸ್‌ಪೋರ್ಟ್' : 'Kindness Passport'],
  ['/shop.html', kn ? 'ಅಂಗಡಿ' : 'Shop']
]) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = title;
  panel.append(link);
}

const logout = document.createElement('button');
logout.type = 'button';
logout.textContent = kn ? 'ನಿರ್ಗಮಿಸಿ' : 'Sign out';
panel.append(logout);
logout.addEventListener('click', async () => {
  logout.disabled = true;
  try {
    await signOut(auth);
    guestLink.focus();
  } catch {
    logout.textContent = kn ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Try signing out again';
  } finally {
    logout.disabled = false;
  }
});

export function renderAccountHeader(user) {
  profile.open = false;
  if (!user) {
    slot.replaceChildren(guestLink);
    return;
  }

  const name = user.displayName?.trim().split(/\s+/u)[0] || (kn ? 'ಖಾತೆ' : 'Account');
  label.textContent = name;
  avatar.textContent = Array.from(name)[0].toLocaleUpperCase();
  summary.setAttribute('aria-label', (kn ? 'ನನ್ನ ಖಾತೆ, ' : 'My account, ') + name);
  logout.textContent = kn ? 'ನಿರ್ಗಮಿಸಿ' : 'Sign out';
  slot.replaceChildren(profile);
}

onAuthStateChanged(auth, renderAccountHeader);

document.addEventListener('click', event => {
  if (!slot.contains(event.target)) profile.open = false;
});
document.addEventListener('focusin', event => {
  if (!slot.contains(event.target)) profile.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && profile.open) {
    profile.open = false;
    summary.focus();
  }
});
