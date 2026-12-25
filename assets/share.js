// 傳圖：手機用系統分享選單（直接傳圖片到 LINE）；不支援時改傳這頁網址給 LINE。沒有追蹤、不收資料。
const line=location.pathname.length&&/\bLine\//i.test(navigator.userAgent);
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
// LINE 內建瀏覽器不能存圖：改用手機的瀏覽器開（LINE 官方網址參數）
if(line&&!/openExternalBrowser=1/.test(location.search))location.replace(location.pathname+'?openExternalBrowser=1'+location.hash);
const files={};
const get=async u=>files[u]||(files[u]=new File([await(await fetch(u)).blob()],decodeURIComponent(u.split('/').pop()),{type:'image/jpeg'}));
const pageUrl=()=>location.origin+location.pathname+'?openExternalBrowser=1';
document.querySelectorAll('.card').forEach(c=>{
  const u=c.querySelector('img').getAttribute('src'),msg=c.querySelector('.msg'),t=c.querySelector('h2').textContent;
  // 先把圖抓好：iPhone 規定按下去要馬上叫出分享選單，等下載會失敗
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();get(u).catch(()=>{})}},{rootMargin:'400px'}).observe(c);
  const share=async()=>{
    let f;try{f=await get(u)}catch(e){return false}
    if(!(navigator.canShare&&navigator.canShare({files:[f]})))return false;
    try{await navigator.share({files:[f]});return true}catch(e){return e.name==='AbortError'}
  };
  c.querySelector('.b1').onclick=async()=>{
    msg.textContent='';if(await share())return;
    location.href='https://line.me/R/share?text='+encodeURIComponent(t+'\n'+pageUrl());
  };
  c.querySelector('.b2').onclick=async e=>{
    if(ios){e.preventDefault();msg.textContent='跳出選單後，按「儲存影像」就會進相簿。';if(!await share())msg.textContent='請用手指長按上面的圖，再選「儲存到照片」。'}
    else msg.textContent='存好了，到「相簿」或「下載」裡找。找不到就長按上面的圖，選「下載圖片」。';
  };
});
