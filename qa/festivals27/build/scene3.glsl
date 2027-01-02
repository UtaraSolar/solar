// Hari Raya Haji: dunes under a clear night, their crests catching the first light.
const DUNES = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y,x=q.x*a,y=q.y;vec3 c=mix(B,A,smoothstep(.10,.95,y));c+=G*.26*exp(-pow((y-.16)*3.4,2.))*(.6+.4*sin(x*.6+T*.03));
 for(int n=0;n<5;n++){float i=float(n);float s=T*(.012+.006*i),r=.56-.125*i+.060*sin(x*(1.1+.25*i)+s+i*2.3)+.022*sin(x*(3.1+.5*i)-s*1.6+i*4.1);
  float d=r-y,body=smoothstep(0.,.012,d),shade=exp(-max(d,0.)*(9.+2.*i));c=mix(c,mix(A,B,.35+.10*i)*(.85+.10*i),body*.62);
  c+=mix(L,G,.25*i)*shade*body*.20*(.35+.65*pow(.5+.5*sin(x*1.7-s*4.+i*1.9),2.));}
 ` + TAIL;
// Wesak: rings spreading over still water, with moonlight and a breath of lotus pink.
const RIPPLES = HEAD + `float ring(vec2 p,vec2 o,float t){float d=length((p-o)*vec2(1.,1.9)),r=t*.62;return exp(-pow((d-r)*26.,2.))*(1.-t)*smoothstep(0.,.10,t)+.5*exp(-pow((d-r*.72)*30.,2.))*(1.-t)*smoothstep(0.,.2,t);}
void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y;vec2 p=vec2(q.x*a,q.y);float y=q.y;vec3 c=mix(B,A,smoothstep(0.,.95,y));
 float m=length((p-vec2(a*.70,.92))*vec2(.8,1.));c+=L*(.15*exp(-m*2.4)+.10*exp(-m*6.5));c+=G*.16*exp(-pow((y-.30)*2.3,2.))*(.6+.4*sin(p.x*.9-T*.05));
 for(int n=0;n<6;n++){float i=float(n),t=fract(T*.050+i*.1667),k=floor(T*.050+i*.1667);vec2 o=vec2(a*fract(sin((k+i*7.3)*91.7)*437.5),.08+.42*fract(sin((k+i*3.1)*47.3)*913.1));c+=mix(M,L,fract(i*.37))*ring(p,o,t)*.30;}
 float w=sin(p.x*7.+sin(y*24.-T*.35)*1.2+T*.18)*sin(y*38.-T*.55+p.x*1.7);c+=M*smoothstep(.72,1.,w)*.075*(1.-smoothstep(.10,.62,y));
 ` + TAIL;
//--PARTICLES--
// Stars wheel slowly round the sky while a river of lanterns winds over the dunes to the lit gate.
const PILGRIMS = COMMON + `uniform vec4 I;
vec2 road(float s){float k=pow(s,.62);return vec2(mix(.500,.7067,s)+.040*sin(s*6.)*(1.-s),mix(1.02,.757,k));}
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;
 if(k<.5){float r=.10+1.05*pow(R.x,.7),g=R.y*6.2832+T*(.022+.010*(1.-R.x))-K.y*(.030+.05/(r+.25));p=vec2(.7067,.30)+vec2(cos(g)*r*I.w,sin(g)*r);b=(1.-K.y*.92)*(.42+.58*R.z)*(.75+.25*sin(T*1.6+R.w*50.))*smoothstep(.66,.44,p.y);c=mix(vec3(1.,.90,.68),vec3(.70,.90,1.),step(.6,R.w));z=mix(1.5,3.1,R.z)*(1.-K.y*.45);}
 else if(k<1.5){float s=fract(T*(.026+.010*R.x)+R.y);vec2 q=road(s);float near=1.-s;p=q+vec2((R.z-.5)*(.052*near+.006),(R.w-.5)*.030*near-.012*near);b=smoothstep(0.,.06,s)*(1.-smoothstep(.94,1.,s))*(.62+.38*sin(T*2.4+R.x*60.));c=mix(vec3(1.,.72,.32),vec3(1.,.95,.76),R.w);z=1.6+3.4*near;}
 else if(k<2.5){p=K.yz;b=K.w*(.84+.16*sin(T*1.5+K.y*70.));c=vec3(1.,.68,.32);z=K.w>.2?26.:60.;}
 else if(k<3.5){float f=fract(T*(.05+.04*R.x)+R.y);p=vec2(.44+f*.60,.80+.17*R.z-.035*sin(f*6.+R.w*9.));b=.55*sin(f*3.1416)*(.5+.5*sin(T*3.+R.x*40.));c=mix(vec3(1.,.74,.42),vec3(1.,.92,.70),R.w);z=1.6+1.4*R.z;}
 else if(k<4.5){float v=(floor(R.x*3.)+.5)/3.,u=fract(R.y+T*.10);p=vec2(mix(.843,.931,u)-.0142*v,mix(.667,.757,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.45,.90,1.),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 else{float f=fract(T*(.09+.07*R.x)+R.y);p=vec2(.7067+(R.z-.5)*(.030+.13*f),.40-f*(.20+.16*R.w));b=(1.-f)*(1.-f)*smoothstep(0.,.10,f)*.85;c=mix(vec3(1.,.93,.70),vec3(1.,.72,.36),f);z=1.8+2.*R.w;}
 if(k<3.5||k>4.5)b*=smoothstep(.43,.54,p.x);p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// A lotus of light opens and closes on the water; petals drift, lamps float past the moon's reflection.
const LOTUS = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 moon=vec2(.6978,.354),rim=vec2(.0511,.1769),seat=vec2(.6444,.952);
 if(k<.5){float open=.34+.66*smoothstep(-.75,.75,sin(T*.30-1.2)),v=R.x,row=K.z,L=mix(.300,.190,row),g=K.y*open*(1.05-.10*row);float w=(R.y-.5)*2.*.052*sin(3.1416*pow(v,.80))*mix(1.,.85,row);
  float s=sin(g),o=cos(g);vec2 q=vec2(w*o+v*L*s,w*s-v*L*o);p=seat+vec2(q.x*I.w,q.y);float edge=pow(abs(R.y-.5)*2.,3.);b=(.40+.60*edge+.35*smoothstep(.75,1.,v))*(.82+.18*sin(T*2.2+R.z*40.));c=mix(vec3(1.,.42,.68),vec3(1.,.93,.95),clamp(v*.55+edge*.45,0.,1.));z=2.+1.5*R.w;}
 else if(k<1.5){float f=fract(T*(.10+.10*R.x)+R.y);p=seat+vec2((R.z-.5)*(.02+.10*f),-.05-f*(.30+.30*R.w));p.x+=sin(f*7.+R.x*20.)*.010;b=(1.-f)*(1.-f)*smoothstep(0.,.08,f)*.95;c=mix(vec3(1.,.86,.42),vec3(1.,.70,.80),f);z=1.8+2.2*R.w;}
 else if(k<2.5){float g=R.x*6.2832+T*(.04+.05*R.y),d=1.03+.62*R.z*R.z;p=moon+vec2(cos(g)*rim.x,sin(g)*rim.y)*d;b=(.52-.34*R.z)*(.55+.45*sin(T*1.4+R.w*50.));c=vec3(1.,.90,.66);z=2.+2.2*R.w;}
 else if(k<3.5){float f=fract(T*(.030+.026*R.x)+R.y);p=vec2(.99-.50*f*(.5+R.z)+.018*sin(f*17.+R.x*20.),.06+.10*R.w+f*.78);b=.9*smoothstep(0.,.06,f)*(1.-smoothstep(.84,1.,f));c=mix(vec3(1.,.52,.72),vec3(1.,.86,.92),R.w);z=3.+2.6*abs(sin(T*1.5+R.x*30.));}
 else if(k<4.5){float f=fract(T*.012*(1.+.4*R.x*0.)+K.y);vec2 q=vec2(.46+f*.36,K.z+.006*sin(T*.9+K.y*30.));float in1=smoothstep(0.,.10,f)*(1.-smoothstep(.88,1.,f));if(K.w<.5){p=q;z=30.;b=.42*in1;c=vec3(1.,.62,.34);}else{p=q+vec2((R.z-.5)*.012,K.w<1.5?-R.w*.045:.02+R.w*.075);b=in1*(K.w<1.5?.85:.34*(1.-R.w));c=mix(vec3(1.,.62,.40),vec3(1.,.93,.70),R.w);z=K.w<1.5?2.8:2.2;}}
 else if(k<5.5){float v=(floor(R.x*3.)+.5)/3.,u=fract(R.y+T*.10);p=vec2(mix(.843,.931,u)-.0142*v,mix(.667,.757,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.60,.86,1.),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 else if(k<6.5){float g=fract(T*(.10+.10*R.x)+R.y);p=vec2(.6978+(R.z-.5)*(.04+.12*R.w)+.004*sin(T*1.4+R.x*30.),.775+.200*R.w);b=.8*sin(g*3.1416)*(1.-1.4*abs(R.z-.5));c=vec3(1.,.90,.68);z=2.+2.2*R.x;}
 else{float t=fract(T*.13+K.y),g=R.x*6.2832,r=.015+.150*t;p=seat+vec2(cos(g)*r,-.020+sin(g)*r*.62);b=(1.-t)*(1.-t)*.55*smoothstep(0.,.1,t)*step(.72,p.y);c=vec3(1.,.78,.88);z=1.8;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
