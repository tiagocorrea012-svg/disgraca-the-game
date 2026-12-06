'use strict';
// Acabamento de imagem: antialiasing (FXAA), sombra de contato (ambient occlusion), brilho (bloom), desfoque de movimento, cor, tensão e grão.
function criarPos(renderer){
 if(!(renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture')))return null;
 // profundidade em 24 bits: com os 16 do padrão, o chão visto de lado ganhava listras e tremores
 const tam=new THREE.Vector2(),fundo=new THREE.DepthTexture();fundo.type=THREE.UnsignedIntType;const rt=new THREE.WebGLRenderTarget(1,1,{depthTexture:fundo});
 const niveis=[4,8,16].map(d=>({d,a:new THREE.WebGLRenderTarget(1,1,{depthBuffer:false}),b:new THREE.WebGLRenderTarget(1,1,{depthBuffer:false})}));
 const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const mat=(f,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false});
 const corte=mat('uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(mod(float(i),2.)*2.-1.,floor(float(i)/2.)*2.-1.)*px;vec3 s=texture2D(t,vUv+o).rgb;float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.6,1.02,l);}gl_FragColor=vec4(c*.25,1.);}',{t:{value:null},px:{value:new THREE.Vector2()}});
 const borra=mat('uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.23).rgb+texture2D(t,vUv-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new THREE.Vector2()}});
 // ambient occlusion pela profundidade, em meia resolução: escurece quinas, rodapés e o pé das coisas
 const oclusao=mat(`uniform sampler2D tProf;uniform mat4 proj,projInv;uniform vec2 px;uniform float dens;varying vec2 vUv;
 // a posição sai sempre do centro de um ponto da profundidade: amostrar na divisa entre dois pontos riscava o chão de listras
 vec3 pos(vec2 u){u=(floor(u/px)+.5)*px;float z=texture2D(tProf,u).x;vec4 p=projInv*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
 void main(){vec2 U=(floor(vUv/px+.25)+.5)*px;float z=texture2D(tProf,U).x;vec3 P=pos(U);float longe=-P.z;if(z>.99999||longe>34.){gl_FragColor=vec4(1.,1.,0.,1.);return;}
  vec3 r=pos(U+vec2(px.x,0.))-P,l=P-pos(U-vec2(px.x,0.)),c=pos(U+vec2(0.,px.y))-P,b=P-pos(U-vec2(0.,px.y));
  vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(c.z)<abs(b.z)?c:b));
  float R=.42+min(.5,longe*.025);vec2 raio=min(vec2(.12),R*.5*vec2(proj[0][0],proj[1][1])/longe);
  float giro=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,soma=0.;
  for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=giro+float(i)*2.39996;vec3 v=pos(U+vec2(cos(a),sin(a))*raio*(.12+.88*k))-P;float d=length(v)+1e-4;soma+=max(0.,dot(N,v)/d-.1)*(1.-smoothstep(R*.75,R*1.7,d));}
  float ao=clamp(1.-soma/14.*2.9,0.,1.);// o que a névoa já cobriu não pode ganhar sombra por cima
  ao=mix(ao,1.,max(smoothstep(17.,34.,longe),smoothstep(.04,.5,1.-exp(-dens*dens*longe*longe))));gl_FragColor=vec4(ao,longe/40.,0.,1.);}`,{tProf:{value:rt.depthTexture},proj:{value:new THREE.Matrix4()},projInv:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},dens:{value:0}});
 oclusao.extensions.derivatives=true;
 // alisa o granulado sem vazar de um objeto para o que está atrás
 const alisa=mat('uniform sampler2D t;uniform vec2 px;varying vec2 vUv;void main(){vec2 c=texture2D(t,vUv).rg;float s=0.,n=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=texture2D(t,vUv+vec2(float(i)+.5,float(j)+.5)*px).rg;float k=max(.001,1.-abs(q.g-c.g)*60.);s+=q.r*k;n+=k;}gl_FragColor=vec4(s/n,c.g,0.,1.);}',{t:{value:null},px:{value:new THREE.Vector2()}});
 const aoA=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false}),aoB=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
 // antialiasing: alisa o serrilhado das bordas antes do grão e dos filtros
 const liso=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});
 const fxaa=mat(`uniform sampler2D t;uniform vec2 px;varying vec2 vUv;
 void main(){vec3 L=vec3(.299,.587,.114),m=texture2D(t,vUv).rgb;
  float a=dot(texture2D(t,vUv+vec2(-px.x,-px.y)).rgb,L),b=dot(texture2D(t,vUv+vec2(px.x,-px.y)).rgb,L),c=dot(texture2D(t,vUv+vec2(-px.x,px.y)).rgb,L),d=dot(texture2D(t,vUv+vec2(px.x,px.y)).rgb,L),e=dot(m,L);
  float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.018,hi*.09)){gl_FragColor=vec4(m,1.);return;}
  vec2 v=vec2((c+d)-(a+b),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078);v=clamp(v/(min(abs(v.x),abs(v.y))+r),-8.,8.)*px;
  vec3 A=.5*(texture2D(t,vUv-v/6.).rgb+texture2D(t,vUv+v/6.).rgb),B=A*.5+.25*(texture2D(t,vUv-v*.5).rgb+texture2D(t,vUv+v*.5).rgb);
  float k=dot(B,L);gl_FragColor=vec4(k<lo||k>hi?A:B,1.);}`,{t:{value:rt.texture},px:{value:new THREE.Vector2()}});
 const ant=new THREE.Matrix4(),inv=new THREE.Matrix4(),vp=new THREE.Matrix4(),mi=new THREE.Matrix4();let cam0=null;
 const final=mat(`uniform sampler2D tCor,tProf,b0,b1,b2;uniform mat4 inv,ant;uniform sampler2D tAO;uniform float mov,tensao,dor,tempo,filme,dia,aoF,sangue;varying vec2 vUv;
 void main(){vec2 u=.5+(vUv-.5)*(1.+filme*.085*(dot(vUv-.5,vUv-.5)-.34));float z=texture2D(tProf,vUv).x;vec4 w=inv*vec4(vUv*2.-1.,z*2.-1.,1.);w/=w.w;vec4 p=ant*w;vec2 v=(vUv-(p.xy/p.w*.5+.5))*mov;float L=length(v);if(L>.04)v*=.04/L;
  vec2 dc=vUv-.5;float r2=dot(dc,dc);vec2 ab=dc*(.002+tensao*.012+dor*.02)*r2*4.;vec3 c=vec3(0.);
  if(mov>0.){for(int i=0;i<6;i++){vec2 q=u+v*(float(i)/5.-.5);c+=texture2D(tCor,q).rgb;}c/=6.;c.r=mix(c.r,texture2D(tCor,u+ab).r,.4);c.b=mix(c.b,texture2D(tCor,u-ab).b,.4);}else{c=texture2D(tCor,u).rgb;c.r=texture2D(tCor,u+ab).r;c.b=texture2D(tCor,u-ab).b;}
  if(aoF>0.){float ao=texture2D(tAO,u).r,cl=dot(c,vec3(.299,.587,.114));c*=mix(1.,mix(ao,1.,smoothstep(.5,.92,cl)),aoF);}
  c+=(texture2D(b0,u).rgb*.34+texture2D(b1,u).rgb*.3+texture2D(b2,u).rgb*.26)*(1.-dia*.72);
  c*=mix(vec3(.95,.94,1.1),vec3(1.05,1.01,.93),dia);c=mix(c,c*vec3(1.4,.56,.55)+vec3(.032,0.,.004),sangue);c=c/(1.+max(vec3(0.),c-.8)*.6);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.3);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.1-tensao*.3+dia*.08);c=(c-.5)*(1.06+tensao*.08)+.5;
  float vi=smoothstep(.07,.6,r2*(1.+tensao*.75));c*=1.-vi*(.78-dia*.36+tensao*.2);
  c=mix(c,vec3(.34,.01,.02),clamp(smoothstep(.05,.5,r2)*(dor*.95+tensao*tensao*.2),0.,1.));
  float g=fract(sin(dot(vUv*vec2(1234.5,987.6)+tempo,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*(.025+tensao*.05);
  if(filme>0.){vec2 px=vec2(.0011,.0016);vec3 macio=(texture2D(tCor,u+px).rgb+texture2D(tCor,u-px).rgb+texture2D(tCor,u+vec2(px.x,-px.y)).rgb+texture2D(tCor,u-vec2(px.x,-px.y)).rgb)*.25;c+=(macio-texture2D(tCor,u).rgb)*.35;
   float y=dot(c,vec3(.299,.587,.114));c=mix(vec3(y),c,mix(.78,1.12,dia));c*=mix(mix(vec3(.82,1.06,1.04),vec3(1.1,1.01,.86),smoothstep(.04,.55,y)),vec3(1.),dia*.85);c=mix(c,c*c*(3.-2.*c),.22);c=c*.965+vec3(.012,.019,.017);
   float gr=fract(sin(dot(floor(vUv*vec2(640.,360.))+fract(tempo*7.)*91.,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.062*(1.-y*.6)*(1.-dia*.5);
   // sem linhas de varredura: em tela com escala elas viravam faixas pretas largas
   c*=.978;c*=1.+sin(tempo*47.)*.008+sin(tempo*13.7)*.007;}
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,{tCor:{value:liso.texture},tProf:{value:rt.depthTexture},b0:{value:niveis[0].a.texture},b1:{value:niveis[1].a.texture},b2:{value:niveis[2].a.texture},inv:{value:inv},ant:{value:ant},mov:{value:.55},tensao:{value:0},dor:{value:0},tempo:{value:0},filme:{value:1},dia:{value:0},sangue:{value:0},tAO:{value:aoB.texture},aoF:{value:0}});
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),final);quad.frustumCulled=false;const cq=new THREE.Scene();cq.add(quad);const camQ=new THREE.Camera();
 const passa=(m,alvo)=>{quad.material=m;renderer.setRenderTarget(alvo);renderer.render(cq,camQ)};
 return{render(cena,cam,op={}){renderer.getDrawingBufferSize(tam);if(rt.width!==tam.x||rt.height!==tam.y){rt.setSize(tam.x,tam.y);liso.setSize(tam.x,tam.y);for(const n of niveis){const w=Math.max(2,tam.x/n.d|0),h=Math.max(2,tam.y/n.d|0);n.a.setSize(w,h);n.b.setSize(w,h)}aoA.setSize(Math.max(2,tam.x/2|0),Math.max(2,tam.y/2|0));aoB.setSize(aoA.width,aoA.height)}
  cam.updateMatrixWorld();mi.copy(cam.matrixWorld).invert();vp.multiplyMatrices(cam.projectionMatrix,mi);if(cam0!==cam){ant.copy(vp);cam0=cam}inv.copy(vp).invert();
  renderer.setRenderTarget(rt);renderer.render(cena,cam);
  if(op.ao){const o=oclusao.uniforms;o.proj.value.copy(cam.projectionMatrix);o.projInv.value.copy(cam.projectionMatrix).invert();o.px.value.set(1/tam.x,1/tam.y);o.dens.value=cena.fog&&cena.fog.density||0;passa(oclusao,aoA);alisa.uniforms.t.value=aoA.texture;alisa.uniforms.px.value.set(1/aoA.width,1/aoA.height);passa(alisa,aoB)}
  fxaa.uniforms.px.value.set(1/tam.x,1/tam.y);passa(fxaa,liso);
  let fonte=liso.texture,fw=tam.x,fh=tam.y;
  for(const n of niveis){if(n===niveis[0]){corte.uniforms.t.value=fonte;corte.uniforms.px.value.set(1/fw,1/fh);passa(corte,n.a)}else{borra.uniforms.t.value=fonte;borra.uniforms.d.value.set(1/fw,1/fh);passa(borra,n.a)}
   borra.uniforms.t.value=n.a.texture;borra.uniforms.d.value.set(1.2/n.a.width,0);passa(borra,n.b);borra.uniforms.t.value=n.b.texture;borra.uniforms.d.value.set(0,1.2/n.a.height);passa(borra,n.a);fonte=n.a.texture;fw=n.a.width;fh=n.a.height}
  const u=final.uniforms;u.mov.value=op.mov===false?0:.55;u.tensao.value=op.tensao||0;u.dor.value=op.dor||0;u.filme.value=op.filme?1:0;u.dia.value=op.dia||0;u.sangue.value=op.sangue||0;u.aoF.value=op.ao?.95:0;u.tempo.value=(performance.now()*.001)%10;passa(final,null);ant.copy(vp)}}}
