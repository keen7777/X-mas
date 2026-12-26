export const vertexShader = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uFloat;
  uniform float uDrift;
  uniform float uRotation;
  uniform float uTopper;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aGlow;
  attribute float aKind;
  attribute float aSeed;
  attribute float aTopper;
  varying vec3 vColor;
  varying float vGlow;
  varying float vKind;
  void main() {
    vec3 p=position;
    float phase=aSeed*6.2831853;
    p.x+=sin(uTime*.76+phase)*uDrift*.07;
    p.y+=sin(uTime*.55+phase*2.)*uDrift*.072;
    p.z+=cos(uTime*.52+phase)*uDrift*.06;
    float angle=-uRotation*aTopper*uTopper;
    p.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xz;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    float blink=.82+.18*sin(uTime*(.75+aSeed*2.9)+phase*5.);
    float glitter=pow(max(0.,sin(uTime*(.9+aSeed*1.9)+phase*29.)),16.);
    vGlow=aGlow*(blink+glitter*.5);
    vColor=aColor;
    vKind=aKind;
    float perspective=clamp(22./max(4.,-mv.z),.55,2.);
    gl_PointSize=clamp((aSize*2.20+0.9)*uPixelRatio*perspective*(1.+glitter*.17),1.,22.);
  }`;
export const fragmentShader = `
  varying vec3 vColor;
  varying float vGlow;
  varying float vKind;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float d=length(p);
    if(d>1.) discard;
    float disk=exp(-dot(p,p)*9.0);
    float core=1.-smoothstep(.07,.43,d);
    float halo=exp(-dot(p,p)*3.9)*.13;
    float star=(exp(-abs(p.x)*35.)*exp(-abs(p.y)*3.5)+exp(-abs(p.y)*35.)*exp(-abs(p.x)*3.5))*.46*vKind;
    float intensity=(disk*.52+core*.48+halo+star)*vGlow;
    // Keep the chroma golden: no white center is introduced.
    gl_FragColor=vec4(vColor*intensity,1.);
  }`;
