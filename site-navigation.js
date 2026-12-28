(()=>{'use strict';
const header=document.querySelector('.site-header'),nav=header?.querySelector('nav[aria-label="Main navigation"]');
if(!header||!nav||header.classList.contains('activities-header'))return;
const isKn=document.documentElement.lang==='kn',items=[
{href:'/',text:isKn?'ಮುಖಪುಟ':'Home'},
{href:'/shop.html',text:isKn?'ಅಂಗಡಿ':'Shop'},
{href:'/activities.html',text:isKn?'ಚಟುವಟಿಕೆಗಳು':'Activities'},
{href:isKn?'/parent-corner-kannada.html':'/parent-corner.html',text:isKn?'ಲೇಖನಗಳು':'Articles'},
{href:'/#our-story',text:isKn?'ನಮ್ಮ ಬಗ್ಗೆ':'Our story'}
];
// Replace the menu, rather than appending to pre-existing homepage or editorial links.
// Existing homepage anchors (#stories) and canonical /#stories are the same destination.
const oldLinks=[...nav.querySelectorAll('a')];
const canonical=(href)=>{
 try{const u=new URL(href,location.origin+location.pathname);return u.pathname+u.hash}
 catch{return href}
};
const normalized=items.map(item=>{
 const existing=oldLinks.find(link=>canonical(link.getAttribute('href'))===canonical(item.href));
 const link=existing||document.createElement('a');
 link.href=item.href;
 link.textContent=item.text;
 if(item.href.includes('parent-corner'))link.setAttribute('data-parent-corner','');
 // Preserve the page's existing active navigation state.
 link.removeAttribute('aria-current');
 if((item.href===location.pathname && !item.href.includes('#'))||(item.href==='/shop.html'&&location.pathname==='/kindness-passport.html'))link.setAttribute('aria-current','page');
 return link;
});
nav.replaceChildren(...normalized);
const btn=document.createElement('button');btn.type='button';btn.className='cc-menu-toggle';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',isKn?'ಮೆನು ತೆರೆಯಿರಿ':'Open navigation menu');
btn.innerHTML='<span aria-hidden="true">☰</span> <span>'+(isKn?'ಮೆನು':'Menu')+'</span>';
const navId='cc-main-nav';nav.id=navId;btn.setAttribute('aria-controls',navId);header.insertBefore(btn,nav);
const account=header.querySelector('.cc-account-link')||document.createElement('a');account.href='/account.html';account.className='cc-account-link';account.setAttribute('aria-label',isKn?'ಪೋಷಕರ ಖಾತೆ':'Parent account: sign in or join');account.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg><span>'+(isKn?'ಖಾತೆ':'Sign in')+'</span>';header.insertBefore(account,btn);
function close(){nav.classList.remove('cc-open');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',isKn?'ಮೆನು ತೆರೆಯಿರಿ':'Open navigation menu')}
btn.addEventListener('click',()=>{const open=!nav.classList.contains('cc-open');nav.classList.toggle('cc-open',open);btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?(isKn?'ಮೆನು ಮುಚ್ಚಿರಿ':'Close navigation menu'):(isKn?'ಮೆನು ತೆರೆಯಿರಿ':'Open navigation menu'))});
nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
document.addEventListener('click',e=>{if(!header.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});

let panel;
const closeAccount=()=>{if(panel){panel.hidden=true;account.setAttribute('aria-expanded','false')}};
(async()=>{try{
 const [{initializeApp,getApps,getApp},{getAuth,onAuthStateChanged,signOut}]=await Promise.all([import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js')]);
 const auth=getAuth(getApps().length?getApp():initializeApp({apiKey:"AIzaSyBfwAiNBhNmssrQXTUrHxbFgkGkuUq6ajM",authDomain:"cubbon-crayons.firebaseapp.com",projectId:"cubbon-crayons",storageBucket:"cubbon-crayons.firebasestorage.app",messagingSenderId:"50289945803",appId:"1:50289945803:web:39be72e777f0eda6b2ff4e"}));
 const original=account.innerHTML;
 onAuthStateChanged(auth,user=>{
  closeAccount();if(panel){panel.remove();panel=null}
  account.innerHTML=original;account.removeAttribute('aria-expanded');account.removeAttribute('aria-haspopup');account.onclick=null;
  account.setAttribute('aria-label',isKn?'ಪೋಷಕರ ಖಾತೆ':'Parent account: sign in or join');
  if(!user)return;
  const name=(user.displayName||'Parent').trim().split(/\s+/)[0]||'Parent';
  const avatar=document.createElement('span');avatar.className='cc-avatar';avatar.textContent=Array.from(name)[0].toUpperCase();
  const label=document.createElement('span');label.className='cc-account-name';label.textContent=name;
  account.replaceChildren(avatar,label);account.setAttribute('aria-label','Parent account: '+name);account.setAttribute('aria-expanded','false');account.setAttribute('aria-haspopup','true');
  panel=document.createElement('div');panel.className='cc-account-panel';panel.hidden=true;
  const greeting=document.createElement('strong');greeting.textContent='Namaskara, '+name+'!';panel.append(greeting);
  for(const [href,title] of [['/account.html','My account'],['/activities.html','Family activities'],['/kindness-passport.html','Kindness Passport'],['/shop.html','Stories and worksheets']]){const link=document.createElement('a');link.href=href;link.textContent=title;panel.append(link)}
  const logout=document.createElement('button');logout.type='button';logout.textContent='Sign out / ನಿರ್ಗಮಿಸಿ';logout.onclick=async()=>{logout.disabled=true;try{await signOut(auth)}catch{logout.textContent='Try signing out again';logout.disabled=false}};panel.append(logout);header.append(panel);
  account.onclick=e=>{e.preventDefault();const open=panel.hidden;close();panel.hidden=!open;account.setAttribute('aria-expanded',String(open))};
 });
 document.addEventListener('click',e=>{if(!account.contains(e.target)&&!panel?.contains(e.target))closeAccount()});
 btn.addEventListener('click',closeAccount);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!panel.hidden){closeAccount();account.focus()}});
}catch{/* Keep ordinary account link available if authentication cannot load. */}})();

})();