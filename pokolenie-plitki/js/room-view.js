import layouts from './room-mesh.js?v=atelier2'
export const prepareView=canvas=>createView(canvas,true)
export function createView(canvas,parallel=false) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:true, powerPreference:'low-power'})
  if (!gl) return
  const extension=parallel&&gl.getExtension('KHR_parallel_shader_compile')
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
    varying float shade, opacity, flight,varyId;
    mat2 turn(float a){
      float c=cos(a), s=sin(a);
      return mat2(c,s,-s,c);
    }
    vec3 project(vec2 coord,float z){
      return vec3((coord-vec2(.548,.432353))*vec2(1.636364,-1.112727)*z,z);
    }
    void main(){
      vec3 p;
      opacity=1.;
      shade=1.;
      flight=0.;
      varyId=part.x*883.+part.y*77.;
      edge=vec2(0.);
      surface=vec3(0.,0.,1.);
      if(mode>10.5){
        float roll=smoothstep(.085,.329,clock);
        float z=mix(5.17,2.553,roll);
        float r=.095*sqrt(1.-roll);
        float a=point.y;
        p=vec3(.019+(1.796-.047*(1.-roll))*point.x,-1.418+r*(1.-cos(a)),z-r*sin(a));
        uv=vec2(.55+.332*point.x,.874+.029*sin(a+roll*37.));
        shade=.56+.39*sin(a*.76)+.16*sin(a*2.-3.2);
        opacity=smoothstep(.085,.107,clock)*(1.-smoothstep(.314,.329,clock));
      }else if(mode>3.5){
        uv=point.xy;
        if(mode<4.5){
          float t=clamp((clock-.031)/.411,0.,1.);
          float f=1.-smoothstep(.0,.69,t);
          p=project(uv,3.83);
          p.y+=.554*f*clamp((uv.y-.025)/.152,0.,1.);
          vec2 pivot=project(vec2(.73,.014),3.83).xy;
          p.xy=turn(.094*sin(t*9.3)*(1.-t)*(1.-t))*(p.xy-pivot)+pivot;
          opacity=smoothstep(.031,.084,clock);
          shade=.81+.19*smoothstep(.183,.309,clock);
          flight=1.-f;
        }else if(mode<5.5){
          float t=clamp((clock-.24)/.327,0.,1.);
          float f=(1.-t)*(1.-t)*(1.+1.18*t);
          float chaise=1.-smoothstep(.412,.476,uv.x);
          float front=smoothstep(.549,.692,uv.y);
          float z=4.74-front*(.57+.92*chaise);
          p=project(uv,z);
          vec2 pivot=vec2(-.14,4.19);
          p.xz=turn(.093*f)*(p.xz-pivot)+pivot;
          p+=vec3(.394,-2.62,-1.34)*f;
          shade=1.-.14*f;
        }else if(mode<6.5){
          float t=clamp((clock-.485)/.236,0.,1.);
          float f=(1.-t)*(1.-t)*(1.+1.52*t);
          float z=mix(3.68,3.19,smoothstep(.679,.732,uv.y));
          p=project(uv,z);
          vec2 pivot=vec2(.034,3.422);
          p.xz=turn(-.21*f)*(p.xz-pivot)+pivot;
          p.xy=turn(.077*f)*(p.xy-vec2(.034,-1.15))+vec2(.034,-1.15);
          p+=vec3(.428,-1.334,-.72)*f;
          shade=1.-.15*f;
        }else if(mode<7.5){
          float t=clamp((clock-.626)/.198,0.,1.);
          float f=1.-smoothstep(.0,1.,t);
          float curve=length((uv-vec2(.854,.795))*vec2(9.9,5.1));
          p=project(uv,2.57+.307*min(1.,curve));
          p.x+=1.36*f;
          p.y+=.079*sin(t*3.14159)*(1.-t);
          shade=1.-.136*f;
        }else{
          bool book=mode<8.5;
          bool cup=mode>8.5&&mode<9.5;
          float start=book?.691:(cup?.756:.807);
          float t=clamp((clock-start)/(book?.143:.147),0.,1.);
          float f=1.-smoothstep(.0,1.,t);
          float z=book?mix(3.50,3.28,smoothstep(.68,.72,uv.y)):(cup?3.365:3.47);
          p=project(uv,z);
          vec2 pivot=project(book?vec2(.531,.7):(cup?vec2(.521,.68):vec2(.602,.68)),z).xy;
          p.xy=turn((book?.29:(cup?-.13:.19))*f)*(p.xy-pivot)+pivot;
          p+=vec3(book?-.43:(cup?.11:.26),book?.616:(cup?.806:.599),-.23)*f;
          shade=.995+.112*f;
          opacity=smoothstep(.0,.29,t);
        }
        float settle=mode<5.5?smoothstep(.612,.645,clock):smoothstep(.972,.991,clock);
        opacity*=1.-settle;
        p=mix(p,project(uv,point.z),mode<5.5?smoothstep(.502,.57,clock):settle);
      }else if(mode<.5){
        uv=point.xy;
        float z=point.z;
        p=vec3((uv.x-.548)*1.636364*z,(.432353-uv.y)*1.112727*z,z);
      }else{
        bool paper=stage<1.5;
        float t=clamp((clock-point.w)/(paper?.372:mix(.264,.187,wood)),0.,1.);
        float air=1.-t;
        float side=sign(part.x+.03);
        float joint=paper?0.:mix(.0042,.0021,wood)*smoothstep(.59,.945,t);
        vec2 local=(part.zw+joint)*point.xy;
        edge=point.xy+.5;
        vec3 home=paper?vec3(part.x+local.x,part.y+local.y,5.35):vec3(part.x+local.x,-1.425,part.y+local.y);
        uv=vec2(.548,.432353)+home.xy*vec2(.611111,-.898693)/home.z;
        if(t<=0.){gl_Position=vec4(3.,3.,3.,1.);return;}
        if(paper){
          float lengthDown=(1.-edge.y)*part.w;
          float pressed=part.w*smoothstep(.0,1.,t);
          float overhang=max(.0,lengthDown-pressed);
          float radius=.052-.026*t;
          float curl=min(3.08,overhang/radius);
          p=home;
          p.y+=overhang-radius*sin(curl);
          p.z-=radius*(1.-cos(curl));
          shade=.84+.16*cos(curl)+.23*sin(curl);
          opacity=(1.-smoothstep(2.89,3.04,overhang/radius))*smoothstep(.0,.095,t);
          if(mode<1.5){
            p=home;
            p.y+=overhang-radius*sin(curl)-.043*sin(curl*.5);
            opacity*=.24*sin(curl);
          }
        }else{
          surface=vec3(uv*home.z,home.z);
          float ease=1.-smoothstep(.0,1.,t);
          float height=mix(1.425+part.y*.585,.39+.12*sin(part.x*4.+part.y*3.),wood);
          float lift=height*ease*ease*(1.+.90*t);
          flight=smoothstep(.003,.35,lift);
          float bank=(1.-smoothstep(.015,.94,t))*(1.-.55*wood);
          float varied=sin(21.*part.x+13.*part.y);
          vec3 q=vec3(local.x,point.z,local.y);
          q.yz=turn(-bank*(1.07+.19*varied))*q.yz;
          q.xy=turn(bank*(.14*varied-.08*side))*q.xy;
          q.xz=turn(-bank*side*(.10+.07*varied))*q.xz;
          p=vec3(part.x,-1.425,part.y)+q;
          p.x-=side*bank*(.125+.04*varied);
          p.z-=bank*(.22-.08*varied);
          p.y+=lift;
          shade=1.-.21*bank+.13*sin(t*5.9+varied)*air;
          opacity=mix(1.,smoothstep(.0,.12,t),wood);
          if(mode<1.5){
            p=home;
            p.xz+=local*.095*flight;
            p.x+=min(lift,.38)*.44;
            p.z-=lift*.095;
            opacity=.54*smoothstep(.0,.11,air)*(1.-smoothstep(.035,.87,lift));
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
    varying float shade,opacity,flight,varyId;
    uniform sampler2D first,second,groups,shell,sofa,cut;
    uniform float mode,stage,clock,wood,masked,finishId;
    float grain(vec2 p){
      vec3 q=fract(vec3(p.xyx)*.1031);
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float contact(vec2 p,vec2 center,vec2 size){
      vec2 v=(p-center)/size;
      return 1.-smoothstep(.07,1.,dot(v,v));
    }
    float box(vec2 p,vec2 a,vec2 b,float w){
      vec2 d=min(p-a,b-p);
      return smoothstep(-w,w,min(d.x,d.y));
    }
    vec3 furnish(vec3 empty,vec3 finalColor,float t){
      if(masked<.5)return mix(empty,finalColor,smoothstep(.35,.8,t));
      if(t>=.991)return finalColor;
      vec3 clean=texture2D(shell,uv).rgb;
      if(finishId>.5&&finishId<2.5){
        float skirting=box(uv,vec2(.281,.675),vec2(.789,.701),.003);
        clean=mix(clean,empty*(.81+.16*smoothstep(.675,.706,uv.y)),skirting);
      }
      float seq=.006+.036*(1.-uv.x)+.016*uv.y;
      float decor=smoothstep(seq,seq+.127,t);
      float art=box(uv,vec2(.401,.239),vec2(.671,.471),.013);
      decor=mix(decor,smoothstep(.095,.209,t),art);
      float tree=contact(uv,vec2(.244,.52),vec2(.136,.35));
      decor=mix(decor,smoothstep(.074,.224,t),tree);
      float flank=abs(uv.x-.55)-.86*(uv.y-.675);
      float floorZone=smoothstep(.658,.674,uv.y)*(1.-smoothstep(.215,.237,flank));
      floorZone*=1.-box(uv,vec2(.191,.557),vec2(.284,.748),.005);
      float roll=smoothstep(.085,.329,t);
      float seam=.432353+1.281/mix(5.17,2.553,roll)-uv.y;
      float spread=smoothstep(-.003,.003,seam)*smoothstep(.069,.103,t);
      spread=mix(spread,1.,smoothstep(.313,.33,t));
      vec3 base=mix(empty,clean,mix(decor,spread,floorZone));
      float hem=(1.-smoothstep(.0,.034,abs(seam+.004)))*floorZone;
      base*=1.-.44*hem*smoothstep(.085,.116,t)*(1.-smoothstep(.298,.326,t));
      float left=contact(uv,vec2(.34,.345),vec2(.081,.18));
      float right=contact(uv,vec2(.754,.345),vec2(.081,.18));
      float lamp=contact(uv,vec2(.73,.217),vec2(.12,.133));
      float amber=left*smoothstep(.068,.155,t)+right*smoothstep(.099,.19,t)+lamp*smoothstep(.17,.285,t);
      base+=vec3(.143,.079,.026)*amber*(1.-smoothstep(.285,.467,t));
      float a=clamp((t-.24)/.327,0.,1.);
      float glide=(1.-a)*(1.-a)*(1.+1.18*a);
      vec2 sofaFloor=vec2(.528+.066*glide,.717+.894*glide);
      float occlusion=.45*contact(uv,sofaFloor,vec2(.326,.052));
      occlusion+=.38*contact(uv,sofaFloor+vec2(-.18,.042),vec2(.116,.038));
      base*=1.-occlusion*smoothstep(.28,.467,t);
      base=mix(base,texture2D(sofa,uv).rgb,smoothstep(.561,.612,t));
      if(abs(finishId-2.)<.1&&uv.y>.692&&uv.y<.94&&uv.x>.751){
        float stripe=uv.x-.718*(uv.y-.698);
        float hemFix=box(vec2(stripe,uv.y),vec2(.755+.012*smoothstep(.736,.905,uv.y),.697),vec2(.798,.934),.004);
        vec3 cloth=texture2D(shell,uv-vec2(.044,0.)).rgb;
        base=mix(base,cloth,hemFix*spread);
      }
      float b=clamp((t-.485)/.236,0.,1.);
      float drop=(1.-b)*(1.-b)*(1.+1.52*b);
      float slide=smoothstep(.626,.824,t);
      vec2 footOffset=vec2(.085,.531)*drop;
      float shadow=.274*contact(uv,vec2(.563,.796)+footOffset,vec2(.148,.059));
      shadow+=.48*contact(uv,vec2(.46,.825)+footOffset,vec2(.025,.008));
      shadow+=.46*contact(uv,vec2(.645,.835)+footOffset,vec2(.026,.008));
      shadow*=smoothstep(.16,.88,b);
      vec2 puff=vec2(.861+.313*(1.-slide),.909);
      shadow+=.33*contact(uv,puff,vec2(.128,.058))+.35*contact(uv,puff+vec2(0.,.013),vec2(.091,.027))*slide;
      base*=1.-min(shadow,.7);
      return mix(base,finalColor,smoothstep(.95,.972,t));
    }
    void main(){
      if(mode>10.5){
        vec3 weave=texture2D(shell,uv).rgb;
        gl_FragColor=vec4(weave*shade,opacity);
        return;
      }
      if(mode>3.5){
        vec3 id=mode<5.5?texture2D(cut,uv).rgb:texture2D(groups,uv).rgb;
        float alpha=mode<4.5?id.g:(mode<5.5?id.r:((mode>6.5&&mode<7.5)?id.b:id.g));
        if(alpha<.014)discard;
        vec3 body=mode<5.5?texture2D(sofa,uv).rgb:texture2D(second,uv).rgb;
        vec2 px=uv*vec2(1536.,1024.);
        if(mode<4.5){
          float gleam=contact(uv,vec2(.615+.256*flight,.218),vec2(.024,.031));
          body+=vec3(.27,.184,.078)*gleam;
        }else if(mode>5.5&&mode<6.5){
          float back=698.6+.032*(px.x-726.);
          float rim=740.+.035*(px.x-704.);
          if(px.y<back-.8)discard;
          float plane=1.-smoothstep(rim-1.,rim+1.,px.y);
          if(plane>.001){
            float along=clamp((px.y-back)/(rim-back),0.,1.);
            float u=(px.x-696.)/308.;
            float vein=grain(floor(px*vec2(.19,.42)))+.52*grain(floor(px));
            float cloud=sin(21.*u+along*8.+sin(39.*u))*.5+.5;
            vec3 slab=vec3(.558,.449,.353)*(.978-.146*u+.071*along+.044*vein+.042*cloud);
            float inset=abs(px.x-(854.-4.*along));
            float tip=along<.412?mix(121.,63.,along/.412):mix(63.,147.,(along-.412)/.588);
            float join=1.-smoothstep(6.,11.,abs(inset-tip));
            vec3 oak=vec3(.811,.512,.241)*(.998-.194*u+.062*vein);
            vec2 rock=vec2(.876+.098*u,.954+.044*along);
            vec3 detail=texture2D(first,rock).rgb;
            float luminance=dot(detail,vec3(.299,.587,.114));
            slab*=.77+.39*luminance;
            slab=mix(slab,oak*(.89+.084*vein),join);
            float cover=contact(px,vec2(819.,720.),vec2(78.,23.));
            float pot=contact(px,vec2(930.,716.),vec2(37.,12.));
            slab*=1.-.56*cover*smoothstep(.74,.833,clock)-.54*pot*smoothstep(.86,.95,clock);
            float finish=smoothstep(.824,.903,clock)*(1.-smoothstep(872.,895.,px.x));
            finish=max(finish,smoothstep(.943,.969,clock));
            body=mix(body,slab,plane*(1.-finish));
          }
        }else if(mode>7.5&&mode<8.5){
          float side=clamp((714.-px.y)/17.,0.,1.);
          float bevel=clamp((px.y-715.)/21.,0.,1.);
          float slope=.049*(px.x-765.);
          alpha*=box(px,vec2(766.+11.*side,697.+slope*.52),vec2(869.-9.*bevel,732.+slope),1.1);
          float bare=box(px,vec2(768.,690.),vec2(840.,713.),5.);
          body=mix(body,vec3(.193,.155,.112)+.023*grain(floor(px)),bare*(1.-smoothstep(.89,.915,clock)));
          body*=1.-.48*contact(px,vec2(806.,708.),vec2(26.,10.))*smoothstep(.82,.89,clock)*(1.-smoothstep(.883,.913,clock));
        }else if(mode>8.5&&mode<9.5){
          float d=length(vec2(px.x-802.8,max(abs(px.y-695.6)-7.,0.)*2.67));
          alpha*=1.-smoothstep(18.6,20.2,d);
        }else if(mode>9.5){
          float foot=clamp((px.y-677.)/43.,0.,1.);
          float halfWidth=24.6-6.*foot;
          float pot=box(px,vec2(923.-halfWidth,674.),vec2(923.+halfWidth,719.),1.8);
          float leaf=box(px,vec2(894.,638.),vec2(953.,679.),1.5)*(1.-smoothstep(.26,.55,dot(body,vec3(.23,.66,.11))));
          alpha*=max(pot,leaf);
        }
        if(alpha<.014)discard;
        gl_FragColor=vec4(body*shade,opacity*alpha);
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
          light*=mix(1.-.175*flight,1.,bevel)+.24*sun*(1.-bevel*.58);
        }
        vec3 color=texture2D(second,sampleAt).rgb;
        if(stage>1.5&&flight>.001){
          vec2 patchUV=vec2(.629+.19*edge.x,.964-.082*edge.y);
          if(wood>.5)patchUV=vec2(.584+.29*edge.x,.931-.041*edge.y);
          vec3 mineral=texture2D(second,patchUV).rgb;
          float gleam=1.-smoothstep(0.,.26,abs(.65*edge.x+.42*edge.y-1.6*flight+.29));
          mineral*=.93+.13*grain(floor(vec2(varyId,9.)));
          color=mix(color,mineral,flight)+vec3(.11,.092,.063)*gleam*flight;
        }
        if(mode>2.5){light*=.78-.25*flight;if(flight<.006)discard;}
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
      float floorY=max(.672,.672+max(.815*(.244-u),.792*(u-.845)));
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
        float wall=step(border,.306)*step(.139,v);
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
        float region=smoothstep(.001,.006,.304-abs(u-.543))*smoothstep(.138,.142,v)*(1.-smoothstep(.657,.661,v));
        float indirect=smoothstep(.045,.928,t);
        {
          float trim=step(.232,u)*step(u,.852)*step(.134,v)*step(v,.676);
          indirect=mix(indirect,smoothstep(.903,.986,t),trim);
        }
        blend=mix(indirect,coat,region)*(1.-floorMask);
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
  if(!extension)return initialize(gl,program)
  return new Promise((resolve,reject)=>{
    const ready=()=>{
      if(gl.isContextLost()){resolve();return}
      if(!gl.getProgramParameter(program,extension.COMPLETION_STATUS_KHR)){
        requestAnimationFrame(ready)
        return
      }
      try{resolve(initialize(gl,program))}catch(error){reject(error)}
    }
    requestAnimationFrame(ready)
  })
}
function initialize(gl,program){
  const canvas=gl.canvas
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const info=gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw Error(info)
  }
  gl.useProgram(program)
  const uniform = key=>gl.getUniformLocation(program,key)
  const finishId=uniform('finishId'),cam=uniform('camera'),progress=uniform('clock'),stage=uniform('stage'),mode=uniform('mode'),wood=uniform('wood'),masked=uniform('masked')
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
  const indices=gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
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
      const wood=!paper&&layout===layouts[1]
      const jitter=(((i+1)*137)%29)/29
      const delay=paper?.006+.066*i:wood?
        .13+.441*(5.35-z)/3.45+.166*(x+2.55)/5.1+.055*jitter:
        .107+.396*(5.35-z)/3.45+.145*(x+2.55)/5.1+.065*jitter
      const vertex=(u,v,h=0)=>[u,v,h,delay,x,z,w,d]
      const count=paper?224:1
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
  const paper=batch(Array.from({length:10},(_,i)=>[-2.394+.531*i,.193,.531,3.075]),true)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  const fabric=gl.createBuffer(),arc=[]
  for(let i=0;i<=36;i++){
    const angle=Math.PI*i/36
    arc.push(-1,angle,0,0,1,angle,0,0)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,fabric)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arc),gl.STATIC_DRAW)
  const draw=(a,b,value,x,y,oak,mask,under,wall)=>{
    if(!a||!b)return false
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
    gl.uniform1f(finishId,(wall||0)*2+(oak||0))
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
    const weight=ramp(0,.64)*(1-ramp(3.05,3.90))
    const pan=.135*Math.sin(value*Math.PI*.5)+.055*focusWall+.026*x
    const tilt=.016*y-.068*focusWall+.174*focusFloor
    const zoom=.125+.196*focusWall+.223*focusFloor+.185*ramp(2.86,3.32)
    gl.uniform3f(cam,pan*weight,tilt*weight,zoom*weight)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0)
    if(step===3&&mask&&t<.991){
      gl.enable(gl.BLEND)
      if(t>.085&&t<.329){
        gl.bindBuffer(gl.ARRAY_BUFFER,fabric)
        gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
        gl.uniform1f(mode,11)
        gl.drawArrays(gl.TRIANGLE_STRIP,0,arc.length/4)
        gl.bindBuffer(gl.ARRAY_BUFFER,room)
        gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0)
      }
      const place=(id,top,bottom)=>{
        gl.uniform1f(mode,id)
        gl.drawElements(gl.TRIANGLES,720*(bottom-top),gl.UNSIGNED_SHORT,1440*top)
      }
      if(t>.031&&t<.645)place(4,0,22)
      if(t>.24&&t<.645)place(5,40,67)
      if(t>.485)place(6,54,71)
      if(t>.626)place(7,55,80)
      if(t>.691)place(8,55,60)
      if(t>.756)place(9,53,58)
      if(t>.807)place(10,50,59)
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
  draw.dispose=()=>{
    for(const tex of textures.values())gl.deleteTexture(tex)
    textures.clear()
    for(const buffer of [fabric,indices,room,paper.buffer,...floors.map(f=>f.buffer)])gl.deleteBuffer(buffer)
    gl.useProgram(null)
    gl.deleteProgram(program)
    resample=null
  }
  return draw
}