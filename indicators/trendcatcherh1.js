/* TrendCatcherH1 for Moon (port of your MT5 indicator). Built for 1-hour candles. Closed candles only, never repaints.
   BUY / SELL: a candle CLOSES beyond the highest high / lowest low of the previous 55 candles, in the direction
               of the 200 EMA and while ADX (14) is at least 20.
   EXIT:       a candle closes beyond the opposite 20-candle range.   The line is the trend stop (20-candle range edge).
   ONE FILE = ONE INDICATOR.
   Take it out of Moon:  delete this file from the indicators folder (and/or set active = false in Supabase).
   Put it back:          upload this file again and set active = true.
   The file name must match the indicator's id in Supabase (here: trendcatcherh1). */
(function(){
  let BUY=[],SELL=[],EXIT=[],TRAIL=[],TCLR=[];
  function calc(C,ctx){
    const N=C.length,EP=55,XP=20,EMAP=200,ADXP=14,ADXMIN=20,f=v=>new Array(N).fill(v);
    BUY=f(false);SELL=f(false);EXIT=f(false);TRAIL=f(null);TCLR=f(0);
    const a=2/(ADXP+1),ae=2/(EMAP+1);
    const ema=f(0),adx=f(0);let atr=0,pdm=0,ndm=0,adxv=0;
    for(let i=0;i<N;i++){
      ema[i]=i?ae*C[i].c+(1-ae)*ema[i-1]:C[0].c;
      const pc=i?C[i-1].c:C[0].c,tr=Math.max(C[i].h-C[i].l,Math.abs(C[i].h-pc),Math.abs(C[i].l-pc));
      let up=0,dn=0;if(i){up=C[i].h-C[i-1].h;dn=C[i-1].l-C[i].l}
      const p=(up>dn&&up>0)?up:0,m=(dn>up&&dn>0)?dn:0;
      if(i===0){atr=tr;pdm=p;ndm=m}else{atr=a*tr+(1-a)*atr;pdm=a*p+(1-a)*pdm;ndm=a*m+(1-a)*ndm}
      const pdi=100*pdm/atr,ndi=100*ndm/atr,dx=100*Math.abs(pdi-ndi)/Math.max(pdi+ndi,1e-9);
      adxv=i===0?dx:a*dx+(1-a)*adxv;adx[i]=adxv;
    }
    const warm=Math.max(EP,XP,EMAP,ADXP*2)+2,last=N-2;let state=0;
    for(let i=warm;i<=last;i++){
      let hh=-Infinity,ll=Infinity,xh=-Infinity,xl=Infinity;
      for(let k=1;k<=EP;k++){const b=C[i-k];if(b.h>hh)hh=b.h;if(b.l<ll)ll=b.l}
      for(let k=1;k<=XP;k++){const b=C[i-k];if(b.h>xh)xh=b.h;if(b.l<xl)xl=b.l}
      const ok=adx[i]>=ADXMIN,c=C[i].c;
      const longOK=c>hh&&c>ema[i]&&ok,shortOK=c<ll&&c<ema[i]&&ok;
      const prev=state;
      if(prev<=0&&longOK){state=1;BUY[i]=true}
      else if(prev>=0&&shortOK){state=-1;SELL[i]=true}
      else if(prev===1&&c<xl){state=0;EXIT[i]=true}
      else if(prev===-1&&c>xh){state=0;EXIT[i]=true}
      if(state===1){TRAIL[i]=xl;TCLR[i]=0}else if(state===-1){TRAIL[i]=xh;TCLR[i]=1}
    }
  }
  function over(x,e){
    const X=e.X,Y=e.Y,C=e.C;
    x.lineWidth=2;
    for(let i=Math.max(e.a0,1);i<e.a1;i++){
      if(TRAIL[i]==null||TRAIL[i-1]==null)continue;
      x.strokeStyle=TCLR[i]?'#ff6347':'#1e90ff';x.beginPath();x.moveTo(X(i-1),Y(TRAIL[i-1]));x.lineTo(X(i),Y(TRAIL[i]));x.stroke();
    }
    x.lineWidth=1;
    for(let i=e.a0;i<e.a1;i++){
      if(BUY[i])e.tri(X(i),Y(C[i].l)+12,true,'#1e90ff',x);
      if(SELL[i])e.tri(X(i),Y(C[i].h)-12,false,'#ff0000',x);
      if(EXIT[i]){const px=X(i),py=Y(C[i].c);x.strokeStyle='#ffa500';x.lineWidth=2;x.beginPath();x.moveTo(px-4,py-4);x.lineTo(px+4,py+4);x.moveTo(px+4,py-4);x.lineTo(px-4,py+4);x.stroke();x.lineWidth=1}
    }
    if(e.tf!==60){x.fillStyle=e.css('--mute');x.font='11px system-ui';x.textAlign='start';x.fillText('TrendCatcherH1 is built and tested for 1-hour candles only',8,e.H-36)}
  }
  function info(){return{buys:BUY.filter(Boolean).length,sells:SELL.filter(Boolean).length,exits:EXIT.filter(Boolean).length}}
  function events(){const o=[];for(let i=0;i<BUY.length;i++){if(BUY[i])o.push([i,1]);if(SELL[i])o.push([i,-1]);if(EXIT[i])o.push([i,2])}return o}
  MoonIndicator.register('trendcatcherh1',{calc,over,info,events});
})();
