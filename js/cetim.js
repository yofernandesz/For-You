const FRAG = `precision highp float;
uniform vec2 R; uniform float T, P, F;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float dobra(vec2 p){
  float r=length(p), a=atan(p.x,p.y);
  float w=n(p*1.3+vec2(T*.05,0.))*2.4;
  float raio=sin(a*7.+w*2.2+r*1.1)*smoothstep(.06,.5,r)*.5/(1.+r*.9);
  float queda=sin(p.x*4.2+p.y*1.7+w*2.6+T*.12)*.30*smoothstep(.2,1.4,r);
  float fina=(n(p*vec2(3.2,1.8)+w)-.5)*.5;
  return (raio+queda+fina)*.17;
}
vec3 luz(vec3 N, vec3 base, vec3 brilho){
  vec3 L=normalize(vec3(-.45,.65,.75)), H=normalize(L+vec3(0,0,1)); float d=max(dot(N,L),0.);
  float s=pow(max(dot(N,H),0.),26.), s2=pow(max(dot(N,normalize(vec3(.6,.2,.9))),0.),60.);
  return base*(.16+.95*d*d)+brilho*(s*.55+s2*.22);
}
void main(){
  vec2 p=(gl_FragCoord.xy*2.-R)/R.y; float A=R.x/R.y;
  float lado=p.x<0.?-1.:1., x=abs(p.x);
  float borda=P*(A+.35)*(1.+.22*sin(p.y*1.4+1.)*(1.-P))*(1.-.18*p.y*(1.-P));
  if(P>0.&&x<borda){ float s=.55*smoothstep(borda-.22,borda,x)*(1.-P); gl_FragColor=vec4(vec3(.05,.03,.14)*s,s); return; }
  float k=max(A-borda,.02)/A; vec2 e=vec2(.004,0.);
  #define U(q) vec2(lado*((q.x*lado-borda)/k),q.y)
  float c=dobra(U(p)), dx=dobra(U((p+e.xy)))-c, dy=dobra(U((p+e.yx)))-c;
  vec3 N=normalize(vec3(-dx/e.x,-dy/e.x,1.05));
  vec3 cor=luz(N,vec3(.40,.22,.80),vec3(.80,.68,1.));
  // fitas: a vertical escorrega para baixo, a horizontal se afasta para os lados
  float w=.085, fv=step(abs(p.x),w)*step(p.y,1.-2.2*F), fh=step(abs(p.y),w)*step(F*A*1.1,abs(p.x));
  float sv=smoothstep(w+.05,w,abs(p.x))*step(p.y,1.-2.2*F), sh=smoothstep(w+.05,w,abs(p.y+.012))*step(F*A*1.1,abs(p.x));
  cor*=1.-.5*max(sv,sh);
  if(max(fv,fh)>0.){
    float t=(fv>0.?p.x:p.y)/w, l=fv>0.?p.y:p.x;
    float g=sin(l*3.+n(vec2(l*2.,3.))*4.)*.25;
    vec3 M=normalize(vec3(fv>0.?t*.35+N.x*.5:g+N.x*.4, fv>0.?g+N.y*.4:t*.35+N.y*.5,1.));
    cor=luz(M,vec3(.86,.13,.44),vec3(1.,.72,.86)*.8)*(1.-.35*smoothstep(.86,1.,abs(t)));
  }
  cor*=1.-.22*dot(p,p)/(A*A+1.);
  cor*=1.-.45*smoothstep(.10,.0,x-borda)*step(.001,P);
  gl_FragColor=vec4(cor,1.);
}`;

export function criarCetim(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const s = (tipo, src) => { const o = gl.createShader(tipo); gl.shaderSource(o, src); gl.compileShader(o); return o };
  const prog = gl.createProgram();
  gl.attachShader(prog, s(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  const fs = s(gl.FRAGMENT_SHADER, FRAG); gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); return null }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = k => gl.getUniformLocation(prog, k), uR = u('R'), uT = u('T'), uP = u('P'), uF = u('F');
  const ajustar = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d; gl.viewport(0, 0, canvas.width, canvas.height);
  };
  ajustar(); addEventListener('resize', ajustar);
  return (tempo, abertura, fita) => {
    gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, tempo);
    gl.uniform1f(uP, abertura); gl.uniform1f(uF, fita); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
