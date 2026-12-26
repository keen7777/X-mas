const alpha=(cutoff,dt)=>1/(1+1/(2*Math.PI*cutoff*Math.max(dt,.001)));
export class OneEuroFilter{
  constructor(minCutoff=1.1,beta=.045,dCutoff=1){Object.assign(this,{minCutoff,beta,dCutoff});this.reset();}
  reset(){this.value=null;this.raw=null;this.dx=0;this.time=null;}
  filter(x,now){
    if(this.value===null){this.raw=this.value=x;this.time=now;return x;}
    const dt=Math.max(.001,(now-this.time)/1000),d=(x-this.raw)/dt;this.raw=x;this.time=now;
    this.dx+=alpha(this.dCutoff,dt)*(d-this.dx);
    const cutoff=this.minCutoff+this.beta*Math.abs(this.dx);
    this.value+=alpha(cutoff,dt)*(x-this.value);return this.value;
  }
}
