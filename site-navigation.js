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
})();