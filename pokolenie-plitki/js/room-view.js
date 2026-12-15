import layouts from './room-mesh.js?v=atelier2'
export function createView(canvas) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:true, powerPreference:'low-power'})
  if (!gl) return
  const program = gl.createProgram()
  function shader(type, source) {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    gl.attachShader(program,s)
    gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec4 point, part;
    uniform vec3 camera;
    uniform float mode, stage, clock, wood;
    varying vec2 uv, edge;
    varying vec3 surface;
    varying float shade, opacity, flight;
    mat2 turn(float a){
      float c=cos(a), s=sin(a);
      return mat2(c,s,-s,c);
    }
    void main(){
      vec3 p;
      opacity=1.;
      shade=1.;
      flight=0.;
      edge=vec2(0.);
      surface=vec3(0.,0.,1.);
      if(mode>3.5){
        uv=point.xy;
        float z;
        vec2 shift, pivot;
        float angle;
        if(mode<4.5){
          float t=clamp((clock-.055)/.485,0.,1.);
          float f=1.-smoothstep(.0,.48,t);
          z=3.82;
          pivot=vec2(.73,.006);
          shift=vec2(0.,-.25*f);
          angle=.049*sin(t*12.)*(1.-t)*(1.-t);
          opacity=smoothstep(.01,.20,t);
        }else if(mode<5.5){
          float t=clamp((clock-.259)/.32,0.,1.);
          float f=(1.-t)*(1.-t);
          z=4.36-1.09*f;
          pivot=vec2(.53,.71);
          shift=vec2(.036*f,.887*f);
          angle=0.;
        }else if(mode<6.5){
          float t=clamp((clock-.509)/.348,0.,1.);
          float f=(1.-t)*(1.-t);
          z=3.05-.91*f;
          pivot=vec2(.562,.797);
          shift=vec2(.097*f,.476*f);
          angle=-.045*f;

        }else{
          float t=clamp((clock-.642)/.245,0.,1.);
          float f=(1.-t)*(1.-t);
          z=2.69-.12*f;
          pivot=vec2(.856,.887);
          shift=vec2(.293*f,-.029*sin(t*3.14159)*(1.-t));
          angle=.085*f;
        }
        float rest=mode<4.5?3.82:(mode<5.5?4.36:(mode<6.5?3.05:2.69));
        vec2 anchor=(pivot+shift-vec2(.548,.432353))*vec2(1.636364,-1.112727)*z;
        p=vec3(anchor+turn(angle)*((uv-pivot)*vec2(1.636364,-1.112727)*rest),z);
      }else if(mode<.5){
        uv=point.xy;
        float z=point.z;
        p=vec3((uv.x-.548)*1.636364*z,(.432353-uv.y)*1.112727*z,z);
      }else{
        bool paper=stage<1.5;
        float t=clamp((clock-point.w)/(paper?.365:.238),0.,1.);
        float air=1.-t;
        float side=sign(part.x+.03);
        vec2 local=part.zw*point.xy;
        edge=point.xy+.5;
        vec3 home=paper?vec3(part.x+local.x,part.y+local.y,5.35):vec3(part.x+local.x,-1.38,part.y+local.y);
        uv=vec2(.548,.432353)+home.xy*vec2(.611111,-.898693)/home.z;
        if(t<=0.){gl_Position=vec4(3.,3.,3.,1.);return;}
        if(paper){
          float bend=max(.0,air*3.58-edge.y*3.2);
          float curl=min(3.13,bend/.069);
          p=home;
          p.y+=bend-.069*sin(curl);
          p.z-=.069*(1.-cos(curl))+.026*sin(air*3.14159);
          p.x+=side*.056*air*air;
          shade=1.+.21*sin(curl)-.31*smoothstep(1.7,3.1,curl);
          opacity=(1.-smoothstep(.194,.219,bend))*smoothstep(.01,.12,t);
          if(mode<1.5){p.z=5.35;p.x+=.052*air;opacity*=.23*smoothstep(0.,.2,air);}
        }else{
          float drift=air*air;
          surface=vec3(uv*home.z,home.z);
          float drop=1.-smoothstep(.0,1.,t);
          float height=mix(.56,2.9,smoothstep(2.1,5.25,part.y));
          float lift=mix(height,.29,wood)*drop;
          flight=smoothstep(.02,.58,lift);
          float bank=air*smoothstep(0.,.42,air)*(1.-wood*.81)*min(1.,height*.51);
          vec3 q=vec3(local.x,point.z,local.y);
          q.yz=turn(-bank*(.96+.12*side))*q.yz;
          q.xy=turn(side*bank*.20)*q.xy;
          q.xz=turn(bank*side*.35)*q.xz;
          p=vec3(part.x,-1.38,part.y)+q;
          p.x+=side*drift*(.14+wood*.085);
          p.z-=drift*(.18-.14*wood);
          p.y+=lift;
          shade=1.-.24*bank+.16*sin(t*5.9)*air;
          opacity=smoothstep(.0,.24,t);
          if(mode<1.5){
            p=home;
            p.xz+=local*.085*flight;
            p.x+=lift*.31;
            p.z-=lift*.098;
            opacity=.41*smoothstep(.0,.085,air)*smoothstep(.21,.89,t);
          }
        }
      }
      float z=p.z;
      float w=z-camera.z;
      gl_Position=vec4(p.x*1.222222+.096*z+camera.x*(1.-z*.255),p.y*1.797386+.135294*z+camera.y, .65*w-.96,w);
    }`)
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec2 uv,edge;
    varying vec3 surface;
    varying float shade,opacity,flight;
    uniform sampler2D first,second,groups,shell,sofa,cut;
    uniform float mode,stage,clock,wood,masked;
    float grain(vec2 p){
      vec3 q=fract(vec3(p.xyx)*.1031);
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float contact(vec2 p,vec2 center,vec2 size){
      vec2 v=(p-center)/size;
      return 1.-smoothstep(.07,1.,dot(v,v));
    }
    vec3 furnish(vec3 empty,vec3 finalColor,float t){
      if(masked<.5)return mix(empty,finalColor,smoothstep(.35,.8,t));
      if(t>=.964)return finalColor;
      vec3 clean=texture2D(shell,uv).rgb;
      float seq=.008+.047*(1.-uv.x)+.019*uv.y;
      float decor=smoothstep(seq,seq+.129,t);
      float floorZone=smoothstep(.636,.669,uv.y)*(1.-smoothstep(.218,.248,abs(uv.x-.544)-.86*(uv.y-.674)));
      float roll=smoothstep(.061,.296,t);
      float seam=.613+.405*roll-uv.y;
      float spread=smoothstep(-.006,.013,seam);
      vec3 base=mix(empty,clean,mix(decor,spread,floorZone));
      float hem=(1.-smoothstep(.0,.015,abs(seam)))*floorZone*step(.675,uv.y)*step(uv.y,.934);
      base*=1.-.16*hem;
      float a=pow(1.-clamp((t-.259)/.32,0.,1.),2.);
      float land=smoothstep(.26,.362,t);
      vec2 sofaFloor=vec2(.528+.036*a,.716+.887*a);
      float shade=contact(uv,sofaFloor,vec2(.335,.059));
      shade+=.62*contact(uv,sofaFloor+vec2(-.175,.044),vec2(.103,.035));
      base*=1.-.53*shade*land;
      base=mix(base,texture2D(sofa,uv).rgb,smoothstep(.579,.667,t));
      float drop=1.-pow(1.-clamp((t-.509)/.348,0.,1.),2.);
      float slide=1.-pow(1.-clamp((t-.642)/.245,0.,1.),2.);
      float shadow=.29*contact(uv,vec2(.565+.097*(1.-drop),.801+.476*(1.-drop)),vec2(.15,.061))*drop;
      vec2 footOffset=vec2(.097,.476)*(1.-drop);
      shadow+=.43*contact(uv,vec2(.46,.825)+footOffset,vec2(.026,.008))*drop;
      shadow+=.42*contact(uv,vec2(.645,.835)+footOffset,vec2(.026,.008))*drop;
      shadow+=.49*contact(uv,vec2(.859+.293*(1.-slide),.9),vec2(.132,.061))*slide;
      base*=1.-shadow;
      return mix(base,finalColor,smoothstep(.887,.964,t));
    }
    void main(){
      if(mode>3.5){
        vec3 body=mode<5.5?texture2D(sofa,uv).rgb:texture2D(second,uv).rgb;
        vec3 id=mode<5.5?texture2D(cut,uv).rgb:texture2D(groups,uv).rgb;
        float alpha=mode<4.5?id.g:(mode<5.5?id.r:(mode<6.5?id.g:id.b));
        if(alpha<.03)discard;
        gl_FragColor=vec4(body,opacity*alpha);
        return;
      }
      if(mode>.5){
        float rim=min(min(edge.x,1.-edge.x),min(edge.y,1.-edge.y));
        if(mode<1.5){
          float weight=stage>1.5?smoothstep(0.,.045+.21*flight,rim):1.;
          gl_FragColor=vec4(.085,.052,.026,opacity*weight);
          return;
        }
        if(opacity<.002)discard;
        float light=shade;
        vec2 sampleAt=uv;
        if(stage>1.5){
          vec2 pos=surface.xy/surface.z;
          sampleAt=1.-abs(1.-abs(pos));
          float bevel=smoothstep(0.,.012,rim);
          float sun=(1.-smoothstep(.0,.17,abs(edge.x+.24*edge.y-1.56*(1.-flight))))*flight;
          light*=mix(.975-.15*flight,1.,bevel)+.24*sun*(1.-bevel*.58);
        }
        vec3 color=texture2D(second,sampleAt).rgb;
        if(stage>1.5&&flight>.001){
          vec2 patchUV=vec2(.623+.206*edge.x,.958-.086*edge.y);
          if(wood>.5)patchUV=vec2(.584+.29*edge.x,.931-.041*edge.y);
          vec3 mineral=texture2D(second,patchUV).rgb;
          color=mix(color,mineral,flight);
        }
        if(mode>2.5)light*=.85-.24*flight;
        gl_FragColor=vec4(color*light,opacity*(1.-smoothstep(.955,1.,clock)));
        return;
      }
      vec3 a=texture2D(first,uv).rgb,b=texture2D(second,uv).rgb;
      float u=uv.x,v=uv.y,t=clock;
      if(stage>3.5){
        float windowMask=(1.-smoothstep(.18,.27,u))*(1.-smoothstep(.65,.91,v));
        float outside=smoothstep(.0,.68,t);
        float inside=smoothstep(.115,.96,t);
        float twilight=4.*t*(1.-t);
        float lamp=contact(uv,vec2(.73,.204),vec2(.17,.18));
        float left=contact(uv,vec2(.34,.345),vec2(.095,.21));
        float right=contact(uv,vec2(.754,.345),vec2(.095,.21));
        float warmth=lamp*smoothstep(.43,.75,t)+(left+right)*smoothstep(.55,.79,t);
        vec3 room=mix(a,b,mix(inside,outside,windowMask));
        room*=mix(vec3(1.),vec3(.82,.74,.72),twilight*(1.-.43*windowMask));
        room+=vec3(.23,.115,.032)*warmth*(1.-smoothstep(.79,1.,t));
        gl_FragColor=vec4(room,1.);
        return;
      }
      float floorY=max(.672,.672+max(.814*(.244-u),.791*(u-.845)));
      float floorMask=smoothstep(floorY-.002,floorY+.002,v);
      float blend=0.;
      float speck=grain(floor(uv*vec2(1240.,840.)))-.5;
      if(stage<.5){
        float stroke=grain(vec2(floor(v*810.),2.))-.5;
        float sweep=.035+.279*u+.172*v+.023*sin(8.*u+4.*v)+speck*.006+stroke*.008;
        float walls=smoothstep(sweep-.025,sweep+.019,t);
        b*=1.-(1.-smoothstep(.0,.075,abs(t-sweep)))*.098*(.86+stroke*.28);
        float pour=smoothstep(.54,.975,t);
        float front=length(vec2((u-.39)*.29,(v-.70)*.85))+.007*sin(u*22.+v*5.);
        float lip=.388*pour-front;
        blend=mix(walls,smoothstep(0.,.019,lip),floorMask);
        b+=floorMask*.115*(1.-smoothstep(.0,.025,abs(lip)))*pour;
      }else if(stage<1.5){
        float border=abs(u-.542);
        float wall=step(border,.306)*step(.138,v);
        float y=clamp((v-.138)/.534,0.,1.);
        float brush=clamp((u-.237)/.61,.0,1.)*7.96+.031*sin(8.*v)+.006*sin(27.*v);
        float bristle=grain(vec2(floor(u*1024.),4.))-.5;
        float coat=0.,wetEdge=0.;
        for(int i=0;i<2;i++){
          float k=clamp(floor(brush-.5)+float(i),0.,7.);
          float stroke=mix(y,1.-y,mod(k,2.));
          float edge=abs(brush-k-.5);
          float time=.038+.115*k+.11*stroke+.011*edge*edge+.004*bristle+.002*speck;
          float width=1.-smoothstep(.524,.59,edge+speck*.036);
          coat=max(coat,width*smoothstep(time-.004,time+.007,t));
          wetEdge=max(wetEdge,width*(1.-smoothstep(.0,.077,abs(t-time))));
        }
        coat=max(coat,smoothstep(.94,.995,t));
        if(wood>.5)coat=mix(coat,smoothstep(.92,.995,t),wall);
        else b*=1.-.09*coat*wall*(1.-smoothstep(.09,.26,t-.77*u))+.115*wetEdge*wall*(.9+.3*bristle);
        blend=coat*(1.-floorMask);
      }else if(stage<2.5){
        if(t<.36){
          float z=1./max(v-.432353,.22);
          float wx=(u-.548)*z;
          float line=.041+.185*u+.049*(v-.67)+.011*sin(8.*u+12.*v)+.003*speck;
          if(wood>.5)line=.045+.023*floor(8.*u)+.061*(v-.67);
          float spread=smoothstep(line-.009,line+.011,t);
          float wet=(1.-smoothstep(.0,.067,abs(t-line)))*floorMask;
          if(wood<.5)a+=wet*(.055+.064*cos(wx*184.));
          a=mix(a,texture2D(groups,uv).rgb,floorMask*(1.-spread));
        }
        blend=smoothstep(.935,.995,t);
      }else{
        gl_FragColor=vec4(furnish(a,b,t),1.);
        return;
      }
      float glass=(1.-smoothstep(.231,.24,u))*smoothstep(.405*u-.008,.405*u+.009,v)*(1.-smoothstep(.85-.79*u,.87-.79*u,v));
      float exposure=smoothstep(.105,.88,t);
      gl_FragColor=vec4(mix(a,b,mix(blend,exposure,glass)),1.);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return
  gl.useProgram(program)
  const uniform = key=>gl.getUniformLocation(program,key)
  const cam=uniform('camera'),progress=uniform('clock'),stage=uniform('stage'),mode=uniform('mode'),wood=uniform('wood'),masked=uniform('masked')
  gl.uniform1i(uniform('groups'),2)
  gl.uniform1i(uniform('shell'),3)
  gl.uniform1i(uniform('sofa'),4)
  gl.uniform1i(uniform('cut'),5)
  gl.uniform1i(uniform('second'),1)
  const points=new Float32Array(121*83*4), faces=[]
  for(let j=0;j<=82;j++) for(let i=0;i<=120;i++){
    const n=j*121+i,u=i/120,v=j/82
    const x=(u-.548)*36/22,y=((.5-v)*.68-.046)*36/22
    const z=Math.min(5.35,(x<0?2.67:2.60)/Math.abs(x),y<0?-1.42/y:1.76/y)
    points.set([u,v,z,z],n*4)
    if(i<120&&j<82)faces.push(n,n+1,n+121,n+1,n+122,n+121)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW)
  const room=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,room)
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
  const loc=gl.getAttribLocation(program,'point')
  gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
  gl.enableVertexAttribArray(loc)
  const textures=new Map()
  let resample=null
  function bind(pic,index){
    gl.activeTexture(gl.TEXTURE0+index)
    if(textures.has(pic)){
      const saved=textures.get(pic)
      textures.delete(pic)
      textures.set(pic,saved)
      return gl.bindTexture(gl.TEXTURE_2D,saved)
    }
    if(textures.size>=9){
      const oldest=textures.keys().next().value
      gl.deleteTexture(textures.get(oldest))
      textures.delete(oldest)
    }
    const tex=gl.createTexture()
    textures.set(pic,tex)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    let pixels=pic
    if(pic.naturalWidth>canvas.width*1.25){
      if(!resample)resample=document.createElement('canvas')
      resample.width=canvas.width
      resample.height=canvas.height
      const context=resample.getContext('2d',{alpha:false})
      context.drawImage(pic,0,0,canvas.width,canvas.height)
      pixels=resample
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
  }
  const piece=gl.getAttribLocation(program,'part')
  function batch(layout,paper){
    const data=[],sides=[]
    const quad=(dst,a,b,c,d)=>dst.push(...a,...b,...c,...a,...c,...d)
    layout.forEach(([x,z,w,d],i)=>{
      const delay=paper?.01+.064*i:.176+.427*(5.35-z)/3.45+.129*(x+2.55)/5.1+.01*((i*7)%11)/10
      const vertex=(u,v,h=0)=>[u,v,h,delay,x,z,w,d]
      const count=paper?88:1
      for(let j=0;j<count;j++){
        const a=j/count-.5,b=(j+1)/count-.5
        quad(data,vertex(-.5,a),vertex(.5,a),vertex(.5,b),vertex(-.5,b))
      }
      if(!paper){
        const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]
        corners.forEach((v,j)=>{
          const u=corners[(j+1)%4]
          quad(sides,vertex(...v),vertex(...u),vertex(...u,-.016),vertex(...v,-.016))
        })
      }
    })
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data.concat(sides)),gl.STATIC_DRAW)
    return {buffer,count:data.length/8,sides:sides.length/8}
  }
  const floors=layouts.map(l=>batch(l,false))
  const paper=batch(Array.from({length:10},(_,i)=>[-2.421+.531*i,.188,.531,3.11]),true)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  return (a,b,value,x,y,oak,mask,under,wall)=>{
    if(gl.isContextLost())return false
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.bindBuffer(gl.ARRAY_BUFFER,room)
    gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
    bind(a,0)
    bind(b,1)
    if(value<3)mask=null
    bind(under||mask?.[0]||a,2)
    bind(mask?.[1]||a,3)
    bind(mask?.[2]||a,4)
    bind(mask?.[3]||a,5)
    const step=Math.floor(value),t=value-step
    gl.uniform1f(masked,mask?1:0)
    gl.uniform1f(wood,step===1?wall:oak)
    gl.uniform1f(progress,t)
    gl.uniform1f(stage,step)
    gl.uniform1f(mode,0)
    const ramp=(a,b)=>{
      const u=Math.max(0,Math.min(1,(value-a)/(b-a)))
      return u*u*(3-2*u)
    }
    const focusWall=ramp(.72,1.52)*(1-ramp(1.74,2.24))
    const focusFloor=ramp(1.84,2.56)*(1-ramp(2.84,3.34))
    const weight=ramp(0,.64)*(1-ramp(3.05,3.55))
    const pan=.135*Math.sin(value*Math.PI*.5)+.055*focusWall+.026*x
    const tilt=.016*y-.068*focusWall+.174*focusFloor
    const zoom=.115+.196*focusWall+.223*focusFloor
    gl.uniform3f(cam,pan*weight,tilt*weight,zoom*weight)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0)
    if(step===3&&mask&&t<.964){
      gl.enable(gl.BLEND)
      const place=(id,top,bottom)=>{
        gl.uniform1f(mode,id)
        gl.drawElements(gl.TRIANGLES,720*(bottom-top),gl.UNSIGNED_SHORT,1440*top)
      }
      if(t>.055&&t<.669)place(4,0,22)
      if(t>.259&&t<.669)place(5,40,67)
      if(t>.509)place(6,49,71)
      if(t>.642)place(7,55,80)
    }
    if((step===2||step===1&&wall)&&t>.005){
      const shape=step===2?floors[oak]:paper
      gl.bindBuffer(gl.ARRAY_BUFFER,shape.buffer)
      gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,0)
      gl.enableVertexAttribArray(piece)
      gl.vertexAttribPointer(piece,4,gl.FLOAT,false,32,16)
      gl.enable(gl.BLEND)
      gl.uniform1f(mode,1)
      gl.drawArrays(gl.TRIANGLES,0,shape.count)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.enable(gl.DEPTH_TEST)
      gl.uniform1f(mode,2)
      gl.drawArrays(gl.TRIANGLES,0,shape.count)
      if(shape.sides){
        gl.uniform1f(mode,3)
        gl.drawArrays(gl.TRIANGLES,shape.count,shape.sides)
      }
      gl.disableVertexAttribArray(piece)
    }
    return true
  }
}