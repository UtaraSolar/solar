/* SPOWER Mochi reunion: prepared release. No business/data handlers changed.
   Campaign: 26–27 Oct 2026 Malaysia. ?teamPreview=1 is cosmetic replay only.
   Mochi identity follows original reference.png + character.js: grey tabby,
   white muzzle, amber eyes, white Spower hoodie and black/gold bag. */
(()=>{'use strict';
const START=Date.parse('2026-10-26T00:00:00+08:00');
const END=Date.parse('2026-10-28T00:00:00+08:00');
const KEY='spower:team-return:20261026';
const preview=new URLSearchParams(location.search).get('teamPreview')==='1';
if(window.__spowerTeamReturn)return;
window.__spowerTeamReturn=true;
const eligible=()=>{if(preview)return true;try{return Date.now()>=START&&Date.now()<END&&!localStorage.getItem(KEY);}catch{return false;}};
if(!eligible())return;
const CSS="\n    #mochi-team-reunion{--s-ink:light-dark(#17334a,#e4f4fc);--s-soft:light-dark(#607786,#a2bfcc);--s-paper:light-dark(#fcfcf8,#152b3a);--s-line:light-dark(#dae8ed,#345568);--s-blue:light-dark(#04aacf,#54d9f0);--s-gold:light-dark(#946720,#ffd17a);--s-stage:light-dark(#f1f5f7,#0d202c);font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--s-ink);padding:18px 0;box-sizing:border-box;color-scheme:light dark;container:spower-story/inline-size}\n    #mochi-team-reunion *{box-sizing:border-box}#mochi-team-reunion button,#mochi-team-reunion input{font:inherit}#mochi-team-reunion .s-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 16px 14px}#mochi-team-reunion .s-brand{font-weight:700;letter-spacing:2px}#mochi-team-reunion .s-edition{font-size:11px;letter-spacing:1.3px;color:var(--s-soft)}\n    #mochi-team-reunion .s-stage{position:relative;min-height:300px;overflow:hidden;background:var(--s-stage);border:1px solid var(--s-line);border-radius:22px;padding:28px 18px;isolation:isolate}#mochi-team-reunion .s-orbit{position:absolute;right:-100px;top:-150px;width:400px;height:400px;border:1px solid var(--s-line);border-radius:50%;z-index:-1}#mochi-team-reunion .s-orbit:after{content:'';position:absolute;inset:48px;border:1px solid var(--s-line);border-radius:50%}#mochi-team-reunion .s-context{color:var(--s-soft);font-size:12px;letter-spacing:1px;margin:0 0 26px 6px}\n    #mochi-team-reunion .s-banner{position:relative;display:flex;align-items:center;gap:14px;min-height:136px;max-width:570px;margin:0 auto;padding:16px 48px 16px 12px;border-radius:22px;border:1px solid color-mix(in srgb,var(--s-blue) 36%,var(--s-line));background:linear-gradient(115deg,var(--s-paper) 35%,color-mix(in srgb,var(--s-paper) 87%,var(--s-blue)));box-shadow:0 14px 35px color-mix(in srgb,var(--s-blue) 12%,transparent);will-change:transform;overflow:hidden}\n    #mochi-team-reunion .s-banner:before{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,color-mix(in srgb,var(--s-blue) 10%,transparent) 49%,color-mix(in srgb,var(--s-gold) 18%,transparent) 51%,transparent 70%);transform:translateX(var(--s-sweep,-120%));pointer-events:none}#mochi-team-reunion .s-rail{position:absolute;left:0;bottom:0;width:100%;height:3px;background:linear-gradient(90deg,var(--s-blue),var(--s-gold));transform-origin:left}\n    #mochi-team-reunion .s-cat{width:116px;height:104px;flex:0 0 116px;overflow:visible;position:relative;filter:drop-shadow(0 5px 5px #1b516218)}#mochi-team-reunion .s-message{min-width:0;position:relative}#mochi-team-reunion .s-kicker{font-size:10px;letter-spacing:1.9px;font-weight:700;color:var(--s-blue);display:block;margin-bottom:7px}#mochi-team-reunion .s-title{font-size:clamp(16px,3vw,22px);font-weight:700;letter-spacing:.3px;line-height:1.45;margin:0 0 6px}#mochi-team-reunion .s-caption{font-size:13px;color:var(--s-soft);margin:0;line-height:1.6}#mochi-team-reunion .s-close{position:absolute;right:7px;top:7px;border:0;background:transparent;color:var(--s-soft);width:36px;height:36px;border-radius:10px;font-size:23px}\n    #mochi-team-reunion .s-under{display:flex;justify-content:center;gap:8px;align-items:center;color:var(--s-soft);font-size:11px;margin-top:23px;letter-spacing:1px}#mochi-team-reunion .s-dot{width:5px;height:5px;background:var(--s-blue);border-radius:50%}#mochi-team-reunion .s-end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:var(--s-stage);color:var(--s-soft)}#mochi-team-reunion [hidden]{display:none!important}\n    #mochi-team-reunion .s-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:16px 4px 6px}#mochi-team-reunion .s-action{border:1px solid var(--s-line);border-radius:12px;color:var(--s-ink);background:var(--s-paper);padding:9px 15px;min-height:42px;touch-action:manipulation}#mochi-team-reunion .s-primary{background:var(--s-ink);color:var(--s-paper);border-color:transparent}#mochi-team-reunion .s-phase{color:var(--s-soft);margin-left:auto;font-size:12px}#mochi-team-reunion .s-scrub{display:flex;align-items:center;gap:12px;padding:4px}#mochi-team-reunion .s-scrub input{width:100%;min-width:0;accent-color:var(--s-blue);height:32px;touch-action:pan-y}#mochi-team-reunion .s-time{font-size:12px;color:var(--s-soft);white-space:nowrap;font-variant-numeric:tabular-nums}#mochi-team-reunion .s-key{position:absolute;pointer-events:none;color:var(--s-gold);font-size:20px;right:46px;top:13px}#mochi-team-reunion .s-note{padding:0 4px;color:var(--s-soft);font-size:11px}\n    @container spower-story (max-width:430px){#mochi-team-reunion .s-stage{padding:22px 10px;min-height:300px}#mochi-team-reunion .s-banner{gap:5px;min-height:150px;padding:12px 33px 12px 4px;border-radius:18px}#mochi-team-reunion .s-cat{width:88px;height:100px;flex-basis:88px}#mochi-team-reunion .s-title{font-size:16px}#mochi-team-reunion .s-caption{font-size:12px}#mochi-team-reunion .s-kicker{font-size:8px;letter-spacing:1px}#mochi-team-reunion .s-phase{flex-basis:100%;margin-left:4px}#mochi-team-reunion .s-edition{font-size:10px}#mochi-team-reunion .s-close{right:0;top:0;width:36px;height:36px}}\n    @media(pointer:coarse){#mochi-team-reunion .s-action,#mochi-team-reunion .s-close{min-height:44px;min-width:44px}}\n    #mochi-team-reunion .s-letter{display:inline-block;white-space:pre;will-change:transform,opacity}\n    #mochi-team-reunion .s-banner{box-shadow:0 14px 35px color-mix(in srgb,var(--s-blue) 12%,transparent),0 0 25px color-mix(in srgb,var(--s-gold) var(--s-toast-glow,0%),transparent)}\n    #mochi-team-reunion .s-toast-stamp{position:absolute;bottom:12px;right:18px;font-size:9px;letter-spacing:1.5px;color:var(--s-gold);border-bottom:1px solid currentColor;padding:0 0 2px;opacity:0;transform:rotate(-4deg);pointer-events:none}\n    #mochi-team-reunion .s-end-tag{font-size:11px;letter-spacing:2px;color:var(--s-gold)}\n    #mochi-team-reunion .s-title{white-space:normal;overflow-wrap:normal}#mochi-team-reunion .s-message{flex:1}\n  \n#mochi-team-reunion{padding:0;width:100%}#mochi-team-reunion .s-banner{width:100%;min-height:164px;max-width:none;height:164px;margin:0}#mochi-team-reunion .s-cat{flex-shrink:0}#mochi-team-reunion .s-close{pointer-events:auto}@media print{:host{display:none!important}}";
const MARKUP="<div id=\"mochi-team-reunion\"><div class=\"s-banner\" data-banner>\n      <svg class=\"s-cat\" viewBox=\"0 0 132 122\" role=\"img\" aria-label=\"Mochi：灰白虎斑、金瞳、白色 SPOWER 卫衣、黑金挎包；挥爪、推墨镜、开工后与朋友碰杯\">\n        <defs><linearGradient id=\"s-fur\" x1=\"0\" y1=\"0\" x2=\"0.8\" y2=\"1\"><stop stop-color=\"#a39fa2\"/><stop offset=\"1\" stop-color=\"#d2ced0\"/></linearGradient><linearGradient id=\"s-laptop\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#2c6881\"/><stop offset=\"1\" stop-color=\"#173b55\"/></linearGradient><clipPath id=\"s-lens\"><path d=\"M27 39H52L50 52Q34 59 29 48Z M63 39H88L85 49Q80 59 66 52Z\"/></clipPath></defs>\n        <ellipse cx=\"65\" cy=\"112\" rx=\"45\" ry=\"6\" fill=\"#298da0\" opacity=\".13\"/>\n        <g data-tail><path d=\"M87 96Q119 100 114 77Q112 69 108 74\" fill=\"none\" stroke=\"#a39fa2\" stroke-width=\"10\" stroke-linecap=\"round\"/><path d=\"M97 96L98 88M107 93L104 86M114 85L106 82M113 76L106 77\" stroke=\"#555158\" stroke-width=\"4\" stroke-linecap=\"round\"/></g>\n        <g data-cat-body>\n          <path d=\"M37 82Q36 67 58 67Q82 67 86 85L88 107H33Z\" fill=\"#fffaf3\" stroke=\"#d8d3cd\" stroke-width=\"1\"/>\n          <path d=\"M34 102H87V111H63L60 108L56 111H34Z\" fill=\"#29272b\"/>\n          <path d=\"M45 90H70V101H45Z\" fill=\"#eee7dc\" stroke=\"#e4ddd4\" stroke-width=\".7\"/>\n          <g data-head>\n            <path d=\"M26 39L22 9L46 23M68 22L92 9L89 40\" fill=\"url(#s-fur)\" stroke=\"#706b72\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/>\n            <path d=\"M28 28L27 17L38 26M76 26L86 17L85 30\" fill=\"#e8b1b8\"/>\n            <ellipse cx=\"58\" cy=\"46\" rx=\"37\" ry=\"30\" fill=\"url(#s-fur)\"/>\n            <path d=\"M46 20L50 31M58 17L58 30M70 20L66 31M36 24L42 32M80 24L74 32\" stroke=\"#555158\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n            <path d=\"M23 53Q37 45 58 55Q78 45 93 53Q89 75 58 76Q27 75 23 53Z\" fill=\"#fffaf3\"/>\n            <path d=\"M24 40L33 44M22 47L31 50M24 54L32 55M92 40L83 44M94 47L85 50M92 54L84 55\" stroke=\"#555158\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>\n            <g data-eyes><ellipse cx=\"43\" cy=\"45\" rx=\"8\" ry=\"9\" fill=\"#b98129\" stroke=\"#60513b\" stroke-width=\"1\"/><ellipse cx=\"73\" cy=\"45\" rx=\"8\" ry=\"9\" fill=\"#b98129\" stroke=\"#60513b\" stroke-width=\"1\"/><ellipse cx=\"44\" cy=\"46\" rx=\"5.8\" ry=\"7\" fill=\"#111114\"/><ellipse cx=\"72\" cy=\"46\" rx=\"5.8\" ry=\"7\" fill=\"#111114\"/><circle cx=\"41\" cy=\"42\" r=\"2.2\" fill=\"#fffdf5\"/><circle cx=\"69\" cy=\"42\" r=\"2.2\" fill=\"#fffdf5\"/><circle cx=\"47\" cy=\"49\" r=\".9\" fill=\"#fff7df\"/><circle cx=\"75\" cy=\"49\" r=\".9\" fill=\"#fff7df\"/></g>\n            <ellipse cx=\"32\" cy=\"58\" rx=\"5\" ry=\"2.3\" fill=\"#e8b1b8\" opacity=\".45\"/><ellipse cx=\"84\" cy=\"58\" rx=\"5\" ry=\"2.3\" fill=\"#e8b1b8\" opacity=\".45\"/>\n            <path d=\"M54 56Q58 52 63 56L58 60Z\" fill=\"#df9b96\"/><path d=\"M58 60Q51 67 46 62M58 60Q65 67 70 62\" fill=\"none\" stroke=\"#8f7370\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>\n            <path d=\"M23 57L13 54M23 62L12 63M93 57L103 54M93 62L104 63\" stroke=\"#b9b0ad\" stroke-width=\"1.2\" stroke-linecap=\"round\"/>\n            <g data-glasses><path d=\"M27 39H52L50 52Q34 59 29 48Z M63 39H88L85 49Q80 59 66 52Z\" fill=\"#16374c\" stroke=\"#16374c\" stroke-width=\"2.5\"/><path d=\"M52 42Q58 38 63 42M22 39L28 40M88 40L94 38\" stroke=\"#16374c\" stroke-width=\"3\" fill=\"none\"/><g clip-path=\"url(#s-lens)\" stroke=\"#71e2e7\" stroke-width=\"3\" opacity=\".8\"><path d=\"M33 39L44 51M70 39L81 51\"/></g><path data-glint d=\"M46 34L48 40L54 42L48 44L46 50L44 44L38 42L44 40Z\" fill=\"#fff\"/></g>\n          </g>\n          <path d=\"M37 75Q45 83 58 81Q73 83 80 75L75 83Q58 88 41 83Z\" fill=\"#eee8df\" stroke=\"#ddd6cd\" stroke-width=\".8\"/>\n          <path d=\"M49 80L48 91M66 80L67 91\" stroke=\"#efbd42\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>\n          <text x=\"58\" y=\"92\" text-anchor=\"middle\" fill=\"#e43126\" font-family=\"Arial,sans-serif\" font-style=\"italic\" font-size=\"6.4\" font-weight=\"700\">Spower</text>\n          <path d=\"M39 75L79 105\" stroke=\"#29272b\" stroke-width=\"4\"/>\n          <rect x=\"74\" y=\"91\" width=\"21\" height=\"18\" rx=\"4\" fill=\"#29272b\" stroke=\"#4b464b\" stroke-width=\".8\"/>\n          <path d=\"M76 95H92\" stroke=\"#efbd42\" stroke-width=\"1\"/><path d=\"M84 96L80 101H84L82 106L90 100H86L88 96Z\" fill=\"#efbd42\"/>\n          <path d=\"M38 105L38 112M83 106L83 113\" stroke=\"#efbd42\" stroke-width=\"2\"/>\n          <g data-left-arm><path d=\"M39 80Q23 88 29 100\" fill=\"none\" stroke=\"#fffaf3\" stroke-width=\"13\" stroke-linecap=\"round\"/><ellipse cx=\"29\" cy=\"100\" rx=\"8\" ry=\"6\" fill=\"#a39fa2\"/><ellipse cx=\"29\" cy=\"102\" rx=\"7\" ry=\"4\" fill=\"#fffaf3\"/></g>\n          <g data-right-arm><path d=\"M80 80Q94 75 99 57\" fill=\"none\" stroke=\"#fffaf3\" stroke-width=\"13\" stroke-linecap=\"round\"/><path d=\"M95 66L102 64\" stroke=\"#29272b\" stroke-width=\"5\"/><ellipse cx=\"100\" cy=\"54\" rx=\"10\" ry=\"13\" fill=\"#a39fa2\" stroke=\"#777178\"/><path d=\"M92 58Q99 53 108 58Q107 68 100 67Q93 67 92 58Z\" fill=\"#fffaf3\"/><ellipse cx=\"100\" cy=\"57\" rx=\"4\" ry=\"5\" fill=\"#e8b1b8\"/><circle cx=\"96\" cy=\"48\" r=\"1.6\" fill=\"#e8b1b8\"/><circle cx=\"102\" cy=\"47\" r=\"1.6\" fill=\"#e8b1b8\"/></g>\n        </g>\n        <g data-laptop>\n          <path d=\"M27 108H96L108 114H18Z\" fill=\"#539bb0\"/><path d=\"M48 110H75\" stroke=\"#b1e2e8\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n          <g data-lid><path d=\"M26 82Q25 79 29 79H93Q97 79 96 83L91 108H32Z\" fill=\"url(#s-laptop)\" stroke=\"#6bb7c8\" stroke-width=\"1.3\"/><path d=\"M55 89L64 94L55 99M71 89L63 94L71 99\" fill=\"none\" stroke=\"#83e9e8\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g>\n          <g data-typing fill=\"#fffaf3\"><ellipse cx=\"37\" cy=\"106\" rx=\"8\" ry=\"4\"/><ellipse cx=\"87\" cy=\"106\" rx=\"8\" ry=\"4\"/></g>\n        </g>\n        <g data-sparks fill=\"#dfb24d\"><path d=\"M110 22L112 27L117 29L112 31L110 36L108 31L103 29L108 27Z\"/><path d=\"M15 75L16 78L19 79L16 80L15 83L14 80L11 79L14 78Z\"/></g>\n        <g data-cheers opacity=\"0\">\n          <g data-guest-left>\n            <path d=\"M-9 105Q6 99 26 86\" stroke=\"#edc087\" stroke-width=\"11\" fill=\"none\" stroke-linecap=\"round\"/>\n            <ellipse cx=\"26\" cy=\"87\" rx=\"9\" ry=\"6\" fill=\"#f7d9a3\"/>\n            <path d=\"M15 59H33L31 86H18Z\" fill=\"#fff4cd\" fill-opacity=\".87\" stroke=\"#dba852\" stroke-width=\"1.2\"/>\n            <path d=\"M18 65H30L28 82H20Z\" fill=\"#e1a43a\"/><path d=\"M19 66L20 79\" stroke=\"#fff8e5\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n          </g>\n          <g data-cat-cup>\n            <path d=\"M49 96Q51 90 59 86\" stroke=\"#a39fa2\" stroke-width=\"10\" fill=\"none\" stroke-linecap=\"round\"/>\n            <ellipse cx=\"59\" cy=\"87\" rx=\"9\" ry=\"6\" fill=\"#fffaf3\"/>\n            <path d=\"M51 59H69L67 86H54Z\" fill=\"#fff4cd\" fill-opacity=\".9\" stroke=\"#dba852\" stroke-width=\"1.2\"/>\n            <path d=\"M54 65H66L64 82H56Z\" fill=\"#e1a43a\"/><path d=\"M55 66L56 79\" stroke=\"#fff8e5\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n          </g>\n          <g data-guest-right>\n            <path d=\"M136 105Q119 97 104 86\" stroke=\"#b3b4bd\" stroke-width=\"11\" fill=\"none\" stroke-linecap=\"round\"/>\n            <ellipse cx=\"104\" cy=\"87\" rx=\"9\" ry=\"6\" fill=\"#d2cbd1\"/>\n            <path d=\"M97 59H115L113 86H100Z\" fill=\"#fff4cd\" fill-opacity=\".87\" stroke=\"#dba852\" stroke-width=\"1.2\"/>\n            <path d=\"M100 65H112L110 82H102Z\" fill=\"#e1a43a\"/><path d=\"M101 66L102 79\" stroke=\"#fff8e5\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n          </g>\n          <g data-clink fill=\"none\" stroke=\"#e5b74d\" stroke-linecap=\"round\">\n            <circle cx=\"60\" cy=\"58\" r=\"14\" stroke-width=\"1\"/><path d=\"M60 35V40M41 41L45 45M79 41L75 45M34 56H40M80 56H86\" stroke-width=\"2\"/>\n          </g>\n        </g>\n      </svg>\n      <div class=\"s-message\"><span class=\"s-kicker\" data-kicker>ISLAND MODE · SPOWER</span><p class=\"s-title\" data-title>团建收工，默契继续 🏝️</p><p class=\"s-caption\" data-caption>人回来了，灵魂还在 Langkawi 😎</p></div>\n      <span class=\"s-key\" data-key aria-hidden=\"true\">✦</span>\n      <span class=\"s-toast-stamp\" data-stamp>TO BE CONTINUED</span>\n      <button class=\"s-close cursor-interaction\" type=\"button\" aria-label=\"关闭彩蛋\" data-close>×</button>\n      <div class=\"s-rail\" data-rail></div></div><div hidden><span data-state></span><span data-phase></span><div data-end hidden></div><input data-seek type=\"range\" min=\"0\" max=\"13\" step=\".01\"><span data-time></span><button data-play type=\"button\"></button><button data-replay type=\"button\"></button><button data-replay-end type=\"button\"></button></div></div>";

    function playReunion(root){
      const $=s=>root.querySelector(s),banner=$('[data-banner]'),cat=$('[data-cat-body]'),head=$('[data-head]'),glasses=$('[data-glasses]'),glint=$('[data-glint]'),arm=$('[data-right-arm]'),left=$('[data-left-arm]'),laptop=$('[data-laptop]'),lid=$('[data-lid]'),typing=$('[data-typing]'),tail=$('[data-tail]'),sparks=$('[data-sparks]'),rail=$('[data-rail]'),end=$('[data-end]'),seek=$('[data-seek]'),play=$('[data-play]');
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const DURATION=13;
      let time=reduced?DURATION*.84:0,playing=!reduced,raf=0,last=0,phase='',copyScene='';
      const cheers=$('[data-cheers]'),guestLeft=$('[data-guest-left]'),guestRight=$('[data-guest-right]'),cup=$('[data-cat-cup]'),clink=$('[data-clink]'),stamp=$('[data-stamp]');
      const headline=$('[data-title]'),caption=$('[data-caption]');let letters=[];
      const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
      const ease=x=>1-Math.pow(1-clamp(x),3);
      const stage=(t,a,b)=>clamp((t-a)/(b-a));
      function draw(){
        const t=time*10/DURATION,arrival=ease(t/.85),depart=ease(stage(t,9.35,10)),work=stage(t,4.85,5.35),push=ease(stage(t,4.05,4.7));
        const closeLaptop=ease(stage(t,6.25,6.8)),toast=ease(stage(t,6.85,7.35)),clinkProgress=stage(t,7.35,7.95);
        const inWave=t>=1.05&&t<3.35;
        const wave=inWave?Math.sin((t-1.05)*Math.PI*3)*17*Math.sin(stage(t,1.05,3.35)*Math.PI):0;
        const touch=t>=3.75&&t<4.75?Math.sin(stage(t,3.75,4.75)*Math.PI):0;
        const rest=ease(stage(t,4.7,5.25));
        const type=t>=5.45&&t<6.25?Math.sin((t-5.45)*19):0;
        const nod=t>=7.35&&t<7.85?Math.sin(stage(t,7.35,7.85)*Math.PI):0;
        banner.style.transform=`translate(${(1-arrival)*8+depart*8}px,${(1-arrival)*10-depart*14}px) scale(${.97+.03*arrival-.03*depart})`;
        banner.style.opacity=String(Math.max(.04,1-depart));
        banner.style.setProperty('--s-sweep',`${-130+stage(t,.65,1.65)*260}%`);
        cat.setAttribute('transform',`translate(0 ${-Math.sin(arrival*Math.PI)*2+nod*2})`);
        head.setAttribute('transform',`rotate(${inWave?-2:push*1.5+nod*5} 58 67)`);
        glasses.setAttribute('transform',`translate(0 ${-20*push}) rotate(${-5*push} 58 40)`);
        glint.setAttribute('opacity',String(t>.95&&t<1.55?Math.sin(stage(t,.95,1.55)*Math.PI):0));
        arm.setAttribute('transform',`translate(${-22*touch} ${-5*touch+19*rest}) rotate(${wave-33*touch+38*rest} 80 80)`);
        arm.setAttribute('opacity',String(1-work));
        left.setAttribute('opacity',String(1-work));
        laptop.setAttribute('opacity',String(ease(stage(t,4.8,5))*(1-ease(stage(t,6.6,6.85)))));
        laptop.setAttribute('transform',`translate(0 ${(1-ease(stage(t,4.8,5.3)))*12+closeLaptop*7})`);
        const hinge=(.06+.94*ease(stage(t,4.9,5.4)))*(1-closeLaptop)+.02*closeLaptop;
        lid.setAttribute('transform',`translate(0 ${108*(1-hinge)}) scale(1 ${hinge})`);
        typing.setAttribute('opacity',String(work*(1-closeLaptop)));
        typing.children[0].setAttribute('transform',`translate(0 ${Math.max(0,type)*-2})`);
        typing.children[1].setAttribute('transform',`translate(0 ${Math.max(0,-type)*-2})`);
        tail.setAttribute('transform',`rotate(${Math.sin(t*2)*3} 87 96)`);
        sparks.setAttribute('opacity',String(t>.8&&t<3.2?Math.max(0,Math.sin((t-.8)*3))*.75:0));
        $('[data-key]').style.opacity=String(t>4.75&&t<5.65?Math.sin(stage(t,4.75,5.65)*Math.PI):0);
        cheers.setAttribute('opacity',String(toast));
        const bump=Math.sin(clinkProgress*Math.PI)*2;
        guestLeft.setAttribute('transform',`translate(${14*toast} ${12*(1-toast)-bump}) rotate(${10*toast} 33 85)`);
        guestRight.setAttribute('transform',`translate(${-24*toast} ${12*(1-toast)-bump}) rotate(${-10*toast} 97 85)`);
        cup.setAttribute('transform',`translate(0 ${12*(1-toast)+bump*.3})`);
        clink.setAttribute('opacity',String(t>=7.35&&t<7.95?Math.sin(clinkProgress*Math.PI):0));
        clink.setAttribute('transform',`translate(${60*(1-(.7+clinkProgress*.7))} ${58*(1-(.7+clinkProgress*.7))}) scale(${.7+clinkProgress*.7})`);
        const blink=t>=7.8&&t<8.05?Math.sin(stage(t,7.8,8.05)*Math.PI):0;
        $('[data-eyes]').setAttribute('transform',`translate(0 ${45*blink*.85}) scale(1 ${1-blink*.85})`);
        stamp.style.opacity=String(ease(stage(t,8.15,8.55))*(1-depart));
        stamp.style.transform=`translateY(${(1-ease(stage(t,8.15,8.55)))*5}px) rotate(-4deg)`;
        banner.style.setProperty('--s-toast-glow',`${Math.sin(clinkProgress*Math.PI)*15}%`);
        const scene=t<5?'island':t<7.15?'work':'cheers';
        const sceneStart=scene==='island'?.35:scene==='work'?5:7.15;
        if(copyScene!==scene){
          copyScene=scene;
          const text=scene==='island'?'团建收工，默契继续 🏝️':scene==='work'?'默契继续上线 ⚡':'默契不散，下回碰杯';
          const graphemes=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text)].map(x=>x.segment):Array.from(text);
          letters=graphemes.map(char=>{const span=document.createElement('span');span.className='s-letter';span.textContent=char;span.setAttribute('aria-hidden','true');return span;});
          headline.replaceChildren(...letters);headline.setAttribute('aria-label',text);
          caption.textContent=scene==='island'?'人回来了，灵魂还在 Langkawi 😎':scene==='work'?'回忆已存档，一起把好事做出来。':'这次先散场，下一轮再一起。🍻';
          $('[data-kicker]').textContent=scene==='island'?'ISLAND MODE · SPOWER':scene==='work'?'WORK MODE · TOGETHER':'NEXT ROUND · SAME TEAM';
        }
        letters.forEach((letter,i)=>{const p=reduced?1:ease((t-sceneStart-i*.035)/.38);letter.style.opacity=String(.2+.8*p);letter.style.transform=`translateY(${(1-p)*9}px) rotate(${(1-p)*4}deg)`;if(scene==='cheers'&&i>=5)letter.style.color='var(--s-gold)';});
        const subtitle=reduced?1:ease(stage(t,sceneStart+.2,sceneStart+.7));caption.style.opacity=String(.3+.7*subtitle);caption.style.transform=`translateY(${(1-subtitle)*5}px)`;
        const next=t<1?'海岛归队':t<3.6?'挥爪打招呼':t<4.85?'推起墨镜':t<5.5?'打开笔电':t<6.25?'默契上线':t<6.85?'收好笔电':t<7.35?'老朋友入镜':t<9.35?'默契不散，下回碰杯':'下次再聚';
        if(next!==phase){phase=next;$('[data-state]').textContent=next;$('[data-phase]').textContent=next;}
        rail.style.transform=`scaleX(${Math.max(0,1-time/DURATION)})`;
        seek.value=String(time);$('[data-time]').textContent=`${time.toFixed(1)} / ${DURATION.toFixed(1)} 秒`;
        end.hidden=time<DURATION;banner.style.visibility=time>=DURATION?'hidden':'visible';
        play.textContent=playing?'暂停':time>=DURATION?'再播放':'播放';play.setAttribute('aria-label',playing?'暂停动画':'播放动画');
      }
      function tick(now){if(!playing)return;if(last)time=Math.min(DURATION,time+(now-last)/1000);last=now;draw();if(time<DURATION)raf=requestAnimationFrame(tick);else{playing=false;last=0;draw();}}
      function start(){cancelAnimationFrame(raf);if(reduced){time=DURATION*.84;playing=false;draw();return;}playing=true;last=0;raf=requestAnimationFrame(tick);draw();}
      function pause(){playing=false;last=0;cancelAnimationFrame(raf);draw();}
      function replay(){time=0;end.hidden=true;start();}
      play.addEventListener('click',()=>{if(playing)pause();else{if(time>=DURATION)time=0;start();}});
      $('[data-replay]').addEventListener('click',replay);$('[data-replay-end]').addEventListener('click',replay);
      $('[data-close]').addEventListener('click',()=>{pause();time=DURATION;draw();});
      seek.addEventListener('input',()=>{const value=Number(seek.value);pause();time=value;draw();});
      const visibility=()=>{if(document.hidden)pause();};
      document.addEventListener('visibilitychange',visibility);
      draw();if(playing)start();
      return {stop(){pause();document.removeEventListener('visibilitychange',visibility);}};
    }
  
