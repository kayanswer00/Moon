/* TrendColorHMA for Moon (port of your MT5 indicator). Closed candles only, never repaints.
   ONE FILE = ONE INDICATOR.
   Take it out of Moon:  delete this file from the indicators folder (and/or set active = false in Supabase).
   Put it back:          upload this file again and set active = true.
   The file name must match the indicator's id in Supabase (here: trendcolorhma). */
(function(){
  let HM=[],HL=[],HC=[],BU=[],SE=[],TB=[],TS=[],LBL=[],LB=-1,LS=-1;
  const HCOL=['#32cd32','#ff6347','#b0c4de'];
  function wma(a,p,i){let s=0,w=0;for(let k=0;k<p;k++){const q=p-k;s+=a[i-k]*q;w+=q}return s/w}
  function calc(C,ctx){
    const N=C.length,pt=Math.pow(10,-ctx.dec);
    const per=55,half=27,sq=7,conf=2,gapMin=6,slopeATR=.15,tpATR=2,atrP=14;
    const f=v=>new Array(N).fill(v);
    HM=f(null);HL=f(0);HC=f(2);BU=f(false);SE=f(false);TB=f(null);TS=f(null);LBL=[];LB=-1;LS=-1;
    const cl=C.map(c=>c.c),df=f(0);
    for(let i=per-1;i<N;i++)df[i]=2*wma(cl,half,i)-wma(cl,per,i);
    const first=per-1+sq-1,warm=per+sq+Math.max(atrP,conf)+3,last=N-2;
    const atr=i=>{let s=0;for(let k=0;k<atrP;k++){const j=i-k;s+=Math.max(C[j].h-C[j].l,Math.abs(C[j].h-C[j-1].c),Math.abs(C[j].l-C[j-1].c))}return s/atrP};
    let state=0,entry=0,target=0,gap=1000;
    for(let i=per-1;i<=last;i++){
      if(i<first)continue;
      HM[i]=wma(df,sq,i);
      if(i>first)HL[i]=HM[i]>=HM[i-1]?0:1;
      if(i<warm)continue;
      const a=atr(i),c=C[i];gap+=1;
      const rising=HM[i]>HM[i-1]&&HM[i-1]>HM[i-2],falling=HM[i]<HM[i-1]&&HM[i-1]<HM[i-2];
      const strong=Math.abs(HM[i]-HM[i-conf])>=slopeATR*a;
      if(state<=0&&rising&&strong&&c.c>HM[i]&&gap>=gapMin){
        if(state===-1&&entry>0)LBL.push({i,v:(entry-c.c)/pt,below:true});
        state=1;entry=c.c;target=c.c+tpATR*a;gap=0;BU[i]=true;LB=i;
      }else if(state>=0&&falling&&strong&&c.c<HM[i]&&gap>=gapMin){
        if(state===1&&entry>0)LBL.push({i,v:(c.c-entry)/pt,below:false});
        state=-1;entry=c.c;target=c.c-tpATR*a;gap=0;SE[i]=true;LS=i;
      }else{
        if(state===1&&target>0&&c.h>=target){TB[i]=target;target=0}
        else if(state===-1&&target>0&&c.l<=target){TS[i]=target;target=0}
      }
      HC[i]=(state===1&&c.c>HM[i])?0:(state===-1&&c.c<HM[i])?1:2;
    }
    HC[N-1]=HC[last];
  }
  function candleColor(i){return HCOL[HC[i]]}
  function over(x,e){
    const X=e.X,Y=e.Y,a0=e.a0,a1=e.a1,C=e.C,tri=e.tri;
    x.lineWidth=3;
    for(let i=Math.max(a0,1);i<a1;i++){if(HM[i]==null||HM[i-1]==null)continue;x.strokeStyle=HL[i]?'#ff4500':'#32cd32';x.beginPath();x.moveTo(X(i-1),Y(HM[i-1]));x.lineTo(X(i),Y(HM[i]));x.stroke()}
    [[LB,'#32cd32'],[LS,'#ff4500']].forEach(([k,col])=>{if(k>=a0&&k<a1){x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.moveTo(X(k),0);x.lineTo(X(k),e.H);x.stroke()}});
    x.lineWidth=1;
    for(let i=a0;i<a1;i++){
      if(BU[i])tri(X(i),Y(C[i].l)+12,true,'#32cd32',x);
      if(SE[i])tri(X(i),Y(C[i].h)-12,false,'#ff4500',x);
      const tv=TB[i]!=null?TB[i]:TS[i];if(tv!=null){x.fillStyle=TB[i]!=null?'#32cd32':'#ff4500';x.beginPath();x.arc(X(i),Y(tv),3,0,7);x.fill()}
    }
    x.font='11px system-ui';x.textAlign='center';
    LBL.forEach(l=>{if(l.i<a0||l.i>=a1)return;x.fillStyle=l.v>=0?'#e0a800':e.css('--ink');x.fillText(l.v.toFixed(0),X(l.i),l.below?Y(C[l.i].l)+34:Y(C[l.i].h)-26)});
    x.textAlign='start';
    if(e.tf!==60||e.sym!=='XAUUSD'){x.fillStyle=e.css('--mute');x.fillText('TrendColorHMA is tested on XAUUSD 1-hour only',8,e.H-8)}
  }
  function info(){return{buys:BU.filter(Boolean).length,sells:SE.filter(Boolean).length}}
  MoonIndicator.register('trendcolorhma',{calc,candleColor,over,info});
})();
