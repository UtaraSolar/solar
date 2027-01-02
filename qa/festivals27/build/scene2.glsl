// National Day: long ribbons of red, white and blue light rolling through a night sky.
const RIBBONS = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float x=q.x*S.x/S.y,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.8,y));c+=G*.20*exp(-pow((y-.02)*2.6,2.));
 for(int n=0;n<5;n++){float i=float(n);float r=.16+.17*i+.10*sin(x*1.25-T*(.13+.02*i)+i*1.7)+.045*sin(x*2.9-T*.21+i*2.3),w=.030+.030*(.5+.5*sin(x*.9-T*.09+i*2.));
  float k=(y-r)/w,fold=.35+.65*pow(.5+.5*cos(x*2.5-T*(.26+.03*i)+i*1.7),2.);vec3 tone=n==0||n==3?L:n==1||n==4?M:vec3(1.,.95,.92);
  c+=tone*(exp(-k*k)*.12+exp(-pow((k-1.)*3.4,2.))*.20)*fold*(.55+.45*y);}
 ` + TAIL;
// Mid-Autumn: moonlight behind slow bands of cloud, their edges lit.
const MOONMIST = HEAD + `void main(){vec2 q=gl_FragCoord.xy/S;float a=S.x/S.y,x=q.x*a,y=q.y;vec3 c=mix(B,A,smoothstep(0.,.95,y));
 float d=length((vec2(x,y)-vec2(a*.80,.90))*vec2(.85,1.));c+=L*(.20*exp(-d*2.3)+.13*exp(-d*6.));
 for(int n=0;n<4;n++){float i=float(n);float s=T*(.020+.007*i),r=.14+.21*i+.050*sin(x*1.7+s*3.+i*2.1)+.032*sin(x*3.9-s*4.+i)+.016*sin(x*8.3+s*5.+i*4.);
  float e=(y-r)/.115,body=smoothstep(1.,.0,abs(e))*(.5+.5*sin(x*1.1-s*6.+i*1.9)),rim=exp(-pow((e-.30)*5.,2.));
  float near=.30+.95*exp(-d*1.5);c+=mix(G,M,.5+.5*sin(i*2.))*max(body,0.)*.12;c+=mix(M,L,near*.8)*rim*(.5+.5*sin(x*1.1-s*6.+i*1.9))*.17*near;}
 ` + TAIL;
//--PARTICLES--
// The Jalur Gemilang in points of light, waving from the flagpole; lights in the towers and quiet fireworks behind them.
const FLAG = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 F=vec2(.7752,.131),D=vec2(.1733,.300);
 if(k<.5){float u=K.y,v=K.z,ph=u*7.2-T*2.5+v*.35;p=F+vec2(u*D.x*(1.-.03*sin(ph)),v*D.y+(sin(ph)*.034+.012*sin(ph*1.9+1.))*pow(u,.65)+u*.012);
  float lit=.74+.34*cos(ph+.6)*smoothstep(0.,.25,u);float row=floor(v*14.);c=mod(row,2.)<.5?vec3(1.,.13,.18):vec3(1.,.97,.93);b=mod(row,2.)<.5?1.5:1.25;
  if(u<.5&&row<8.){c=vec3(.12,.22,.95);b=1.35;vec2 q=vec2(u*2.,v)-vec2(.40,.2857);float moon=step(length(q),.221)*step(.190,length(q-vec2(.055,0.)));vec2 s=vec2(u*2.,v)-vec2(.62,.2857);float g=atan(s.x,s.y),ray=step(length(s),.128+.050*cos(g*14.));if(max(moon,ray)>.5){c=vec3(1.,.82,.10);b=1.9;}}
  b*=lit*(.90+.10*sin(T*3.+R.x*40.));z=4.3;}
 else if(k<1.5){float f=fract(T*(.10+.10*R.x)+R.y),v=R.z;float ph=7.2-T*2.5+v*.35;p=F+vec2(D.x*(1.+f*.42),v*D.y+(sin(ph)*.034)+.012+f*(R.w-.5)*.20+.015*sin(f*9.+R.x*20.));b=(1.-f)*(1.-f)*smoothstep(0.,.05,f);c=R.x<.4?vec3(1.,.30,.32):R.x<.7?vec3(1.,.96,.9):vec3(1.,.82,.3);z=2.+2.2*R.w;}
 else if(k<2.5){float tw=.5+.5*sin(T*(1.+2.*R.x)+R.y*40.);p=K.yz;b=(.25+.75*tw*tw);c=mix(vec3(1.,.86,.55),vec3(.80,.90,1.),R.w);z=2.+1.6*R.z;if(K.w>.5){z=15.;b=.45+.45*sin(T*2.+K.y*30.);c=vec3(.86,.93,1.);}}
 else if(k<3.5){float P=6.3,off=K.y*P/3.,n=floor((T+off)/P),t=mod(T+off,P),s=K.y*13.+n*7.;vec2 o=vec2(.525+.14*fract(h(s)+K.y*.381966),.10+.16*h(s+1.));float d=max(t-R.x*.12,0.),e=1.-exp(-d*2.5);vec2 dir=normalize(vec3(K.zw,(R.w-.5)*2.)).xy;p=o+vec2(dir.x*I.w,dir.y)*(.12+.07*h(s+2.))*e+vec2(0.,.045*d*d);
  float q=h(s+3.);c=mix(vec3(1.),q<.34?vec3(1.,.28,.32):q<.67?vec3(.55,.68,1.):vec3(1.,.82,.36),smoothstep(0.,.3,d));b=(1.-smoothstep(.9+R.z*.5,2.4+R.z,d))*(1.-.5*R.x)*.85;z=3.4-1.4*R.x+2.*exp(-d*6.);}
 else{float v=(floor(R.x*3.)+.5)/3.,u=fract(R.y+T*.10);p=vec2(mix(.843,.931,u)-.0142*v,mix(.667,.757,v));float q=.5+.5*sin(u*16.-T*2.4+v*8.);b=(.2+.7*q*q)*smoothstep(0.,.08,u)*smoothstep(1.,.92,u);c=mix(vec3(.45,.86,1.),vec3(1.,.88,.5),R.z);z=2.+1.4*R.w;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
// A rabbit of light hops along the lake and leaps into the moon; osmanthus falls, sky lanterns climb, moonlight reaches the roof.
const JADE = COMMON + `uniform vec4 I;
void main(){E=0.;float k=K.x;vec2 p;vec3 c;float b=0.,z=2.4;vec2 moon=vec2(.6933,.323),rim=vec2(.06,.2077);float run=mod(T,15.);
 float hop=clamp(run/4.4,0.,1.)*4.,fly=clamp((run-4.4)/1.9,0.,1.),land=run-6.3;vec2 at=vec2(mix(.470,.590,hop/4.),.795-.085*abs(sin(hop*3.1416)));float tilt=.40*cos(fract(hop)*3.1416)*step(hop,3.999),size=1.;
 if(fly>0.){vec2 a=vec2(.590,.795),m=vec2(.600,.20);at=mix(mix(a,m,fly),mix(m,moon,fly),fly);tilt=mix(1.0,-.2,fly);size=mix(1.,.42,fly*fly);}
 if(k<.5){vec2 v=K.yz*size*.0044;float s=sin(tilt),o=cos(tilt);v=vec2(v.x*o+v.y*s,-v.x*s+v.y*o);p=at+vec2(v.x*I.w,v.y);b=(.70+.30*sin(T*3.+R.x*30.))*smoothstep(0.,.5,run)*(1.-smoothstep(.86,1.,fly));c=mix(vec3(1.,.90,.62),vec3(1.),R.y*.7);z=2.6+1.1*R.z;if(K.w>.5){b*=.34;z=3.2;}}
 else if(k<1.5){float life=fract(T*.55+R.x),back=run-life*1.4*R.w;float hp=clamp(back/4.4,0.,1.)*4.,f=clamp((back-4.4)/1.9,0.,1.);vec2 q=vec2(mix(.470,.590,hp/4.),.795-.085*abs(sin(hp*3.1416)));if(f>0.){vec2 a=vec2(.590,.795),m=vec2(.600,.20);q=mix(mix(a,m,f),mix(m,moon,f),f);}
  p=q+vec2((R.y-.5)*.020,(R.z-.5)*.05+life*.06);b=(1.-life)*.7*step(0.,back)*step(run,6.6);c=mix(vec3(1.,.92,.6),vec3(1.,.70,.35),life);z=1.8+1.8*R.z;}
 else if(k<2.5){float g=R.x*6.2832+T*(.04+.05*R.y),wave=step(0.,land)*exp(-max(land,0.)*.9),d=1.03+.60*R.z*R.z+wave*(.25+1.1*R.w)*min(max(land,0.)*1.6,1.);p=moon+vec2(cos(g)*rim.x,sin(g)*rim.y)*d;b=(.50-.32*R.z)*(.55+.45*sin(T*1.4+R.w*50.))+wave*.9*R.w;c=vec3(1.,.90,.62);z=2.+2.2*R.w+wave*2.;}
 else if(k<3.5){float f=fract(T*(.035+.03*R.x)+R.y);p=vec2(.955+.05*R.z-f*(.10+.22*R.w)+.016*sin(f*19.+R.x*20.),.20+.22*R.z+f*.85);b=.95*smoothstep(0.,.06,f)*(1.-smoothstep(.82,1.,f));c=mix(vec3(1.,.74,.24),vec3(1.,.90,.55),R.w);z=3.+2.2*abs(sin(T*1.7+R.x*30.));}
 else if(k<4.5){float f=fract(T*.018*(1.+.5*R.x)+K.y);p=vec2(K.z+.020*sin(T*.22+K.y*30.)+f*.03,.80-f*.86);float s=mix(1.,.45,f);float in1=smoothstep(0.,.10,f)*(1.-smoothstep(.85,1.,f));if(K.w<.5){z=24.*s;b=.42*in1;c=vec3(1.,.56,.20);}else{p+=vec2((R.z-.5)*.010,(R.w-.5)*.052)*s;b=.62*in1;c=mix(vec3(1.,.50,.18),vec3(1.,.90,.55),R.w);z=3.;}}
 else if(k<5.5){float L=6.+R.x*3.,t=fract(T/L+R.y),g=R.z*6.2832,q=h(R.w*91.+floor(T/L+R.y));vec2 s=moon+vec2(cos(g)*rim.x,sin(g)*rim.y),e=vec2(mix(.846,.930,q)-.010*R.x,mix(.628,.700,R.x));float f=clamp(t/.88,0.,1.);p=mix(s,e,f*f*(1.5-.5*f));p.x+=sin(f*6.+R.z*9.)*.014*(1.-f);p.y-=sin(f*3.1416)*.05*R.x;float hit=smoothstep(.86,.89,t)*(1.-smoothstep(.89,1.,t));if(t>.88)p=e;c=mix(vec3(1.,.92,.68),vec3(.78,.88,1.),R.w*.6);b=smoothstep(0.,.1,t)*(1.-smoothstep(.95,1.,t))*(.78-.55*step(.88,t))+hit*.65;z=mix(2.,3.2,R.w)+hit*10.;}
 else if(k<6.5){float g=fract(T*(.10+.10*R.x)+R.y);p=vec2(.6933+(R.z-.5)*(.05+.13*R.w)+.004*sin(T*1.4+R.x*30.),.875+.115*R.w);b=.75*sin(g*3.1416)*(1.-.7*abs(R.z-.5)*2.);c=vec3(1.,.90,.62);z=2.+2.4*R.x;}
 else{p=K.yz;b=.13+.07*sin(T*1.5+K.w*2.1);c=vec3(1.,.66,.30);z=64.;}
 p.x=I.x+p.x*I.y;p.y*=I.z;put(p,z*mix(.7,1.,I.z),c,b);}`;