function boot(){let attempts=0;
 function show(){
  if(!eligible()||document.visibilityState!=='visible')return;
  if(document.querySelector('dialog[open],[aria-modal="true"]')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||''))return;
  const width=Math.min(480,innerWidth-24),height=164,left=innerWidth-width-12;
  if(width<260||innerHeight<350)return;
  const controls=[...document.querySelectorAll('button,input,select,textarea,a,[role="button"],iframe')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect());
  const header=document.querySelector('header');
  const top=Math.max(16,Math.min(160,(header?.getBoundingClientRect().bottom||0)+12));
  const y=[top,top+height+10,16].find(y=>y+height<innerHeight-24&&!controls.some(r=>r.width&&r.height&&r.left<left+width&&r.right>left&&r.top<y+height&&r.bottom>y));
  if(y===undefined){if(++attempts<5)setTimeout(show,1500);return;}
  if(!eligible())return;
  const host=document.createElement('div');host.id='spower-team-return';
  host.style.cssText=`position:fixed;z-index:9999;pointer-events:none;right:12px;top:${y}px;width:${width}px;height:${height}px;transition:opacity .25s ease`;
  const shadow=host.attachShadow({mode:'open'});shadow.innerHTML='<style>'+CSS+'</style>'+MARKUP;
  const root=shadow.querySelector('#mochi-team-reunion');
  let controller,closed=false,timeout,expiry;
  function dismiss(){if(closed)return;closed=true;clearTimeout(timeout);clearTimeout(expiry);controller?.stop();host.style.opacity='0';
   window.removeEventListener('scroll',dismiss);window.removeEventListener('resize',dismiss);window.removeEventListener('storage',sync);window.removeEventListener('beforeprint',dismiss);document.removeEventListener('visibilitychange',hidden);document.removeEventListener('focusin',focus);
   if(shadow.activeElement){const target=document.querySelector('main');if(target){const old=target.getAttribute('tabindex');target.setAttribute('tabindex','-1');target.focus({preventScroll:true});if(old===null)target.removeAttribute('tabindex');else target.setAttribute('tabindex',old);}}
   setTimeout(()=>host.remove(),260);
  }
  function sync(e){if(!preview&&e.key===KEY)dismiss();}
  function hidden(){if(document.visibilityState!=='visible')dismiss();}
  function focus(e){if(e.target.matches?.('input,textarea,select,[contenteditable="true"]'))dismiss();}
  document.body.append(host);
  try{controller=playReunion(root);}catch{host.remove();return;}
  if(!preview){try{localStorage.setItem(KEY,'seen');}catch{controller.stop();host.remove();return;}}
  root.querySelector('[data-close]').addEventListener('click',dismiss);
  window.addEventListener('scroll',dismiss,{passive:true,once:true});window.addEventListener('resize',dismiss,{once:true});window.addEventListener('storage',sync);window.addEventListener('beforeprint',dismiss,{once:true});document.addEventListener('visibilitychange',hidden);document.addEventListener('focusin',focus);
  timeout=setTimeout(dismiss,13000);if(!preview)expiry=setTimeout(dismiss,Math.max(0,END-Date.now()));
 }
 setTimeout(show,1000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
