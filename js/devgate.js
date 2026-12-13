/* developer tools are hidden from normal play: Ctrl/⌘+S opens the developer panel; the old dev keys (H, Shift+H, B, L, K, I, /) only work when "dev keys" is switched on there */
window.DEVON=(()=>{try{return localStorage.getItem('tle_devkeys')==='1'}catch(e){return false}})();
addEventListener('keydown',e=>{const tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT'))return;
 if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&(e.key==='d'||e.key==='D')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&window.toggleSpec)window.toggleSpec();return}
 if((e.metaKey||e.ctrlKey)&&(e.key==='s'||e.key==='S')){e.preventDefault();e.stopImmediatePropagation();if(window.toggleDevPanel)window.toggleDevPanel();return}
 if(window.DEVON||window.SPEC||e.metaKey||e.ctrlKey||e.altKey)return;
 if(['b','B','l','L','k','K','h','H','i','I','/'].includes(e.key)){e.stopImmediatePropagation()}},true);
