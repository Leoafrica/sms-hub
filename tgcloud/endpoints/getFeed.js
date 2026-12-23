import { zenexFeed } from '../lib/zenex.js';

const countryDialCodes = {
  '1939':'PR','1876':'JM','1869':'KN','1868':'TT','1849':'DO','1829':'DO','1809':'DO','1787':'PR','1784':'VC','1767':'DM','1758':'LC','1721':'SX','1684':'AS','1671':'GU','1670':'MP','1664':'MS','1649':'TC','1473':'GD','1441':'BM','1345':'KY','1340':'VI','1284':'VG','1268':'AG','1264':'AI','1246':'BB','1242':'BS',
  '76':'KZ','77':'KZ','1':'US','7':'RU','20':'EG','27':'ZA','30':'GR','31':'NL','32':'BE','33':'FR','34':'ES','36':'HU','39':'IT',
  '40':'RO','41':'CH','43':'AT','44':'GB','45':'DK','46':'SE','47':'NO','48':'PL','49':'DE','51':'PE',
  '52':'MX','53':'CU','54':'AR','55':'BR','56':'CL','57':'CO','58':'VE','60':'MY','61':'AU','62':'ID',
  '63':'PH','64':'NZ','65':'SG','66':'TH','81':'JP','82':'KR','84':'VN','86':'CN','90':'TR','91':'IN',
  '92':'PK','93':'AF','94':'LK','95':'MM','98':'IR','211':'SS','212':'MA','213':'DZ','216':'TN',
  '218':'LY','220':'GM','221':'SN','222':'MR','223':'ML','224':'GN','225':'CI','226':'BF','227':'NE',
  '228':'TG','229':'BJ','230':'MU','231':'LR','232':'SL','233':'GH','234':'NG','235':'TD','236':'CF',
  '237':'CM','238':'CV','239':'ST','240':'GQ','241':'GA','242':'CG','243':'CD','244':'AO','245':'GW',
  '246':'IO','248':'SC','249':'SD','250':'RW','251':'ET','252':'SO','253':'DJ','254':'KE','255':'TZ',
  '256':'UG','257':'BI','258':'MZ','260':'ZM','261':'MG','262':'RE','263':'ZW','264':'NA','265':'MW',
  '266':'LS','267':'BW','268':'SZ','269':'KM','290':'SH','291':'ER','297':'AW','298':'FO','299':'GL',
  '350':'GI','351':'PT','352':'LU','353':'IE','354':'IS','355':'AL','356':'MT','357':'CY','358':'FI',
  '359':'BG','370':'LT','371':'LV','372':'EE','373':'MD','374':'AM','375':'BY','376':'AD','377':'MC',
  '378':'SM','380':'UA','381':'RS','382':'ME','383':'XK','385':'HR','386':'SI','387':'BA','389':'MK',
  '420':'CZ','421':'SK','423':'LI','500':'FK','501':'BZ','502':'GT','503':'SV','504':'HN','505':'NI',
  '506':'CR','507':'PA','508':'PM','509':'HT','590':'GP','591':'BO','592':'GY','593':'EC','594':'GF',
  '595':'PY','596':'MQ','597':'SR','598':'UY','599':'CW','670':'TL','672':'NF','673':'BN','674':'NR',
  '675':'PG','676':'TO','677':'SB','678':'VU','679':'FJ','680':'PW','681':'WF','682':'CK','683':'NU',
  '685':'WS','686':'KI','687':'NC','688':'TV','689':'PF','690':'TK','691':'FM','692':'MH','850':'KP',
  '852':'HK','853':'MO','855':'KH','856':'LA','880':'BD','886':'TW','960':'MV','961':'LB','962':'JO',
  '963':'SY','964':'IQ','965':'KW','966':'SA','967':'YE','968':'OM','970':'PS','971':'AE','972':'IL',
  '973':'BH','974':'QA','975':'BT','976':'MN','977':'NP','992':'TJ','993':'TM','994':'AZ','995':'GE',
  '996':'KG','998':'UZ'
};

