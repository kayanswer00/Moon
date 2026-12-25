/* TEMPLATE for a new Moon indicator.
   1) Copy this file and rename the copy to  <id>.js   (for example  mynewline.js).
   2) Change 'myid' below to the same id.
   3) Add a row with that id in Supabase (table "indicators"), see README.txt.
   Files whose name starts with an underscore are never loaded by Moon.

   The example draws a simple 20-candle average. Replace calc() and over() with your own rules.
   Use CLOSED candles only (the last candle in C is still forming) so nothing repaints.

   What you get:
     calc(C, ctx)   runs when the chart data changes.
                    C   = list of candles {t,o,h,l,c,v}, oldest first, newest last
                    ctx = {dec (price decimals), tf (minutes per candle), sym (e.g. 'XAUUSD')}
     under(x, e)    optional: draw BEHIND the candles
     over(x, e)     optional: draw ON TOP of the candles
     candleColor(i) optional: return a colour for candle number i
     x = the canvas, e = {X(i), Y(price), a0, a1 (first and last+1 visible candle), C, W, H, tf, sym, tri, tri2, css}
       X(i) gives the horizontal pixel of candle i, Y(price) the vertical pixel of a price.
*/
(function(){
  let LINE=[];
  function calc(C,ctx){
    const N=C.length,len=20;LINE=new Array(N).fill(null);
    for(let i=len-1;i<=N-2;i++){let s=0;for(let k=0;k<len;k++)s+=C[i-k].c;LINE[i]=s/len}   // closed candles only
  }
  function over(x,e){
    x.lineWidth=2;x.strokeStyle='#5b8cff';
    for(let i=Math.max(e.a0,1);i<e.a1;i++){if(LINE[i]==null||LINE[i-1]==null)continue;x.beginPath();x.moveTo(e.X(i-1),e.Y(LINE[i-1]));x.lineTo(e.X(i),e.Y(LINE[i]));x.stroke()}
    x.lineWidth=1;
  }
  MoonIndicator.register('myid',{calc,over});
})();
