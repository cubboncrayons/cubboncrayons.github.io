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
// Cloudflare serves clean URLs and GitHub Pages also accepts the .html form.
const pagePath = path => path.replace(/\/+$/, '').replace(/\.html$/, '').replace(/^\/index$/, '') || '/';
const currentPath = pagePath(location.pathname);
const section = currentPath.startsWith('/parent-corner/') ? (isKn ? '/parent-corner-kannada' : '/parent-corner')
 : ['/purochi', '/tithigalu', '/ajji-madila-haadugalu'].includes(currentPath) ? '/activities'
 : currentPath === '/kindness-passport' ? '/shop' : '';
const normalized=items.map(item=>{
 const existing=oldLinks.find(link=>canonical(link.getAttribute('href'))===canonical(item.href));
 const link=existing||document.createElement('a');
 link.href=item.href;
 link.textContent=item.text;
 if(item.href.includes('parent-corner'))link.setAttribute('data-parent-corner','');
 link.removeAttribute('aria-current');
 if (!item.href.includes('#')) {
   const path = pagePath(item.href);
   if (path === currentPath) link.setAttribute('aria-current', 'page');
   else if (path === section) link.setAttribute('aria-current', 'location');
 }
 return link;
});
nav.replaceChildren(...normalized);
const btn=document.createElement('button');btn.type='button';btn.className='cc-menu-toggle';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',isKn?'ಮೆನು ತೆರೆಯಿರಿ':'Open navigation menu');
btn.innerHTML='<span aria-hidden="true">☰</span> <span>'+(isKn?'ಮೆನು':'Menu')+'</span>';
const navId='cc-main-nav';nav.id=navId;btn.setAttribute('aria-controls',navId);header.insertBefore(btn,nav);
function close(){nav.classList.remove('cc-open');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',isKn?'ಮೆನು ತೆರೆಯಿರಿ':'Open navigation menu')}
btn.addEventListener('click',()=>{const open=!nav.classList.contains('cc-open');nav.classList.toggle('cc-open',open);btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?(isKn?'ಮೆನು ಮುಚ್ಚಿರಿ':'Close navigation menu'):(isKn?'ಮೆನು ತೆರೆಯಿರಿ':'Open navigation menu'))});
nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
document.addEventListener('click',e=>{if(!header.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});

header.querySelector('[data-parent-account]')?.addEventListener('click', close);
})();