const SERVICE_NAMES = ["WhatsApp","Telegram","Facebook","Instagram","TikTok","Google","X (Twitter)","WeChat","imo","Netflix","LinkedIn","Discord"];
const CARRIER_ALIASES = {
  "mtn":"MTN","mtn nigeria":"MTN","mtn ng":"MTN","glo":"Glo","globacom":"Glo","glo nigeria":"Glo",
  "airtel":"Airtel","airtel nigeria":"Airtel","9mobile":"9mobile","etisalat":"9mobile",
  "verizon":"Verizon","t mobile":"T-Mobile","tmobile":"T-Mobile","at t":"AT&T","att":"AT&T",
  "vodafone":"Vodafone","orange":"Orange","o2":"O2","ee":"EE","three":"Three","rogers":"Rogers",
  "bell":"Bell","telus":"Telus","jio":"Jio","reliance jio":"Jio","bsnl":"BSNL","telstra":"Telstra",
  "optus":"Optus","singtel":"Singtel","starhub":"StarHub","claro":"Claro","movistar":"Movistar",
  "telefonica":"Movistar","tim":"TIM","kpn":"KPN","proximus":"Proximus",
  "deutsche telekom":"Deutsche Telekom","telekom":"Deutsche Telekom","turkcell":"Turkcell",
  "turk telekom":"Türk Telekom","stc":"stc","zain":"Zain","du":"du"
};
function textValue(value) {
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  if (value && typeof value === 'object') return textValue(value.name || value.label || value.title || value.key || value.code);
  return '';
}
function countryFromNumber(number) {
  const digits=String(number||'').replace(/\D/g,'');
  const prefix=Object.keys(countryDialCodes).sort((a,b)=>b.length-a.length).find(code=>digits.startsWith(code));
  return prefix ? countryDialCodes[prefix] : '';
}
function normalizeCountry(item, number) {
  const raw=textValue(item?.country_code || item?.iso2 || item?.countryCode || item?.country_iso || item?.countryIso || item?.country || item?.country_name || item?.countryName);
  const normalized=raw.toLowerCase().replace(/[._-]+/g,' ').replace(/\s+/g,' ').trim();
  const aliases={uk:'GB','u k':'GB',usa:'US','u s a':'US',uae:'AE','south korea':'KR','north korea':'KP','ivory coast':'CI','cote d ivoire':'CI'};
  const display=new Intl.DisplayNames(['en'],{type:'region'});
  let code=/^[A-Za-z]{2}$/.test(raw)?raw.toUpperCase():(aliases[normalized]||'');
  if(!code && raw){
    for(let a=65;a<=90&&!code;a++) for(let b=65;b<=90&&!code;b++){
      const candidate=String.fromCharCode(a,b),name=display.of(candidate);
      if(name&&name!==candidate&&name.toLowerCase()===normalized) code=candidate;
    }
  }
  if(code){const name=display.of(code);if(name&&name!==code)return code;}
  return countryFromNumber(number);
}
function maskRadarNumber(number,country) {
  const digits=String(number||'').replace(/\D/g,'');
  const dial=Object.keys(countryDialCodes).sort((a,b)=>b.length-a.length).find(prefix=>digits.startsWith(prefix))
    || Object.keys(countryDialCodes).filter(prefix=>countryDialCodes[prefix]===country).sort((a,b)=>b.length-a.length)[0] || '';
  return dial&&digits.length>=2?'+'+dial+'••'+digits.slice(-2):'';
}
function normalizeService(item) {
  const values=[item?.service,item?.app,item?.application,item?.platform,item?.service_name,item?.app_name,item?.application_name,item?.product,item?.sender,item?.message,item?.sms,item?.body,item?.text,item?.content]
    .map(textValue).filter(Boolean).join(' ').toLowerCase().replace(/[._-]+/g,' ');
  const normalized=' '+values.replace(/[^a-z0-9]+/g,' ').trim()+' ';
  const aliases={
    'WhatsApp':['whatsapp','whats app'],'Telegram':['telegram'],'Facebook':['facebook'],'Instagram':['instagram'],
    'TikTok':['tiktok'],'Google':['google','gmail'],'X (Twitter)':['twitter','x.com'],'WeChat':['wechat'],
    'imo':['imo'],'Netflix':['netflix'],'LinkedIn':['linkedin'],'Discord':['discord']
  };
  for(const name of SERVICE_NAMES) if(aliases[name].some(alias=>normalized.includes(' '+alias.replace(/[^a-z0-9]+/g,' ').trim()+' '))) return name;
  return 'Other';
}
function normalizeCarrier(item) {
  const raw=textValue(item?.operator||item?.carrier||item?.network||item?.mobile_network);
  return CARRIER_ALIASES[raw.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()]||'';
}
function normalizeTime(item) {
  const raw=item?.created_at||item?.createdAt||item?.received_at||item?.receivedAt||item?.timestamp||item?.date||item?.time||item?.sent_at||item?.sentAt||item?.created||item?.updated_at;
  if(raw===null||raw===undefined||raw==='') return '';
  const numeric=typeof raw==='number'||/^\d{10,13}$/.test(String(raw).trim());
  const date=new Date(numeric?(Number(raw)<1e12?Number(raw)*1000:Number(raw)):raw);
  return Number.isNaN(date.getTime())?'':date.toISOString();
}
function safeFeedItem(item) {
  if(!item||typeof item!=='object') return null;
  const number=textValue(item.number||item.phone||item.phone_number||item.phoneNumber||item.msisdn||item.mobile||item.masked_number||item.maskedNumber||item.range||item.phone_range||item.number_range||item.prefix);
  const country=normalizeCountry(item,number);
  return {service:normalizeService(item),country,time:normalizeTime(item),masked_number:maskRadarNumber(number,country),carrier:normalizeCarrier(item)};
}

export default async function () {
  const result = await zenexFeed();
  const root = result && typeof result === 'object' ? result : {};
  const data = root.data;
  const candidate = Array.isArray(result) ? result
    : Array.isArray(data) ? data
    : Array.isArray(data?.messages) ? data.messages
    : Array.isArray(data?.otps) ? data.otps
    : Array.isArray(data?.items) ? data.items
    : Array.isArray(root.messages) ? root.messages
    : Array.isArray(root.otps) ? root.otps
    : Array.isArray(root.items) ? root.items
    : [];
  return candidate.map(safeFeedItem).filter(Boolean);
}
