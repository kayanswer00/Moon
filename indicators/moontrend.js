/* KayLuminaMoon for Moon (database id: moontrend). VWMA midline + ATR bands; closed candles only, never repaints.
   Algorithm after the open-source script "Lumina Trend Channels & Bands" by Pineify (c) Pineify,
   Mozilla Public License 2.0, https://mozilla.org/MPL/2.0/ . This file is provided under the same license.
   ONE FILE = ONE INDICATOR.
   Take it out of Moon:  delete this file from the indicators folder (and/or set active = false in Supabase).
   Put it back:          upload this file again and set active = true.
   The file name must match the indicator's id in Supabase (here: moontrend). */
(function(){
  let MTM=[],MTU=[],MTL=[],MTS=[],MTX=[],MTY=[];
  function calc(C,ctx){
    const N=C.length,bl=50,al=18,mu=2,f=v=>new Array(N).fill(v),last=N-2;
    MTM=f(null);MTU=f(null);MTL=f(null);MTS=f(0);MTX=f(false);MTY=f(false);
    const tr=i=>i===0?C[0].h-C[0].l:Math.max(C[i].h,C[i-1].c)-Math.min(C[i].l,C[i-1].c);
    const first=Math.max(bl,al)-1;let atr=0,st=0;
    for(let i=0;i<=last;i++){
      if(i===al-1){let s=0;for(let k=0;k<al;k++)s+=tr(k);atr=s/al}
      else if(i>al-1)atr=(atr*(al-1)+tr(i))/al;
      if(i<first)continue;
      let sv=0,sp=0,sc=0;for(let k=0;k<bl;k++){const b=C[i-k];sv+=b.v;sp+=b.c*b.v;sc+=b.c}
      const mid=sv>0?sp/sv:sc/bl,up=mid+mu*atr,lo=mid-mu*atr;
      if(i>first){MTX[i]=C[i].c>up&&C[i-1].c<=MTU[i-1];MTY[i]=C[i].c<lo&&C[i-1].c>=MTL[i-1]}
      if(C[i].c>up)st=1;else if(C[i].c<lo)st=-1;
      MTM[i]=mid;MTU[i]=up;MTL[i]=lo;MTS[i]=st;
    }
  }
  function under(x,e){
    const X=e.X,Y=e.Y;
    const R=(t,al)=>'rgba('+(t>0?'0,200,0':'200,0,0')+','+al+')';
    for(let i=Math.max(e.a0,1);i<e.a1;i++){
      if(MTM[i]==null||MTM[i-1]==null||MTS[i]===0)continue;
      const t=MTS[i],x0=X(i-1),x1=X(i);
      const q=(a,b,c,d,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(x0,Y(a));x.lineTo(x1,Y(b));x.lineTo(x1,Y(c));x.lineTo(x0,Y(d));x.closePath();x.fill()};
      q(MTU[i-1],MTU[i],MTM[i],MTM[i-1],t<0?R(-1,.2):R(1,.05));
      q(MTL[i-1],MTL[i],MTM[i],MTM[i-1],t>0?R(1,.2):R(-1,.05));
    }
  }
  function over(x,e){
    const X=e.X,Y=e.Y,a0=e.a0,a1=e.a1,C=e.C;
    const seg=(ar,w,colfn)=>{x.lineWidth=w;for(let i=Math.max(a0,1);i<a1;i++){if(ar[i]==null||ar[i-1]==null||MTS[i]===0)continue;x.strokeStyle=colfn(MTS[i]);x.beginPath();x.moveTo(X(i-1),Y(ar[i-1]));x.lineTo(X(i),Y(ar[i]));x.stroke()}x.lineWidth=1};
    seg(MTU,1,t=>t>0?'rgba(0,200,0,.5)':'rgb(200,0,0)');
    seg(MTL,1,t=>t>0?'rgb(0,200,0)':'rgba(200,0,0,.5)');
    seg(MTM,2,t=>t>0?'rgb(0,200,0)':'rgb(200,0,0)');
    for(let i=a0;i<a1;i++){if(MTX[i])e.tri2(X(i),Y(C[i].l)+10,true,'#00c800',x);if(MTY[i])e.tri2(X(i),Y(C[i].h)-10,false,'#c80000',x)}
    if(e.tf!==60||e.sym!=='XAUUSD'){x.fillStyle=e.css('--mute');x.font='11px system-ui';x.textAlign='start';x.fillText('KayLuminaMoon is tested on XAUUSD 1-hour only',8,e.H-22)}
  }
  function info(){return{buys:MTX.filter(Boolean).length,sells:MTY.filter(Boolean).length}}
  MoonIndicator.register('moontrend',{calc,under,over,info});
})();
