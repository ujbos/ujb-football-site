(() => {
"use strict";
if(document.getElementById("ujbAiFab")) return;
const style=document.createElement("style");
style.textContent="#ujbAiFab{position:fixed;right:18px;bottom:20px;z-index:900;background:#d7b65c;color:#171717;border:2px solid #f1d98e;border-radius:999px;padding:13px 18px;font-weight:800;box-shadow:0 5px 20px #0008;display:none}"+
"#ujbAiOverlay{position:fixed;inset:0;z-index:1100;background:#000b;display:none;align-items:center;justify-content:center;padding:12px}"+
"#ujbAiPanel{width:min(620px,100%);height:min(760px,92vh);display:flex;flex-direction:column;background:#202126;border:1px solid #c6a34a;border-radius:16px;color:#fff;box-shadow:0 12px 40px #0009;overflow:hidden}"+
"#ujbAiHead{padding:15px 17px;background:#292a2f;border-bottom:1px solid #66552e}#ujbAiHead h2{margin:0;color:#e0bd62;font-size:19px}#ujbAiHead p{margin:6px 0 0;color:#bbb;font-size:12px;line-height:1.5}"+
"#ujbAiMessages{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}.ujbAiMsg{max-width:94%;padding:11px 13px;border-radius:12px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}.ujbAiBot{align-self:flex-start;background:#303137;border:1px solid #555}.ujbAiUser{align-self:flex-end;background:#594a27;color:#fff1c5}"+
"#ujbAiSuggestions{padding:0 12px 10px;display:flex;gap:7px;overflow-x:auto}#ujbAiSuggestions button{white-space:nowrap;width:auto;margin:0;padding:8px 10px;font-size:12px;background:#343026;border:1px solid #806b35;color:#f3d77f;border-radius:18px}"+
"#ujbAiForm{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #555;background:#292a2f;align-items:stretch}#ujbAiInput{flex:1;min-width:0;min-height:46px;max-height:110px;resize:vertical;padding:11px;border-radius:9px;border:1px solid #777;background:#111;color:#fff;font:inherit}#ujbAiSend{width:auto;min-width:70px;margin:0;padding:10px 14px}#ujbAiMic{width:68px;min-width:68px;min-height:54px;margin:0;padding:7px 5px;background:#d7b65c;border:2px solid #ffe39a;color:#171717;border-radius:12px;font-size:25px;font-weight:900;box-shadow:0 0 0 2px #8e7438,0 3px 10px #0008;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}#ujbAiMic:after{content:'말하기';font-size:11px;line-height:1.1}#ujbAiMic[aria-pressed=true]{background:#b83c36;color:#fff;border-color:#ffc2bc;box-shadow:0 0 0 2px #77231f,0 0 12px #f6655c}#ujbAiSpeak{display:inline-block;width:auto;margin:8px 0 0;padding:5px 9px;background:#292a2f;color:#f3d77f;border:1px solid #806b35;border-radius:16px;font-size:12px}#ujbAiMic:disabled{opacity:.55}"+
"#ujbAiFoot{padding:0 14px 12px;background:#292a2f;color:#999;font-size:11px;line-height:1.45}#ujbAiClose{float:right;width:auto;margin:0;padding:5px 10px;background:#45464c;color:#fff}@media(max-width:520px){#ujbAiFab{right:12px;bottom:12px;padding:12px 15px}#ujbAiOverlay{padding:0}#ujbAiPanel{height:100dvh;max-height:100dvh;border-radius:0;width:100%}}";
document.head.append(style);
const fab=document.createElement("button");fab.id="ujbAiFab";fab.type="button";fab.textContent="🤖 무료 AI 도우미";fab.setAttribute("aria-label","무료 AI 도우미 열기");document.body.append(fab);
const overlay=document.createElement("div");overlay.id="ujbAiOverlay";
overlay.innerHTML='<section id="ujbAiPanel" role="dialog" aria-modal="true" aria-labelledby="ujbAiTitle">'+
'<header id="ujbAiHead"><button id="ujbAiClose" type="button">닫기</button><h2 id="ujbAiTitle">🤖 홈페이지 AI 도우미</h2><p>질문을 입력하면 현재 로그인 권한으로 조회 가능한 홈페이지 자료를 찾아 답변합니다.</p></header>'+
'<div id="ujbAiMessages" aria-live="polite"></div>'+
'<div id="ujbAiSuggestions"><button type="button">이번 달 회비 미납자는?</button><button type="button">올해 출석횟수 확인</button><button type="button">이번 달 재정 결산</button><button type="button">회원관리 사용법</button></div>'+
'<form id="ujbAiForm"><button id="ujbAiMic" type="button" aria-label="음성으로 질문하기" aria-pressed="false" title="음성으로 질문하기">🎤</button><textarea id="ujbAiInput" rows="1" placeholder="예: 김도형 올해 출석횟수 알려줘" aria-label="질문 입력"></textarea><button id="ujbAiSend" type="submit">전송</button></form>'+
'<div id="ujbAiFoot">무료 기본 기능 · 홈페이지 자료는 조회만 하며 수정·삭제하지 않습니다. 회원 권한은 기존 홈페이지 서버가 확인합니다.</div></section>';
document.body.append(overlay);
const messages=overlay.querySelector("#ujbAiMessages"),input=overlay.querySelector("#ujbAiInput"),send=overlay.querySelector("#ujbAiSend"),mic=overlay.querySelector("#ujbAiMic"),cache=new Map();
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let recognition=null,listening=false,voiceAutoSubmit=false;
const stopSpeaking=()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();};
const speak=(text)=>{if(!("speechSynthesis" in window)){addMsg("이 브라우저에서는 음성 읽기를 지원하지 않습니다.","bot");return;}stopSpeaking();const utterance=new SpeechSynthesisUtterance(String(text||""));utterance.lang="ko-KR";utterance.rate=1;utterance.pitch=1;window.speechSynthesis.speak(utterance);};
if(SpeechRecognition){recognition=new SpeechRecognition();recognition.lang="ko-KR";recognition.continuous=false;recognition.interimResults=true;recognition.maxAlternatives=1;recognition.onstart=()=>{listening=true;mic.setAttribute("aria-pressed","true");mic.textContent="⏹";mic.title="음성 입력 중지";};recognition.onresult=e=>{let finalText="",interimText="";for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t;else interimText+=t;}if(finalText)input.value=(input.value+" "+finalText).trim();else if(interimText)input.placeholder="듣는 중: "+interimText;};recognition.onerror=e=>{const errors={"not-allowed":"마이크 권한을 허용해 주세요. 브라우저 사이트 설정에서 마이크를 허용할 수 있습니다.","no-speech":"음성이 감지되지 않았습니다. 마이크 가까이에서 다시 말씀해 주세요.","network":"음성 인식 네트워크 오류입니다. 인터넷 연결을 확인해 주세요.","audio-capture":"마이크를 찾을 수 없습니다. 기기의 마이크 설정을 확인해 주세요."};voiceAutoSubmit=false;if(e.error!=="aborted")addMsg(errors[e.error]||("음성 인식 오류: "+e.error),"bot");};recognition.onend=()=>{listening=false;mic.setAttribute("aria-pressed","false");mic.textContent="🎤";mic.title="음성으로 질문하기";input.placeholder="예: 김도형 올해 출석횟수 알려줘";if(voiceAutoSubmit){voiceAutoSubmit=false;const spoken=input.value.trim();if(spoken)submitQuestion(spoken,true);}};}
else{mic.title="이 브라우저는 음성 입력을 지원하지 않습니다.";mic.setAttribute("aria-label","음성 입력 미지원");}
const now=new Date(),year=now.getFullYear(),month=now.getMonth()+1;
const member=()=>{try{return JSON.parse(localStorage.getItem("ujb_member")||"{}");}catch(_){return {};}};
const money=n=>Number(n||0).toLocaleString("ko-KR")+"원";
const dateText=d=>String(d||"").slice(0,10)||"날짜 미기재";
const isCurrentMonth=d=>String(d||"").startsWith(year+"-"+String(month).padStart(2,"0"));
const isCurrentYear=d=>String(d||"").startsWith(String(year));
const addMsg=(text,who)=>{const el=document.createElement("div");el.className="ujbAiMsg "+(who==="user"?"ujbAiUser":"ujbAiBot");el.style.whiteSpace="pre-wrap";const value=String(text??"");const urlPattern=/(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi;let last=0,match;while((match=urlPattern.exec(value))){let raw=match[0],url=raw;let trailing="";while(/[),.!?;:\]】》」』]+$/.test(url)){trailing=url.slice(-1)+trailing;url=url.slice(0,-1);}if(match.index>last)el.append(document.createTextNode(value.slice(last,match.index)));const href=/^https?:\/\//i.test(url)?url:"https://"+url;try{const parsed=new URL(href);if(parsed.protocol==="http:"||parsed.protocol==="https:"){const a=document.createElement("a");a.href=parsed.href;a.textContent=url;a.target="_blank";a.rel="noopener noreferrer";a.style.color="#f3d77f";a.style.textDecoration="underline";el.append(a);}else el.append(document.createTextNode(url));}catch(_){el.append(document.createTextNode(url));}if(trailing)el.append(document.createTextNode(trailing));last=urlPattern.lastIndex;}if(last<value.length)el.append(document.createTextNode(value.slice(last)));if(who!=="user"){const btn=document.createElement("button");btn.type="button";btn.id="ujbAiSpeak";btn.textContent="🔊 답변 듣기";btn.addEventListener("click",()=>speak(value));el.append(document.createElement("br"),btn);}messages.append(el);messages.scrollTop=messages.scrollHeight;};
const getRows=async(section)=>{
 const cached=cache.get(section);if(cached&&Date.now()-cached.at<5000)return cached.value;
 if(typeof window.clubRequest!=="function")throw new Error("홈페이지 자료 조회 기능이 아직 준비되지 않았습니다. 화면을 새로고침해 주세요.");
 const result=section==="members"&&member().role!=="관리자"?await window.clubRequest("attendance_dashboard","members"):await window.clubRequest("list",section);
 if(!result||typeof result!=="object")throw new Error(section+" 자료 응답이 비어 있습니다.");
 const rows=Array.isArray(result.rows)?result.rows:Array.isArray(result.transactions)?result.transactions:Array.isArray(result.records)?result.records:Array.isArray(result.data)?result.data:null;
 if(rows===null)throw new Error(section+" 자료의 목록 형식을 확인할 수 없습니다. 0건으로 처리하지 않았습니다.");
 const value={...result,rows};cache.set(section,{at:Date.now(),value});return value;
};
const getRoster=async()=>{const result=await getRows("members");return Array.isArray(result.rows)?result.rows:[];};
const findNames=(q,rows)=>rows.filter(r=>r.name&&q.replace(/\s/g,"").includes(String(r.name).replace(/\s/g,""))).sort((a,b)=>String(b.name).length-String(a.name).length);
const howto={
"회원 관리":"상단 메뉴에서 ‘회원 관리’를 누르세요. 회원 검색 후 해당 회원의 상세 항목에서 수정할 수 있는 항목을 확인하세요. 저장 전 이름과 졸업기수를 다시 확인해 주세요.",
"회비 관리":"상단 메뉴에서 ‘회비 관리’를 누르세요. 대상 연도와 회원별 납부 상태를 확인하세요. 수정 권한이 없는 계정은 조회만 가능합니다.",
"재정 관리":"상단 메뉴에서 ‘재정 관리’를 누르세요. 수입·지출 목록을 확인하고 기간별 결산 및 다운로드 기능을 이용하세요. 거래 수정·삭제는 허용된 관리자만 가능합니다.",
"출석 관리":"상단 메뉴에서 ‘출석 관리’를 누르세요. 행사 날짜를 선택해 참석 여부와 행사별 집계를 확인하세요. 출석 기록 변경은 허용된 관리자만 가능합니다.",
"일정 및 경기":"상단 메뉴에서 ‘일정 및 경기’를 누르면 등록된 일정의 날짜·시간·장소·내용을 확인할 수 있습니다.",
"공지사항":"상단 메뉴에서 ‘공지사항’을 누르면 등록된 공지와 안내 링크를 확인할 수 있습니다.",
"사진첩":"상단 메뉴에서 ‘사진첩’을 누르면 사진을 확인할 수 있습니다. 업로드·다운로드 가능 여부는 로그인 권한에 따라 달라질 수 있습니다.",
"자료실":"상단 메뉴에서 ‘자료실’을 누르면 회칙과 각종 자료를 확인할 수 있습니다."
};
function navigate(label){const nav=[...document.querySelectorAll("#homeBox nav button")];const target=nav.find(b=>b.textContent.trim().replace(/\s+/g,"")===label.replace(/\s+/g,""));if(target)target.click();}
function periodFilter(rows,key,q){
 const text=String(q||"");
 if(/전체\s*기간|전체\s*내역|누적|역대|지금까지|전체\s*조회/.test(text))return rows.slice();
 const yearMatch=text.match(/(20\d{2})년/),requested=yearMatch?yearMatch[1]:String(year);
 if(/올해|금년|연간|20\d{2}년/.test(text))return rows.filter(r=>{const d=String(r[key]||"");return d.slice(0,4)===requested||d.includes(requested+"년");});
 if(/이번\s*달|이달|금월|월간/.test(text)){const prefix=year+"-"+String(month).padStart(2,"0");return rows.filter(r=>String(r[key]||"").slice(0,7)===prefix||String(r[key]||"").includes(year+"년 "+month+"월")||String(r[key]||"").includes(year+"년"+month+"월"));}
 return rows.slice();
}
async function answer(q){
 const question=q.trim(),compact=question.replace(/\s/g,"");if(!question)return "질문을 입력해 주세요.";
 const wantsHowto=/어떻게|방법|어디서|어디에|사용법|수정|등록|삭제|다운로드|올리려|바꾸려/.test(question);
 let label=/회비/.test(question)?"회비 관리":/재정|수입|지출/.test(question)?"재정 관리":/출석/.test(question)?"출석 관리":/회원/.test(question)?"회원 관리":/일정|경기/.test(question)?"일정 및 경기":/공지/.test(question)?"공지사항":/사진/.test(question)?"사진첩":/자료|회칙/.test(question)?"자료실":"";
 if(wantsHowto&&label&&howto[label]){navigate(label);return howto[label]+"\n\n해당 메뉴를 열었습니다. 화면에 표시된 버튼을 따라 진행하세요. 실제 저장·수정은 기존 권한에 따라 처리됩니다.";}
 if(/전화번호|연락처|휴대폰|핸드폰|폰번호/.test(question)){
  const rows=await getRoster(),found=findNames(compact,rows),target=found[0];
  if(!target)return "전화번호를 조회할 회원의 이름을 질문에 함께 입력해 주세요. 예: 김도형 전화번호 알려줘.";
  const phone=String(target.phone||"").trim();
  if(!phone)return target.name+" 회원의 전화번호가 홈페이지 회원정보에 등록되어 있지 않습니다.";
  return target.name+" 회원 전화번호: "+phone+"\n\n로그인한 활동 회원에게 제공되는 회원 연락처입니다.";
 }
 if(/회비|납부|미납|완납/.test(question)){
  const result=await getRows("dues"),rows=Array.isArray(result.rows)?result.rows:[],filtered=periodFilter(rows,"target_period",question),duesMembers=Array.isArray(result.duesMembers)?result.duesMembers:[],roster=duesMembers.length?duesMembers:await getRoster(),byNo=new Map(roster.map(m=>[String(m.member_no),m]));
  const unpaid=filtered.filter(r=>/미납/.test(String(r.pay_status||r.status||""))),paid=filtered.filter(r=>/완납|납부|완료/.test(String(r.pay_status||r.status||"")));
  if(/미납자|미납\s*회원|누구/.test(question)&&unpaid.length){const names=unpaid.map(r=>r.name||byNo.get(String(r.member_no))?.name||"이름 확인 필요").filter((v,i,a)=>a.indexOf(v)===i);return "조회 기준: "+(/이번\s*달|이달|금월/.test(question)?"이번 달":/올해|2026년/.test(question)?"올해":"조회된 전체 기간")+"\n미납 "+unpaid.length+"건\n"+names.slice(0,40).join(", ")+(names.length>40?" 외 "+(names.length-40)+"명":"");}
  return "회비 자료 조회 결과입니다.\n조회 건수: "+filtered.length+"건\n완납: "+paid.length+"건\n미납: "+unpaid.length+"건\n\n※ 기간 표기와 납부 상태는 홈페이지에 저장된 자료 기준입니다.";
 }
 if(/출석|참석률|참석횟수/.test(question)){
  const [ar,roster]=await Promise.all([getRows("attendance"),getRoster()]);
  const allTime=/전체\s*기간|누적|역대|지금까지/.test(question);
  const monthScope=/이번\s*달|이달|금월|월간/.test(question);
  const annualScope=!allTime&&!monthScope;
  const rows=allTime?ar.rows:periodFilter(ar.rows,"event_date",monthScope?question:question+" "+year+"년");
  const countRows=rows.filter(r=>String(r.att_status||r.status||"").trim()==="참석");
  const activeRoster=roster.filter(m=>m.status==="활동");
  const annualValue=m=>Number.isFinite(Number(m.annual_attendance_count))?Number(m.annual_attendance_count):null;
  const hasPosition=m=>{const p=String(m.position||"").trim(),c=String(m.category||"").trim();return !!p||(!!c&&!["정회원","명예회원"].includes(c));};
  let target=findNames(compact,roster)[0]||null;
  const selfAsked=/(내|나의?|저의?|제가|제)(출석|참석|횟수)/.test(question.replace(/\s/g,""));
  if(!target&&selfAsked){const current=member();target=roster.find(m=>(current.member_no&&String(m.member_no)===String(current.member_no))||(current.name&&String(m.name)===String(current.name)))||null;if(!target&&current.name)target={...current};}
  if(target){
   const stored=annualScope?annualValue(target):null;
   const count=stored!==null?stored:countRows.filter(r=>(target.member_no&&String(r.member_no)===String(target.member_no))||(!target.member_no&&r.name===target.name)).length;
   const basis=stored!==null?"회원정보에 저장된 "+year+"년 누적 출석횟수 기준":"현재 조회 가능한 행사별 참석 기록 기준";
   return target.name+" 회원의 "+(allTime?"누적":monthScope?year+"년 "+month+"월":year+"년")+" 출석횟수: "+count+"회\n집계 기준: "+basis;
  }
  if(annualScope){
   const counted=activeRoster.filter(m=>annualValue(m)!==null);
   const ranking=counted.filter(m=>!hasPosition(m)).sort((a,b)=>annualValue(b)-annualValue(a)||String(a.name||"").localeCompare(String(b.name||""),"ko")).slice(0,10);
   const zero=counted.filter(m=>annualValue(m)===0).map(m=>m.name);
   const eventDates=[...new Set(countRows.map(r=>String(r.event_date||"").slice(0,10)).filter(Boolean))].sort();
   const sum=counted.reduce((n,m)=>n+annualValue(m),0);
   return year+"년 출석 현황\n━━━━━━━━━━━━━━\n전체 활동회원: "+activeRoster.length+"명\n연간 출석횟수 등록 회원: "+counted.length+"명\n회원별 연간 출석 합계: "+sum+"회\n출석 0회 회원: "+zero.length+"명\n\n🏆 출석 상위 10명 (운영진 제외)\n"+(ranking.map((m,i)=>(i+1)+". "+m.name+" — "+annualValue(m)+"회").join("\n")||"집계할 회원 자료가 없습니다.")+"\n\n📌 출석 0회 회원\n"+(zero.join(", ")||"없음")+"\n\n참고: 행사별 상세 기록은 "+eventDates.length+"회 행사, 참석 처리 "+countRows.length+"건입니다. 연간 개인별 횟수는 회원정보의 "+year+"년 누적 출석횟수를 사용했습니다.";
  }
  const counts=new Map();countRows.forEach(r=>{const key=String(r.member_no||r.name||"");if(key)counts.set(key,(counts.get(key)||0)+1);});
  const presentMembers=new Set(countRows.map(r=>String(r.member_no||r.name))).size;
  if(/순위|많이|상위|랭킹/.test(question)){const byNo=new Map(roster.map(m=>[String(m.member_no),m]));const ranking=[...counts.entries()].map(([id,n])=>({n,m:byNo.get(id)})).filter(x=>x.m&&!hasPosition(x.m)).sort((x,y)=>y.n-x.n).slice(0,10);return (monthScope?year+"년 "+month+"월": "전체 기간")+" 행사별 출석 상위 회원(운영진 제외)\n"+(ranking.map((x,i)=>(i+1)+"위 "+x.m.name+" · "+x.n+"회").join("\n")||"집계할 기록이 없습니다.");}
  const detail=activeRoster.map(m=>({name:m.name||"이름 미기재",count:countRows.filter(r=>(m.member_no&&String(r.member_no)===String(m.member_no))||(!m.member_no&&String(r.name||"")===String(m.name||""))).length,officer:hasPosition(m)}));
  const top=detail.filter(x=>!x.officer&&x.count>0).sort((x,y)=>y.count-x.count||x.name.localeCompare(y.name,"ko")).slice(0,10),zero=detail.filter(x=>x.count===0).map(x=>x.name);
  const eventDates=[...new Set(countRows.map(r=>String(r.event_date||"").slice(0,10)).filter(Boolean))];
  return (allTime?"조회 가능한 전체 기간":year+"년 "+month+"월")+" 행사별 출석 현황\n━━━━━━━━━━━━━━\n전체 활동회원: "+activeRoster.length+"명\n참석 기록이 있는 회원: "+presentMembers+"명\n출석 0회 회원: "+zero.length+"명\n행사 횟수: "+eventDates.length+"회\n행사별 참석 처리: "+countRows.length+"건\n\n🏆 출석 상위 10명 (운영진 제외)\n"+(top.map((x,i)=>(i+1)+". "+x.name+" — "+x.count+"회").join("\n")||"집계할 출석 기록이 없습니다.")+"\n\n📌 출석 0회 회원\n"+(zero.join(", ")||"없음")+"\n\n※ 이 집계는 현재 데이터베이스에 등록된 행사별 기록만 계산합니다.";
 }
if(/재정|수입|지출|결산|순수지|잔액/.test(question)){
  const result=await getRows("finance"),allRows=result.rows,snapshot=(Array.isArray(result.snapshots)?result.snapshots:[])[0]||null;
  const periodRows=periodFilter(allRows,"tx_date",question);
  const sum=(arr,type)=>arr.filter(r=>String(r.tx_type||"").trim()===type).reduce((n,r)=>n+(Number(r.amount)||0),0);
  const income=sum(periodRows,"수입"),expense=sum(periodRows,"지출");
  const afterBase=snapshot?allRows.filter(r=>String(r.tx_date||"").slice(0,10)>String(snapshot.period_end||"").slice(0,10)):allRows;
  const currentBalance=snapshot?(Number(snapshot.closing_balance)||0)+sum(afterBase,"수입")-sum(afterBase,"지출"):sum(allRows,"수입")-sum(allRows,"지출");
  const isMonth=/이번\s*달|이달|금월|월간/.test(question),isYear=/올해|금년|연간|20\d{2}년/.test(question);
  const periodLabel=isMonth?year+"년 "+month+"월":isYear?year+"년":"전체 조회 기간";
  const countIncome=periodRows.filter(r=>String(r.tx_type||"").trim()==="수입").length,countExpense=periodRows.filter(r=>String(r.tx_type||"").trim()==="지출").length;
  const lines=["재정 조회 결과 ("+periodLabel+")","조회된 거래: "+periodRows.length+"건","기간 수입: "+money(income)+" ("+countIncome+"건)","기간 지출: "+money(expense)+" ("+countExpense+"건)","기간 순수지: "+money(income-expense),"현재 잔액: "+money(currentBalance),"현재 잔액 산출 기준: "+(snapshot?"기준 결산 잔액 + 기준일 이후 조회된 거래":"조회 가능한 전체 거래의 누적 순수지")];
  if(!allRows.length){lines.push("","⚠️ 거래 목록이 0건으로 반환되었습니다. 실제 거래가 없는 것인지 서버 조회 권한 또는 응답 누락인지 확인되지 않아 수입·지출이 없다고 단정할 수 없습니다.");if(snapshot)lines.push("기준 결산 잔액은 확인됐지만 거래 목록은 반환되지 않았습니다.");}
  else if(!periodRows.length)lines.push("","※ 전체 거래 "+allRows.length+"건은 조회됐으나 선택한 기간에는 거래가 없습니다.");
  return lines.join("\n");
 }
 if(/회원|회원수|몇\s*명|누구/.test(question)){
  const rows=await getRoster(),active=rows.filter(r=>r.status==="활동"),found=findNames(compact,rows);
  if(found.length){const m=found[0],grad=String(m.note||"").match(/(\d+)\s*회/);return "회원 정보 조회 결과\n이름: "+m.name+"\n졸업기수: "+(grad?grad[1]+"회":"미기재")+"\n회원등급: "+(m.category||"미기재")+"\n직책: "+(m.position||"없음")+"\n팀: "+(m.team||"미배정")+"\n상태: "+(m.status||"미기재")+"\n\n개인 전화번호 등 민감정보는 AI 답변에 표시하지 않습니다.";}
  return "회원 자료 조회 결과\n활동 회원: "+active.length+"명\n전체 조회 가능 회원: "+rows.length+"명\n\n특정 회원을 찾으려면 이름을 질문에 함께 입력해 주세요.";
 }
 if(/일정|경기|행사/.test(question)){const result=await getRows("schedules"),rows=(result.rows||[]).slice().sort((a,b)=>String(a.event_date||"").localeCompare(String(b.event_date||"")));return "등록된 일정 "+rows.length+"건\n"+rows.slice(0,8).map(r=>"• "+dateText(r.event_date)+" "+(r.title||r.event_title||"일정")+" "+(r.start_time||"")+" "+(r.location||"")).join("\n");}
 if(/공지/.test(question)){const result=await getRows("notices"),rows=(result.rows||[]).slice().sort((a,b)=>String(b.created_at||b.notice_date||"").localeCompare(String(a.created_at||a.notice_date||"")));return "공지사항 "+rows.length+"건\n"+rows.slice(0,5).map(r=>"• "+(r.title||"제목 없음")+"\n"+String(r.content||"").slice(0,130)).join("\n\n");}
 return "현재 무료 도우미는 홈페이지 자료 조회와 통계, 메뉴 사용 안내를 지원합니다.\n\n이런 질문을 해보세요.\n• 이번 달 회비 미납자는?\n• 김도형 올해 출석횟수는?\n• 올해 출석 상위 회원은?\n• 이번 달 재정 결산을 알려줘.\n• 회원관리 사용법을 알려줘.\n\n자유로운 문서 작성과 복잡한 분석을 위한 외부 생성형 AI 연결은 별도 선택 기능으로 준비할 수 있습니다.";
}
async function submitQuestion(q,readAloud=false){const question=q.trim();if(!question)return;addMsg(question,"user");input.value="";send.disabled=true;send.textContent="조회 중...";const loading=document.createElement("div");loading.className="ujbAiMsg ujbAiBot";loading.textContent="홈페이지 자료를 확인하고 있습니다…";messages.append(loading);let response="";try{response=await answer(question);loading.textContent=response;if(readAloud)speak(response);}catch(e){response="자료를 확인하지 못했습니다.\n"+(e&&e.message?e.message:"잠시 후 다시 시도해 주세요.")+"\n\n해당 메뉴에 직접 들어가 자료가 정상적으로 보이는지도 확인해 주세요.";loading.textContent=response;if(readAloud)speak(response);}finally{send.disabled=false;send.textContent="전송";messages.scrollTop=messages.scrollHeight;}}
overlay.querySelector("#ujbAiForm").addEventListener("submit",e=>{e.preventDefault();if(listening&&recognition)recognition.stop();submitQuestion(input.value);});
mic.addEventListener("click",()=>{if(!recognition){addMsg("현재 브라우저에서는 음성 입력을 지원하지 않습니다. 삼성 인터넷 최신 버전 또는 크롬에서 이용해 주세요.","bot");return;}if(listening){voiceAutoSubmit=false;recognition.stop();return;}try{stopSpeaking();input.value="";voiceAutoSubmit=true;recognition.start();}catch(e){voiceAutoSubmit=false;addMsg("마이크를 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.","bot");}});
overlay.querySelector("#ujbAiClose").addEventListener("click",()=>{if(listening&&recognition)recognition.stop();stopSpeaking();overlay.style.display="none";});
overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.style.display="none";});
overlay.querySelectorAll("#ujbAiSuggestions button").forEach(b=>b.addEventListener("click",()=>submitQuestion(b.textContent)));
fab.addEventListener("click",()=>{overlay.style.display="flex";if(!messages.children.length)addMsg("안녕하세요. 홈페이지 자료를 조회하고 메뉴 사용법을 안내하는 무료 도우미입니다.\n\n마이크 버튼을 누르면 음성으로 질문할 수 있고, 글자로 질문하려면 입력창을 눌러주세요.","bot");});
function syncVisibility(){const home=document.getElementById("homeBox"),loggedIn=!!localStorage.getItem("ujb_token");fab.style.display=loggedIn&&home&&!home.classList.contains("hidden")?"block":"none";if(!loggedIn)overlay.style.display="none";}
const home=document.getElementById("homeBox");if(home)new MutationObserver(syncVisibility).observe(home,{attributes:true,attributeFilter:["class"]});
window.addEventListener("storage",syncVisibility);syncVisibility();
})();