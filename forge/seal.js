(() => {
  'use strict';
  const face = document.querySelector('.turn');
  const coin = face.querySelector('.coin'), canvas = face.querySelector('canvas');
  const sides = Array.from(face.querySelectorAll('img'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pi = Math.PI;
  let render, raf, onscreen = false, rotation = 0, target = 0, tilt = 0, pitch = 0;
  let prevTime = 0, drag, skipClick, manual = false, flipped = false;
  function flip() {
    manual = true;
    target = pi * (Math.round(target/pi)+1);
    request();
  }
  function scroll() {
    if (!onscreen || manual || drag || motion.matches) return;
    const rect = face.getBoundingClientRect();
    const position = (rect.top + rect.height/2)/innerHeight;
    // Snap through the edge-on angle so the relief remains legible at rest.
    if (position < .36) flipped = true;
    if (position > .58) flipped = false;
    target = (flipped ? pi : 0) + Math.max(-.86, Math.min(.86,(position-.53)*1.45)) - .13;
    request();
  }
  function request() {
    if (!raf && onscreen) raf = requestAnimationFrame(paint);
  }
  function paint(now) {
    raf = 0;
    if (!onscreen) return;
    const dt = Math.min(42,now-prevTime);
    prevTime = now;
    const k = 1-Math.exp(-dt/(drag ? 33 : 183));
    const yaw = target + (drag || motion.matches ? 0 : tilt);
    rotation = motion.matches || Math.abs(yaw-rotation)<.001 ? yaw : rotation+(yaw-rotation)*k;
    const x = motion.matches ? 0 : -.072+pitch;
    if (render) render(rotation,x);
    else coin.style.transform = 'rotateX('+(-x)+'rad) rotateY('+rotation+'rad)';
    face.style.setProperty('--orbit',rotation*18+'deg');
    face.setAttribute('aria-pressed',String(Math.cos(rotation)<0));
    if (rotation !== yaw) request();
  }
  face.addEventListener('pointermove',e=>{
    if (drag && drag.id===e.pointerId) {
      const dx = (e.clientX-drag.x)/face.clientWidth;
      if (Math.abs(dx)>.018) {
        skipClick=manual=true;
        target = drag.start + dx*4.4;
      }
    } else if(e.pointerType==='mouse') {
      const rect=face.getBoundingClientRect();
      tilt=((e.clientX-rect.left)/rect.width-.5)*.81;
      pitch=((e.clientY-rect.top)/rect.height-.5)*.45;
    }
    request();
  });
  face.addEventListener('pointerleave',()=>{tilt=pitch=0;request()});
  face.addEventListener('pointerdown',e=>{
    if(e.button || !e.isPrimary) return;
    skipClick=false;
    face.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,start:rotation};
  });
  function release(){
    if(drag && skipClick) target=Math.round(target/pi)*pi;
    drag=null; request();
  }
  face.addEventListener('pointercancel',release);
  face.addEventListener('pointerup',release);
  face.addEventListener('click',e=>{ if(!skipClick || !e.detail) flip() });
  document.querySelector('.flip').onclick=flip;
  addEventListener('scroll',scroll,{passive:true});
  addEventListener('resize',()=>{scroll();request()});
  motion.addEventListener('change',()=>{target=Math.round(target/pi)*pi;scroll();request()});
  // A layered CSS coin also works when the browser has no GPU context.
  for(let i=-6;i<=6;i++){
    const layer=document.createElement('i');
    layer.style.transform='translateZ('+(i*.2)+'vw)';
    coin.append(layer);
  }
  function fallback(){ render=null; face.classList.remove('gpu'); request() }
  canvas.addEventListener('webglcontextlost',fallback);
  let started=false;
  new IntersectionObserver(([entry])=>{
    onscreen=entry.isIntersecting;
    if(!onscreen) return;
    if(!started){
      started=true;
      sides.forEach(img=>{img.loading="eager"});
      Promise.all(sides.map(s=>s.decode())).then(()=>{
        render=renderer();
        if(render){render(rotation,0);face.classList.add('gpu')}
        request();
      }).catch(fallback);
    }
    scroll();request();
  },{rootMargin:'200px'}).observe(face);

  function renderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl) return null;
    const program=gl.createProgram();
    function attach(type,src){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec3 position;
      attribute vec3 normal;
      attribute vec3 uv;
      uniform mat3 spin;
      varying vec3 vN, vP, coord;
      void main(){
        vP=spin*position;
        vN=spin*normal;
        coord=uv;
        gl_Position=vec4(.86*vP.xy,-vP.z*.45,1.-vP.z*.165);
      }`);
    attach(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec3 vN, vP, coord;
      uniform sampler2D front, back;
      uniform mat3 spin;
      vec3 bronze(vec2 uv) {
        return coord.z>0. ? texture2D(front,uv).rgb : texture2D(back,uv).rgb;
      }
      float heightAt(vec2 uv) {return dot(bronze(uv),vec3(.35,.52,.13));}
      void main(){
        vec3 N=normalize(vN);
        vec3 color;
        float metal=1.;
        if(abs(coord.z)>.5){
          vec2 uv=coord.xy;
          vec2 d=vec2(.0016,0.);
          float a=heightAt(uv-d)-heightAt(uv+d);
          float b=heightAt(uv-d.yx)-heightAt(uv+d.yx);
          N=normalize(N+spin*vec3(a*coord.z,-b,0.)*.63);
          color=bronze(uv);
          metal=.12+color.g*.85;
        }else{
          float tooth=sin(coord.x*188.);
          color=vec3(.59,.273,.102)*(.84+.21*tooth);
        }
        vec3 V=normalize(vec3(0.,0.,6.)-vP);
        vec3 R=reflect(-V,N);
        float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
        float key=max(0.,dot(N,normalize(vec3(-.72,.8,.67))));
        float strip=exp(-19.*pow(abs(R.x+R.y*.39+.27),2.));
        float hot=pow(max(0.,dot(R,normalize(vec3(.84,.5,-.35)))),8.);
        vec3 rgb=color*(.66+.48*key)+vec3(1.,.72,.42)*metal*(.35*strip+.36*rim+hot);
        gl_FragColor=vec4(rgb,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const data=[], count=320;
    const tri=(a,b,c)=>data.push(...a,...b,...c);
    // Flat dies, turned bevels and a fluted edge, all in one mesh.
    for(const side of [-1,1]){
      const die=(t,r=1)=>[r*Math.cos(t),r*Math.sin(t),.077*side,0,0,side,
        .5+.486*side*r*Math.cos(t),.5-.486*r*Math.sin(t),side];
      const rings=[[1,.077,.28,.96],[1.013,.064,.82,.57],[1.015,.057,1,0],[1.007,.048,.8,-.6],[1.007,0,1,0]];
      const edge=(t,[r,z,n,m])=>[r*Math.cos(t),r*Math.sin(t),side*z,n*Math.cos(t),n*Math.sin(t),m*side,t,z,0];
      for(let j=0;j<count;j++){
        const a=2*pi*j/count,b=2*pi*(j+1)/count;
        tri(die(a,0),die(a),die(b));
        for(let i=1;i<rings.length;i++){
          const p=edge(a,rings[i-1]),q=edge(b,rings[i-1]),r=edge(a,rings[i]),s=edge(b,rings[i]);
          tri(p,q,r);tri(q,r,s);
        }
      }
    }
    const buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    ['position','normal','uv'].forEach((name,i)=>{
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,12*i);
    });
    sides.forEach((img,i)=>{
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.uniform1i(gl.getUniformLocation(program,i?'back':'front'),i);
    });
    gl.enable(gl.DEPTH_TEST);
    const spin=gl.getUniformLocation(program,'spin');
    return (y,x)=>{
      const a=Math.cos(y),b=Math.sin(y),c=Math.cos(x),d=Math.sin(x);
      gl.uniformMatrix3fv(spin,false,[a,b*d,-b*c,0,c,d,b,-a*d,a*c]);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,data.length/9);
    };
  }
})();
