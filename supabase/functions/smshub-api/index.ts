import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-api-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
const CORE = "https://api.zenexnetwork.com";
const WEB = "https://www.zenexnetwork.com";

const MK_CORE = "https://v1mknetwork.com/api/v3/public";
async function mkRequest(path: string, apiKey: string, options: RequestInit = {}) {
  const response = await fetch(MK_CORE + path, {
    ...options,
    headers: { "mknetwork-key": apiKey, ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
  });
  const raw = await response.text();
  let body: any = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch { throw new Error("MK Network returned an unreadable response"); }
  if (!response.ok || body?.meta?.status === "error" || (body?.meta?.code && Number(body.meta.code) >= 400)) {
    const msg = String(body?.message || body?.error || "Provider request failed").slice(0, 160);
    throw new Error("MK Network HTTP " + response.status + ": " + msg);
  }
  return body;
}
function mkArray(root: any): any[] {
  const rangeKeys = ["phone_range", "range", "range_id", "range_code", "rangeCode", "number_range", "prefix", "code"];
  const found: any[][] = [];
  const seen = new Set<any>();
  const visit = (value: any, depth = 0) => {
    if (!value || typeof value !== "object" || depth > 5 || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      if (value.length && value.some((item: any) => item && typeof item === "object" &&
        rangeKeys.some(key => item[key] !== undefined && item[key] !== null && String(item[key]).trim()))) found.push(value);
      for (const item of value) visit(item, depth + 1);
      return;
    }
    for (const child of Object.values(value)) visit(child, depth + 1);
  };
  visit(root);
  found.sort((a, b) => {
    const score = (rows: any[]) => rows.filter(item => rangeKeys.some(key => item?.[key] !== undefined && item?.[key] !== null && String(item[key]).trim())).length;
    return score(b) - score(a);
  });
  return found[0] || [];
}



const countryDialCodes: Record<string,string> = {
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
function countryCodeForRange(range: string) {
 const digits=String(range||"").replace(/[^0-9]/g,"");
 const prefix=Object.keys(countryDialCodes).sort((a,b)=>b.length-a.length).find(p=>digits.startsWith(p));
 return prefix?countryDialCodes[prefix]:"";
}
async function getDisabledCountries(adminClient: any) {
 const {data,error}=await adminClient.from("country_controls").select("country_code").eq("enabled",false);
 if(error) throw error;
 return new Set((data||[]).map((row:Record<string,unknown>)=>String(row.country_code)));
}

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}
function maskPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length > 10) return digits.slice(0, 7) + "XXX" + digits.slice(-3);
  if (digits.length > 7) return digits.slice(0, 4) + "XXX" + digits.slice(-3);
  return "XXX";
}

const RADAR_SERVICE_NAMES = ["WhatsApp","Telegram","Facebook","Instagram","TikTok","Google","X (Twitter)","WeChat","imo","Netflix","LinkedIn","Discord"];
const RADAR_CARRIER_ALIASES: Record<string,string> = {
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
function radarText(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (value && typeof value === "object") {
    const nested = value as Record<string, unknown>;
    return radarText(nested.name || nested.label || nested.title || nested.key || nested.code);
  }
  return "";
}
function radarService(item: any): string {
  const values = [item?.service,item?.app,item?.application,item?.platform,item?.service_name,item?.app_name,item?.application_name,item?.product,item?.sender,item?.message,item?.sms,item?.body,item?.text,item?.content]
    .map(radarText).filter(Boolean).join(" ").toLowerCase().replace(/[._-]+/g," ");
  const normalized = " " + values.replace(/[^a-z0-9]+/g," ").trim() + " ";
  const aliases: Record<string,string[]> = {
    "WhatsApp":["whatsapp","whats app"],"Telegram":["telegram"],"Facebook":["facebook"],
    "Instagram":["instagram"],"TikTok":["tiktok"],"Google":["google","gmail"],
    "X (Twitter)":["twitter","x.com"],"WeChat":["wechat"],"imo":["imo"],
    "Netflix":["netflix"],"LinkedIn":["linkedin"],"Discord":["discord"]
  };
  for (const name of RADAR_SERVICE_NAMES) {
    if (aliases[name].some(alias => normalized.includes(" " + alias.replace(/[^a-z0-9]+/g," ").trim() + " "))) return name;
  }
  return "Other";
}
function radarCountryCode(item: any, number: string): string {
  const raw = radarText(item?.country_code || item?.iso2 || item?.countryCode || item?.country_iso || item?.countryIso || item?.country || item?.country_name || item?.countryName);
  const aliases: Record<string,string> = {"uk":"GB","u k":"GB","usa":"US","u s a":"US","uae":"AE","south korea":"KR","north korea":"KP","ivory coast":"CI","cote d ivoire":"CI"};
  const normalized = raw.toLowerCase().replace(/[._-]+/g," ").replace(/\s+/g," ").trim();
  const display = new Intl.DisplayNames(["en"],{type:"region"});
  let code = /^[A-Za-z]{2}$/.test(raw) ? raw.toUpperCase() : (aliases[normalized] || "");
  if (!code && raw) {
    for (let a=65;a<=90 && !code;a++) for (let b=65;b<=90 && !code;b++) {
      const candidate=String.fromCharCode(a,b);
      const name=display.of(candidate);
      if (name && name !== candidate && name.toLowerCase() === normalized) code=candidate;
    }
  }
  if (code) {
    const validName=display.of(code);
    if (validName && validName !== code) return code;
  }
  return countryCodeForRange(number);
}
function radarDialPrefix(country: string, digits: string): string {
  const byNumber=Object.keys(countryDialCodes).sort((a,b)=>b.length-a.length).find(prefix=>digits.startsWith(prefix));
  return byNumber || Object.keys(countryDialCodes).filter(prefix=>countryDialCodes[prefix]===country).sort((a,b)=>b.length-a.length)[0] || "";
}
function radarMaskedNumber(number: string, country: string): string {
  const digits=String(number||"").replace(/\D/g,"");
  const dial=radarDialPrefix(country,digits);
  return dial && digits.length >= 2 ? "+"+dial+"••"+digits.slice(-2) : "";
}
function radarCarrier(item: any): string {
  const raw=radarText(item?.operator || item?.carrier || item?.network || item?.mobile_network);
  const key=raw.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  return RADAR_CARRIER_ALIASES[key] || "";
}
function radarTime(item: any): string {
  const raw=item?.created_at || item?.createdAt || item?.received_at || item?.receivedAt || item?.timestamp || item?.date || item?.time || item?.sent_at || item?.sentAt || item?.created || item?.updated_at;
  if (raw === null || raw === undefined || raw === "") return "";
  const numeric=typeof raw==="number" || /^\d{10,13}$/.test(String(raw).trim());
  const date=new Date(numeric ? (Number(raw)<1e12 ? Number(raw)*1000 : Number(raw)) : raw);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}
function safeRadarItem(item: any) {
  if (!item || typeof item !== "object") return null;
  const number=radarText(item.number || item.phone || item.phone_number || item.phoneNumber || item.msisdn || item.mobile || item.masked_number || item.maskedNumber || item.range || item.phone_range || item.number_range || item.prefix);
  const country=radarCountryCode(item,number);
  return {
    service: radarService(item),
    country,
    time: radarTime(item),
    masked_number: radarMaskedNumber(number,country),
    carrier: radarCarrier(item)
  };
}

function readKeySet(name: string) {
  try { return JSON.parse(Deno.env.get(name) || "{}"); } catch { return {}; }
}
async function zenex(path: string, apiKey: string, options: RequestInit = {}) {
  const maxAttempts = path === "/v1/getnum" ? 3 : 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let response: Response;
    try {
      response = await fetch(CORE + path, {
        ...options,
        headers: {
          mapikey: apiKey,
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...options.headers
        }
      });
    } catch (error) {
      console.error("Zenex network request failed:", { path, attempt, message: String(error).slice(0, 180) });
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 350 * attempt));
        continue;
      }
      throw new Error("SMS provider connection failed");
    }

    const raw = await response.text();
    let data: any = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = {}; }
    if (response.ok) return data;

    const providerMessage = String(data?.message || data?.error || data?.detail || "").replace(/[\r\n\t]/g, " ").slice(0, 180);
    console.error("Zenex provider returned an unsuccessful response:", {
      path, status: response.status, attempt, message: providerMessage
    });
    const retryable = response.status === 429 || response.status >= 500;
    if (retryable && attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 450 * attempt));
      continue;
    }
    throw new Error("Zenex HTTP " + response.status + (providerMessage ? ": " + providerMessage : ""));
  }
  throw new Error("SMS provider temporarily unavailable");
}
async function zenexFeed(apiKey: string) {
  const response = await fetch(WEB + "/api/v1/global-broadcast", {
    headers: { mapikey: apiKey }
  });
  if (!response.ok) throw new Error("SMS provider temporarily unavailable");
  return await response.json();
}


async function recordAgentCommission(admin: any, customerId: string, otpEventKey: string) {
  const {data:profile,error:profileError}=await admin.from("profiles").select("agent_id").eq("id",customerId).maybeSingle();
  if(profileError) throw profileError;
  if(!profile?.agent_id) return;
  const {data:settings,error:settingsError}=await admin.from("agent_settings").select("ngn_per_usd,commission_ngn_per_otp").eq("id",1).single();
  if(settingsError) throw settingsError;
  const rate=Number(settings.ngn_per_usd);
  const commissionNgn=Number(settings.commission_ngn_per_otp);
  if(!Number.isFinite(rate)||rate<=0||!Number.isFinite(commissionNgn)||commissionNgn<=0) throw new Error("Agent commission settings are invalid.");
  const amountUsd=Number((commissionNgn/rate).toFixed(10));
  const {error}=await admin.from("agent_commissions").upsert({
    event_key:"agent_otp:"+otpEventKey,
    agent_id:profile.agent_id,
    customer_id:customerId,
    amount_usd:amountUsd,
    otp_event_key:otpEventKey
  },{onConflict:"event_key",ignoreDuplicates:true});
  if(error) throw error;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });

  let input: Record<string, unknown>;
  try { input = await req.json(); }
  catch { return reply(400, { error: "Invalid request" }); }

  const publishableKeys = readKeySet("SUPABASE_PUBLISHABLE_KEYS");
  const secretKeys = readKeySet("SUPABASE_SECRET_KEYS");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = publishableKeys.default || Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) return reply(503, { error: "Backend configuration incomplete" });

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  if (String(input.action || "") === "scheduledOtpPoll") {
    const suppliedSecret = req.headers.get("x-otp-poll-secret") || "";
    if (!suppliedSecret) return reply(401, { error: "Unauthorized" });
    const suppliedHashBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(suppliedSecret));
    const suppliedHash = [...new Uint8Array(suppliedHashBytes)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    const { data: pollConfig, error: pollConfigError } = await admin.from("otp_poll_config")
      .select("secret_hash").eq("id", 1).maybeSingle();
    if (pollConfigError || !pollConfig || suppliedHash !== pollConfig.secret_hash) {
      return reply(401, { error: "Unauthorized" });
    }
    const providerKey = Deno.env.get("ZENEX_API_KEY");
    const mkKey = Deno.env.get("MK_NETWORK_API_KEY");
    const { data: assignments, error: assignmentsError } = await admin.from("assigned_numbers")
      .select("user_id,number,range,created_at,provider,provider_request_id")
      .order("created_at", { ascending: false }).limit(5000);
    if (assignmentsError) throw assignmentsError;
    let recorded = 0;
    let messagesSeen = 0;
    if (providerKey) {
      const providerResult = await zenex("/v1/numsuccess/info", providerKey);
      const messages = Array.isArray(providerResult.data?.otps) ? providerResult.data.otps : [];
      messagesSeen += messages.length;
      for (const message of messages) {
        const otp = String(message.otp || "").trim();
        if (!otp) continue;
        const receivedAt = message.created_at || message.timestamp || message.date;
        if (!receivedAt) continue;
        const numericTimestamp = Number(receivedAt);
        const receivedMs = Number.isFinite(numericTimestamp) && numericTimestamp > 1000000000
          ? (numericTimestamp < 1000000000000 ? numericTimestamp * 1000 : numericTimestamp)
          : Date.parse(String(receivedAt));
        if (!Number.isFinite(receivedMs)) continue;
        const normalized = String(message.number || "").replace(/\D/g, "");
        if (!normalized) continue;
        const owned = (assignments || []).find((assignment: Record<string, unknown>) =>
          (!assignment.provider || assignment.provider === "zenex") &&
          String(assignment.number || "").replace(/\D/g, "") === normalized &&
          new Date(String(assignment.created_at)).getTime() <= receivedMs
        );
        if (!owned) continue;
        const providerId = message.id || message.message_id || message.sms_id;
        const identity = providerId ? String(providerId) : String(receivedAt) + ":" + otp;
        const eventKey = "otp:" + normalized + ":" + identity;
        const { error: rewardError } = await admin.from("wallet_transactions").upsert({
          event_key:eventKey,user_id:owned.user_id,amount:7,reason:"OTP received",number:owned.number
        },{onConflict:"event_key",ignoreDuplicates:true});
        if(rewardError) throw rewardError;
        await recordAgentCommission(admin,String(owned.user_id),eventKey);
        const {error:feedError}=await admin.from("site_activity_feed").upsert({
          event_key:eventKey,event_type:"otp_received",range:owned.range,masked_number:maskPhone(String(owned.number))
        },{onConflict:"event_key",ignoreDuplicates:true});
        if(feedError) console.error("Scheduled Zenex OTP feed insert failed:",feedError);
        recorded++;
      }
    }
    if (mkKey) {
      const mkAssignments = (assignments || []).filter((a: any) => a.provider === "mknetwork" && a.provider_request_id);
      for (let offset = 0; offset < mkAssignments.length; offset += 100) {
        const batch = mkAssignments.slice(offset, offset + 100);
        const response = await mkRequest("/check/status", mkKey, {
          method:"POST",
          body:JSON.stringify({request_ids:batch.map((a: any)=>Number(a.provider_request_id)).filter(Number.isFinite)})
        });
        const data = response.data;
        const records = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [data];
        for (const record of records) {
          const requestId = String(record?.request_id || "");
          const owned = batch.find((a: any)=>String(a.provider_request_id)===requestId);
          if (!owned) continue;
          const messages = Array.isArray(record?.messages) ? record.messages : [record];
          for (const message of messages) {
            const otp = String(message?.otp_code || message?.otp || "").trim();
            const smsId = String(message?.sms_id || message?.id || "");
            if (!otp || !smsId) continue;
            messagesSeen++;
            const eventKey = "otp:" + String(owned.number).replace(/\D/g,"") + ":" + smsId;
            const {error:rewardError}=await admin.from("wallet_transactions").upsert({
              event_key:eventKey,user_id:owned.user_id,amount:7,reason:"OTP received",number:owned.number
            },{onConflict:"event_key",ignoreDuplicates:true});
            if(rewardError) throw rewardError;
            await recordAgentCommission(admin,String(owned.user_id),eventKey);
            const {error:feedError}=await admin.from("site_activity_feed").upsert({
              event_key:eventKey,event_type:"otp_received",range:owned.range,masked_number:maskPhone(String(owned.number))
            },{onConflict:"event_key",ignoreDuplicates:true});
            if(feedError) console.error("Scheduled MK Network OTP feed insert failed:",feedError);
            recorded++;
          }
        }
      }
    }
    return reply(200,{checked:true,messages_seen:messagesSeen,otp_events_recorded:recorded,providers:{zenex:Boolean(providerKey),mknetwork:Boolean(mkKey)}});
  }
  if (String(input.action || "") === "registerTelegramUser") {
    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
    const initData = String(input.init_data || "");
    if (!botToken || !initData || initData.length > 10000) return reply(503, { error: "Telegram registration is not configured." });
    const params = new URLSearchParams(initData);
    const receivedHash = params.get("hash") || "";
    params.delete("hash");
    const entries = [...params.entries()].sort(([a], [b]) => a.localeCompare(b));
    const dataCheckString = entries.map(([key, value]) => key + "=" + value).join("\n");
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode("WebAppData"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const secret = await crypto.subtle.sign("HMAC", key, encoder.encode(botToken));
    const verifyKey = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expected = [...new Uint8Array(await crypto.subtle.sign("HMAC", verifyKey, encoder.encode(dataCheckString)))]
      .map(byte => byte.toString(16).padStart(2, "0")).join("");
    if (!receivedHash || receivedHash.length !== expected.length) return reply(401, { error: "Invalid Telegram signature." });
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ receivedHash.charCodeAt(i);
    if (mismatch !== 0) return reply(401, { error: "Invalid Telegram signature." });
    const authDate = Number(params.get("auth_date") || 0);
    if (!authDate || Math.abs(Date.now() / 1000 - authDate) > 86400) return reply(401, { error: "Telegram session expired. Reopen the Mini App." });
    let telegramUser: Record<string, unknown>;
    try { telegramUser = JSON.parse(params.get("user") || "{}"); }
    catch { return reply(400, { error: "Invalid Telegram user data." }); }
    const telegramId = String(telegramUser.id || "");
    if (!/^\d{1,20}$/.test(telegramId)) return reply(400, { error: "Telegram user ID is missing." });
    const { data, error } = await admin.from("telegram_users").upsert({
      telegram_id: telegramId,
      username: String(telegramUser.username || "").slice(0, 64) || null,
      first_name: String(telegramUser.first_name || "").slice(0, 128) || null,
      last_name: String(telegramUser.last_name || "").slice(0, 128) || null,
      last_seen_at: new Date().toISOString()
    }, { onConflict: "telegram_id" }).select("telegram_id").single();
    if (error) throw error;
    return reply(200, { registered: true, telegram_id: data.telegram_id });
  }

  if (String(input.action || "") === "getTelegramAnnouncements") {
    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN");
    const initData = String(input.init_data || "");
    if (!botToken || !initData || initData.length > 10000) return reply(503, { error: "Telegram access is not configured." });
    const params = new URLSearchParams(initData);
    const receivedHash = params.get("hash") || "";
    params.delete("hash");
    const entries = [...params.entries()].sort(([a], [b]) => a.localeCompare(b));
    const dataCheckString = entries.map(([key, value]) => key + "=" + value).join("\n");
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode("WebAppData"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const secret = await crypto.subtle.sign("HMAC", key, encoder.encode(botToken));
    const verifyKey = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expected = [...new Uint8Array(await crypto.subtle.sign("HMAC", verifyKey, encoder.encode(dataCheckString)))]
      .map(byte => byte.toString(16).padStart(2, "0")).join("");
    if (!receivedHash || receivedHash.length !== expected.length) return reply(401, { error: "Invalid Telegram signature." });
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ receivedHash.charCodeAt(i);
    if (mismatch !== 0) return reply(401, { error: "Invalid Telegram signature." });
    const authDate = Number(params.get("auth_date") || 0);
    if (!authDate || Math.abs(Date.now() / 1000 - authDate) > 86400) return reply(401, { error: "Telegram session expired. Reopen the Mini App." });
    let telegramUser: Record<string, unknown>;
    try { telegramUser = JSON.parse(params.get("user") || "{}"); }
    catch { return reply(400, { error: "Invalid Telegram user data." }); }
    const telegramId = String(telegramUser.id || "");
    if (!/^\d{1,20}$/.test(telegramId)) return reply(400, { error: "Telegram user ID is missing." });
    const { data: registered, error: registeredError } = await admin.from("telegram_users")
      .select("telegram_id").eq("telegram_id", telegramId).maybeSingle();
    if (registeredError) throw registeredError;
    if (!registered) return reply(403, { error: "Open the Mini App again to register your Telegram account." });
    const { data, error } = await admin.from("announcements")
      .select("id,title,message,created_at").eq("active", true)
      .order("created_at", { ascending: false }).limit(30);
    if (error) throw error;
    return reply(200, data || []);
  }

  const authHeader = req.headers.get("Authorization");
  const externalKey = req.headers.get("x-api-key") || "";
  let user: { id: string; email?: string; email_confirmed_at?: string | null } | null = null;
  let isExternalApi = false;
  let developerApiKeyId: string | null = null;

  if (authHeader?.startsWith("Bearer ")) {
    const accessToken = authHeader.slice(7).trim();
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    // Verify the signed JWT using the project's JWKS instead of making an
    // Auth user lookup for every API request.
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(accessToken);
    const claims = claimsData?.claims as Record<string, unknown> | undefined;
    const subject = String(claims?.sub || "");
    if (claimsError || !subject) return reply(401, { error: "Invalid or expired session" });
    user = {
      id: subject,
      email: typeof claims?.email === "string" ? claims.email : undefined,
      email_confirmed_at: null
    };
  } else if (externalKey.startsWith("mleo_live_")) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(externalKey));
    const keyHash = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    const { data: keyRow, error: keyError } = await admin.from("developer_api_keys")
      .select("id,user_id").eq("key_hash", keyHash).is("revoked_at", null).maybeSingle();
    if (keyError || !keyRow) return reply(401, { error: "Invalid or revoked API key" });
    user = { id: keyRow.user_id };
    developerApiKeyId = keyRow.id;
    isExternalApi = true;
    await admin.from("developer_api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", keyRow.id);
  } else {
    return reply(401, { error: "Provide a valid user session or x-api-key header" });
  }

  if (!user && !isExternalApi) return reply(401, { error: "Authentication required" });

  const action = String(input.action || "");
  const requestStartedAt = Date.now();
  const trackedReply = async (status: number, body: unknown) => {
    if (isExternalApi && developerApiKeyId && user) {
      const { error: logError } = await admin.from("developer_api_logs").insert({
        user_id: user.id, key_id: developerApiKeyId, action,
        status_code: status, duration_ms: Math.max(0, Date.now() - requestStartedAt)
      });
      if (logError) console.error("Developer API analytics logging failed:", logError);
    }
    return reply(status, body);
  };
  if (isExternalApi && !["getRanges", "getFeed", "provisionNumber", "getInbox"].includes(action)) {
    return reply(403, { error: "This action is not available through developer API keys" });
  }

  // Developer API keys are rate-limited server-side. Limits are enforced atomically
  // in Postgres so concurrent Edge Function instances cannot bypass them.
  if (isExternalApi && developerApiKeyId) {
    const { data: withinGeneralLimit, error: generalLimitError } = await admin.rpc(
      "consume_developer_api_rate_limit",
      { p_key_id: developerApiKeyId, p_action_group: "all", p_limit: 60 }
    );
    if (generalLimitError) {
      console.error("Developer API rate-limit check failed:", generalLimitError);
      return reply(503, { error: "API protection is temporarily unavailable. Please try again." });
    }
    if (!withinGeneralLimit) {
      return await trackedReply(429, { error: "Rate limit exceeded. Maximum 60 requests per minute.", retry_after: 60 - (new Date().getUTCSeconds()) });
    }
    if (action === "provisionNumber") {
      const { data: withinProvisionLimit, error: provisionLimitError } = await admin.rpc(
        "consume_developer_api_rate_limit",
        { p_key_id: developerApiKeyId, p_action_group: "provision", p_limit: 5 }
      );
      if (provisionLimitError) {
        console.error("Developer API provisioning limit check failed:", provisionLimitError);
        return reply(503, { error: "API protection is temporarily unavailable. Please try again." });
      }
      if (!withinProvisionLimit) {
        return await trackedReply(429, { error: "Number request limit exceeded. Maximum 5 number requests per minute.", retry_after: 60 - (new Date().getUTCSeconds()) });
      }
    }
  }
  const apiKey = Deno.env.get("ZENEX_API_KEY");
  try {

    const email = String(user?.email || "").toLowerCase();
    const { data: adminRecord } = await admin.from("withdrawal_admins")
      .select("email,role").eq("email", email).maybeSingle();
    let emailConfirmedAt: string | null = null;
    if (!isExternalApi && adminRecord && user) {
      const { data: authUserResult, error: authUserError } = await admin.auth.admin.getUserById(user.id);
      if (authUserError) throw authUserError;
      emailConfirmedAt = authUserResult.user?.email_confirmed_at || null;
    }
    const isOwner = Boolean(!isExternalApi && adminRecord?.role === "owner" && emailConfirmedAt);
    const isWithdrawalAdmin = Boolean(!isExternalApi && adminRecord && ["owner", "subadmin"].includes(adminRecord.role) && emailConfirmedAt);


    if (action === "createDeveloperRequest") {
      if (isExternalApi) return reply(403, { error: "User session required" });
      const projectName = String(input.project_name || "").trim().slice(0, 100);
      const website = String(input.website || "").trim().slice(0, 250);
      const useCase = String(input.use_case || "").trim().slice(0, 1500);
      if (projectName.length < 2 || useCase.length < 20) return reply(400, { error: "Enter a project name and at least 20 characters describing your API use." });
      const { data: existing } = await admin.from("developer_api_requests").select("id,status")
        .eq("user_id", user.id).in("status", ["pending", "approved"]).limit(1).maybeSingle();
      if (existing) return reply(409, { error: existing.status === "approved" ? "Your developer access is already approved." : "You already have a request awaiting review." });
      const { data, error } = await admin.from("developer_api_requests")
        .insert({ user_id: user.id, project_name: projectName, website: website || null, use_case: useCase })
        .select("id,project_name,status,created_at").single();
      if (error) throw error;
      return reply(200, data);
    }
    if (action === "getDeveloperApiAnalytics") {
      if (isExternalApi) return reply(403, { error: "User session required" });
      const since = new Date(Date.now() - 30 * 86400000).toISOString();
      const { data: logs, count, error } = await admin.from("developer_api_logs")
        .select("action,status_code,duration_ms,created_at", { count: "exact" })
        .eq("user_id", user.id).gte("created_at", since)
        .order("created_at", { ascending: false }).limit(5000);
      if (error) throw error;
      const rows = logs || [];
      const successful = rows.filter(row => row.status_code >= 200 && row.status_code < 400).length;
      const failed = rows.length - successful;
      const daily = new Map<string, { date: string; requests: number; successful: number; failed: number }>();
      const actions = new Map<string, number>();
      for (const row of rows) {
        const date = String(row.created_at).slice(0, 10);
        const item = daily.get(date) || { date, requests: 0, successful: 0, failed: 0 };
        item.requests++;
        if (row.status_code >= 200 && row.status_code < 400) item.successful++;
        else item.failed++;
        daily.set(date, item);
        actions.set(row.action, (actions.get(row.action) || 0) + 1);
      }
      const durations = rows.map(row => Number(row.duration_ms || 0)).filter(value => value > 0);
      const averageDuration = durations.length ? Math.round(durations.reduce((a,b)=>a+b,0)/durations.length) : 0;
      return reply(200, {
        total_requests: count || 0, successful_requests: successful, failed_requests: failed,
        average_duration_ms: averageDuration, sample_size: rows.length,
        daily: [...daily.values()].sort((a,b)=>a.date.localeCompare(b.date)),
        actions: [...actions.entries()].map(([name,total])=>({name,total})).sort((a,b)=>b.total-a.total)
      });
    }
    if (action === "getDeveloperAccess") {
      if (isExternalApi) return reply(403, { error: "User session required" });
      const [requests, keys] = await Promise.all([
        admin.from("developer_api_requests").select("id,project_name,website,use_case,status,admin_note,created_at,reviewed_at")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
        admin.from("developer_api_keys").select("id,name,key_prefix,created_at,last_used_at,revoked_at")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(20)
      ]);
      if (requests.error) throw requests.error;
      if (keys.error) throw keys.error;
      return reply(200, { requests: requests.data || [], keys: keys.data || [] });
    }
    if (action === "createDeveloperApiKey") {
      if (isExternalApi) return reply(403, { error: "User session required" });
      const name = String(input.name || "My API key").trim().slice(0, 60);
      if (name.length < 2) return reply(400, { error: "Enter a key name with at least 2 characters." });
      const { count, error: countError } = await admin.from("developer_api_keys")
        .select("id", { count: "exact", head: true }).eq("user_id", user.id).is("revoked_at", null);
      if (countError) throw countError;
      if ((count || 0) >= 5) return reply(429, { error: "You can have up to 5 active API keys." });
      const random = new Uint8Array(32);
      crypto.getRandomValues(random);
      const token = "mleo_live_" + [...random].map(byte => byte.toString(16).padStart(2, "0")).join("");
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
      const keyHash = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
      const prefix = token.slice(0, 18) + "…";
      const { data, error } = await admin.from("developer_api_keys")
        .insert({ user_id: user.id, name, key_prefix: prefix, key_hash: keyHash })
        .select("id,name,key_prefix,created_at").single();
      if (error) throw error;
      return reply(200, { key: token, record: data });
    }
    if (action === "revokeDeveloperApiKey") {
      if (isExternalApi) return reply(403, { error: "User session required" });
      const keyId = String(input.key_id || "");
      const { data, error } = await admin.from("developer_api_keys")
        .update({ revoked_at: new Date().toISOString() }).eq("id", keyId).eq("user_id", user.id)
        .is("revoked_at", null).select("id").maybeSingle();
      if (error) throw error;
      if (!data) return reply(404, { error: "Active API key not found." });
      return reply(200, { success: true });
    }
    if (action === "getAdminDeveloperRequests") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const { data: requests, error } = await admin.from("developer_api_requests")
        .select("id,user_id,project_name,website,use_case,status,created_at")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(100);
      if (error) throw error;
      const ids = [...new Set((requests || []).map(row => row.user_id))];
      const { data: profiles, error: profileError } = ids.length
        ? await admin.from("profiles").select("id,full_name,email").in("id", ids)
        : { data: [], error: null };
      if (profileError) throw profileError;
      const profileMap = new Map((profiles || []).map(row => [row.id, row]));
      return reply(200, (requests || []).map(row => ({ ...row, profile: profileMap.get(row.user_id) || null })));
    }
    if (action === "reviewDeveloperRequest") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const requestId = String(input.request_id || "");
      const decision = String(input.decision || "");
      if (!["approved", "rejected"].includes(decision)) return reply(400, { error: "Invalid review decision." });
      const note = String(input.admin_note || "").trim().slice(0, 500);
      const { data, error } = await admin.from("developer_api_requests")
        .update({ status: decision, admin_note: note || null, reviewed_by: user.id, reviewed_at: new Date().toISOString() })
        .eq("id", requestId).eq("status", "pending")
        .select("id,status").maybeSingle();
      if (error) throw error;
      if (!data) return reply(404, { error: "Pending developer request not found." });
      return reply(200, data);
    }
    if (action === "getWithdrawals") {
      const { data, error } = await admin.from("withdrawal_requests")
        .select("id,amount,method,payout_details,status,admin_note,created_at,updated_at,reviewed_at,paid_at")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return reply(200, data || []);
    }
    if (action === "getWithdrawalSettings") {
      const { data, error } = await admin.from("user_withdrawal_settings").select("binance_id").eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      const value = String(data?.binance_id || "");
      return reply(200, { configured: Boolean(value), masked_binance_id: value ? value.slice(0,2) + "••••" + value.slice(-2) : "" });
    }
    if (action === "saveWithdrawalSettings") {
      const binanceId = String(input.binance_id || "").trim(), pin = String(input.pin || "");
      if (binanceId.length < 3 || binanceId.length > 80) return reply(400, { error: "Enter a valid Binance ID." });
      if (!/^[0-9]{4}$/.test(pin)) return reply(400, { error: "Withdrawal PIN must be exactly 4 digits." });
      const { error } = await admin.rpc("save_withdrawal_credentials", { p_user_id: user.id, p_binance_id: binanceId, p_pin: pin });
      if (error) return reply(400, { error: error.message || "Unable to save withdrawal settings." });
      return reply(200, { saved: true, masked_binance_id: binanceId.slice(0,2) + "••••" + binanceId.slice(-2) });
    }
    if (action === "createWithdrawal") {
      const amountUsd = Number(input.amount_usd), pin = String(input.pin || "");
      if (!Number.isFinite(amountUsd) || amountUsd <= 0 || amountUsd > 1000000) return reply(400, { error: "Enter a valid USD withdrawal amount." });
      if (!/^[0-9]{4}$/.test(pin)) return reply(400, { error: "Enter your 4-digit withdrawal PIN." });
      const { data: credentials, error: credentialError } = await admin.rpc("verify_withdrawal_pin", { p_user_id: user.id, p_pin: pin });
      if (credentialError) return reply(400, { error: "Unable to verify withdrawal PIN." });
      const binanceId = credentials?.[0]?.binance_id;
      if (!binanceId) return reply(400, { error: "Set your Binance ID and 4-digit withdrawal PIN before withdrawing." });
      const { data: settings, error: settingsError } = await admin.from("agent_settings").select("ngn_per_usd").eq("id", 1).single();
      if (settingsError) throw settingsError;
      const exchangeRate = Number(settings?.ngn_per_usd || 1200);
      if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) throw new Error("Wallet exchange rate is invalid.");
      const amountNgn = Math.round(Number(amountUsd.toFixed(2)) * exchangeRate);
      if (!Number.isSafeInteger(amountNgn) || amountUsd < 2) return reply(400, { error: "Minimum withdrawal is $2.00 USD." });
      const payoutDetails = { binance_id: binanceId, payout_method: "Binance ID", currency: "USDT", amount_usd: Number(amountUsd.toFixed(2)), exchange_rate: exchangeRate };
      const { data, error } = await admin.rpc("create_withdrawal_request", { p_user_id: user.id, p_amount: amountNgn, p_method: "binance_id", p_payout_details: payoutDetails });
      if (error) return reply(400, { error: error.message || "Unable to create withdrawal request." });
      return reply(200, data);
    }
    if (action === "getAdminWithdrawals") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const { data, error } = await admin.from("withdrawal_requests")
        .select("id,user_id,amount,method,payout_details,status,admin_note,created_at")
        .in("status", ["pending", "approved"])
        .order("created_at", { ascending: true }).limit(100);
      if (error) throw error;
      return reply(200, data || []);
    }
    if (action === "getAdminAnalytics") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const now = new Date();
      const dayStart = new Date(now);
      dayStart.setUTCHours(0, 0, 0, 0);
      const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const [users, telegramUsers, numbers, otpEvents, otpRewardsToday, pendingWithdrawals, approvedWithdrawals, paidWithdrawals, activeAnnouncements, activeTelegramUsers, newProfiles, newTelegramUsers, ordersToday, recentRanges] = await Promise.all([
        admin.from("profiles").select("id", { count: "exact", head: true }),
        admin.from("telegram_users").select("telegram_id", { count: "exact", head: true }),
        admin.from("assigned_numbers").select("id", { count: "exact", head: true }),
        admin.from("wallet_transactions").select("id", { count: "exact", head: true }).eq("reason", "OTP received"),
        admin.from("wallet_transactions").select("amount").eq("reason", "OTP received").gte("created_at", dayStart.toISOString()).limit(5000),
        admin.from("withdrawal_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
        admin.from("withdrawal_requests").select("id", { count: "exact", head: true }).eq("status", "approved"),
        admin.from("withdrawal_requests").select("id", { count: "exact", head: true }).eq("status", "paid"),
        admin.from("announcements").select("id", { count: "exact", head: true }).eq("active", true),
        admin.from("telegram_users").select("telegram_id", { count: "exact", head: true }).gte("last_seen_at", dayAgo.toISOString()),
        admin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", dayStart.toISOString()),
        admin.from("telegram_users").select("telegram_id", { count: "exact", head: true }).gte("first_seen_at", dayStart.toISOString()),
        admin.from("assigned_numbers").select("number,range,created_at").gte("created_at", dayStart.toISOString()).order("created_at", { ascending: false }).limit(1000),
        admin.from("assigned_numbers").select("number,range").order("created_at", { ascending: false }).limit(1000)
      ]);
      const failed = [users, telegramUsers, numbers, otpEvents, otpRewardsToday, pendingWithdrawals, approvedWithdrawals, paidWithdrawals, activeAnnouncements, activeTelegramUsers, newProfiles, newTelegramUsers, ordersToday, recentRanges].find(result => result.error);
      if (failed?.error) throw failed.error;

      const otpRewardAmountToday = (otpRewardsToday.data || []).reduce((sum, row) => sum + Number(row.amount || 0), 0);
      const allRangeOrders = recentRanges.data || [];
      const todayOrders = ordersToday.data || [];
      const relevantNumbers = [...new Set([...allRangeOrders, ...todayOrders].map(row => String(row.number || "")).filter(Boolean))];
      const otpByNumber = new Set<string>();
      if (relevantNumbers.length) {
        const { data: otpRows, error: otpError } = await admin.from("wallet_transactions")
          .select("number").eq("reason", "OTP received").in("number", relevantNumbers).limit(5000);
        if (otpError) throw otpError;
        for (const row of otpRows || []) if (row.number) otpByNumber.add(String(row.number));
      }

      const rangeStats = new Map<string, { orders: number; successful: number }>();
      for (const row of allRangeOrders) {
        const range = String(row.range || "Unknown range");
        const item = rangeStats.get(range) || { orders: 0, successful: 0 };
        item.orders += 1;
        if (otpByNumber.has(String(row.number || ""))) item.successful += 1;
        rangeStats.set(range, item);
      }
      const rangePerformance = [...rangeStats.entries()]
        .map(([range, stats]) => ({ range, ...stats }))
        .sort((a, b) => b.orders - a.orders)
        .slice(0, 5);

      let ordersSuccessToday = 0;
      let ordersFailedToday = 0;
      let ordersPendingToday = 0;
      for (const row of todayOrders) {
        if (otpByNumber.has(String(row.number || ""))) ordersSuccessToday += 1;
        else if (now.getTime() >= new Date(row.created_at).getTime() + 20 * 60 * 1000) ordersFailedToday += 1;
        else ordersPendingToday += 1;
      }

      return reply(200, {
        users: (users.count || 0) + (telegramUsers.count || 0),
        telegram_users: telegramUsers.count || 0,
        assigned_numbers: numbers.count || 0,
        otp_events: otpEvents.count || 0,
        pending_withdrawals: pendingWithdrawals.count || 0,
        approved_withdrawals: approvedWithdrawals.count || 0,
        paid_withdrawals: paidWithdrawals.count || 0,
        active_announcements: activeAnnouncements.count || 0,
        active_telegram_users: activeTelegramUsers.count || 0,
        new_users_today: (newProfiles.count || 0) + (newTelegramUsers.count || 0),
        otp_rewards_today: otpRewardAmountToday,
        orders_today: todayOrders.length,
        orders_success_today: ordersSuccessToday,
        orders_failed_today: ordersFailedToday,
        orders_pending_today: ordersPendingToday,
        range_performance: rangePerformance
      });
    }
    if (action === "reviewWithdrawal") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const requestId = String(input.request_id || "");
      const reviewAction = String(input.review_action || "");
      const note = String(input.admin_note || "").slice(0, 500);
      const { data, error } = await admin.rpc("review_withdrawal_request", {
        p_request_id: requestId, p_action: reviewAction, p_admin_note: note || null
      });
      if (error) return reply(400, { error: error.message || "Unable to update withdrawal." });
      return reply(200, data);
    }
    if (action === "publishAnnouncement") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const title = String(input.title || "").trim().slice(0, 100);
      const message = String(input.message || "").trim().slice(0, 2000);
      if (title.length < 3 || message.length < 3) return reply(400, { error: "Enter a title and message." });
      const { data: announcement, error: announcementError } = await admin.from("announcements")
        .insert({ title, message, active: true }).select("id").single();
      if (announcementError) throw announcementError;
      let notified = 0;
      for (let offset = 0; ; offset += 1000) {
        const { data: profiles, error: profilesError } = await admin.from("profiles")
          .select("id").order("id", { ascending: true }).range(offset, offset + 999);
        if (profilesError) throw profilesError;
        if (!profiles?.length) break;
        const rows = profiles.map(profile => ({
          user_id: profile.id,
          event_key: "announcement:" + announcement.id + ":" + profile.id,
          title,
          message,
          notification_type: "announcement",
          related_id: announcement.id
        }));
        const { error: notificationError } = await admin.from("user_notifications")
          .upsert(rows, { onConflict: "event_key", ignoreDuplicates: true });
        if (notificationError) throw notificationError;
        notified += rows.length;
        if (profiles.length < 1000) break;
      }
      return reply(200, { published: true, notified });
    }
    if (action === "getNotifications") {
      const { data, error } = await admin.from("user_notifications")
        .select("id,title,message,notification_type,read_at,created_at")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return reply(200, data || []);
    }
    if (action === "markNotificationsRead") {
      const { error } = await admin.from("user_notifications")
        .update({ read_at: new Date().toISOString() })
        .eq("user_id", user.id).is("read_at", null);
      if (error) throw error;
      return reply(200, { updated: true });
    }
    if (action === "getAdminUsers") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const query = String(input.query || "").trim().slice(0, 80).replace(/[%_*(),]/g, "");
      let byName = admin.from("profiles")
        .select("id,full_name,email,country_code,created_at")
        .order("created_at", { ascending: false }).limit(query ? 50 : 25);
      let byEmail = admin.from("profiles")
        .select("id,full_name,email,country_code,created_at")
        .order("created_at", { ascending: false }).limit(50);
      if (query) {
        byName = byName.ilike("full_name", "%" + query + "%");
        byEmail = byEmail.ilike("email", "%" + query + "%");
      } else {
        byEmail = byEmail.limit(0);
      }
      const [names, emails] = await Promise.all([byName, byEmail]);
      if (names.error) throw names.error;
      if (emails.error) throw emails.error;
      const merged = new Map<string, Record<string, unknown>>();
      for (const row of [...(names.data || []), ...(emails.data || [])]) merged.set(String(row.id), row);
      const rows = [...merged.values()].sort((a, b) =>
        new Date(String(b.created_at || 0)).getTime() - new Date(String(a.created_at || 0)).getTime()
      ).slice(0, 50);
      return reply(200, rows);
    }
    if (action === "getAdminUserDetails") {
      if (!isWithdrawalAdmin) return reply(403, { error: "Admin access required." });
      const targetId = String(input.user_id || "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetId)) {
        return reply(400, { error: "Invalid user ID." });
      }
      const { data: authResult, error: authError } = await admin.auth.admin.getUserById(targetId);
      if (authError || !authResult?.user) return reply(404, { error: "User not found." });
      const [profile, balanceRows, otpCount, transactions, numbers, withdrawals] = await Promise.all([
        admin.from("profiles").select("id,full_name,email,country_code,created_at").eq("id", targetId).maybeSingle(),
        admin.from("wallet_transactions").select("amount").eq("user_id", targetId).limit(10000),
        admin.from("wallet_transactions").select("id", { count: "exact", head: true }).eq("user_id", targetId).eq("reason", "OTP received"),
        admin.from("wallet_transactions").select("amount,reason,number,created_at").eq("user_id", targetId).order("created_at", { ascending: false }).limit(10),
        admin.from("assigned_numbers").select("number,range,created_at").eq("user_id", targetId).order("created_at", { ascending: false }).limit(20),
        admin.from("withdrawal_requests").select("id,amount,status,method,created_at,updated_at,paid_at").eq("user_id", targetId).order("created_at", { ascending: false }).limit(20)
      ]);
      const failed = [profile, balanceRows, otpCount, transactions, numbers, withdrawals].find(result => result.error);
      if (failed) throw failed.error;
      if (!profile.data) return reply(404, { error: "User not found." });
      const balance = (balanceRows.data || []).reduce((sum, row) => sum + Number(row.amount || 0), 0);
      return reply(200, {
        profile: profile.data, balance,
        auth_status: { banned_until: authResult.user.banned_until || null },
        otp_count: otpCount.count || 0,
        transactions: transactions.data || [],
        assigned_numbers: numbers.data || [],
        withdrawals: withdrawals.data || []
      });
    }
    if (action === "adminResetUserPassword") {
      if (!isWithdrawalAdmin || isExternalApi) return reply(403, { error: "Admin access required." });
      const targetId = String(input.user_id || "");
      const password = String(input.new_password || "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetId)) return reply(400, { error: "Invalid user ID." });
      if (targetId === user.id) return reply(400, { error: "Use your own account settings to change your password." });
      if (password.length < 10 || password.length > 72) return reply(400, { error: "Password must be 10 to 72 characters." });
      const { data: targetResult, error: targetError } = await admin.auth.admin.getUserById(targetId);
      if (targetError || !targetResult?.user) return reply(404, { error: "User not found." });
      const targetEmail = String(targetResult.user.email || "").toLowerCase();
      const { data: protectedAdmin } = await admin.from("withdrawal_admins").select("email").eq("email", targetEmail).maybeSingle();
      if (protectedAdmin) return reply(403, { error: "Admin accounts are protected from user-management actions." });
      const { error } = await admin.auth.admin.updateUserById(targetId, { password });
      if (error) return reply(400, { error: error.message || "Unable to update password." });
      return reply(200, { updated: true });
    }
    if (action === "adminSetUserSuspension") {
      if (!isWithdrawalAdmin || isExternalApi) return reply(403, { error: "Admin access required." });
      const targetId = String(input.user_id || "");
      const suspended = input.suspended === true;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetId)) return reply(400, { error: "Invalid user ID." });
      if (targetId === user.id) return reply(400, { error: "You cannot suspend your own admin account." });
      const { data: targetResult, error: targetError } = await admin.auth.admin.getUserById(targetId);
      if (targetError || !targetResult?.user) return reply(404, { error: "User not found." });
      const targetEmail = String(targetResult.user.email || "").toLowerCase();
      const { data: protectedAdmin } = await admin.from("withdrawal_admins").select("email").eq("email", targetEmail).maybeSingle();
      if (protectedAdmin) return reply(403, { error: "Admin accounts are protected from user-management actions." });
      const { data, error } = await admin.auth.admin.updateUserById(targetId, { ban_duration: suspended ? "876000h" : "none" });
      if (error) return reply(400, { error: error.message || "Unable to update account status." });
      return reply(200, { suspended: Boolean(data?.user?.banned_until && new Date(data.user.banned_until).getTime() > Date.now()) });
    }
    if (action === "getWallet") {
      const [{ data, error }, { data: settings, error: settingsError }] = await Promise.all([
        admin.from("wallet_transactions").select("amount").eq("user_id", user.id),
        admin.from("agent_settings").select("ngn_per_usd").eq("id", 1).single()
      ]);
      if (error) throw error;
      if (settingsError) throw settingsError;
      const balance = (data || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const exchangeRate = Number(settings?.ngn_per_usd || 1200);
      if (!Number.isFinite(exchangeRate) || exchangeRate <= 0) throw new Error("Wallet exchange rate is invalid.");
      return reply(200, { balance, currency: "NGN", exchange_rate: exchangeRate, reward_ngn_per_otp: 7 });
    }
    if (action === "getWalletHistory") {
      // OTP receipt/reward events are not customer-facing wallet history.
      return reply(200, []);
    }
    if (action === "getTopUsers") {
      const { data: transactions, error: transactionError } = await admin
        .from("wallet_transactions").select("user_id").eq("reason", "OTP received");
      if (transactionError) throw transactionError;
      const counts = new Map<string, number>();
      for (const row of transactions || []) counts.set(row.user_id, (counts.get(row.user_id) || 0) + 1);
      if (!counts.size) return reply(200, []);
      const { data: profiles, error: profileError } = await admin
        .from("profiles").select("id,full_name").in("id", [...counts.keys()]);
      if (profileError) throw profileError;
      const rankings = (profiles || []).map(profile => ({
        full_name: profile.full_name,
        otp_count: counts.get(profile.id) || 0
      })).sort((a, b) => b.otp_count - a.otp_count).slice(0, 50);
      return reply(200, rankings);
    }
    if (action === "clearNumberOrders") {
      const clearedAt = new Date().toISOString();
      const { error } = await admin.from("number_tracker_clears").upsert({
        user_id: user.id,
        cleared_at: clearedAt
      }, { onConflict: "user_id" });
      if (error) throw error;
      return reply(200, { cleared: true, cleared_at: clearedAt });
    }
    if (action === "getNumberOrders") {
      const {data:clearState,error:clearError}=await admin.from("number_tracker_clears").select("cleared_at").eq("user_id",user.id).maybeSingle();
      if(clearError) throw clearError;
      let query=admin.from("assigned_numbers").select("id,number,range,created_at,provider,provider_request_id,provider_expires_at").eq("user_id",user.id);
      if(clearState?.cleared_at) query=query.gt("created_at",clearState.cleared_at);
      const {data:orders,error:ordersError}=await query.order("created_at",{ascending:false}).limit(50);
      if(ordersError) throw ordersError;
      if(!orders?.length) return reply(200,[]);
      const successful=new Set<string>();
      const mkOrders=orders.filter((o:any)=>o.provider==="mknetwork"&&o.provider_request_id);
      const zenexOrders=orders.filter((o:any)=>!o.provider||o.provider==="zenex");
      if(mkOrders.length&&Deno.env.get("MK_NETWORK_API_KEY")) {
        const result=await mkRequest("/check/status",Deno.env.get("MK_NETWORK_API_KEY")!,{
          method:"POST",body:JSON.stringify({request_ids:mkOrders.map((o:any)=>Number(o.provider_request_id)).filter(Number.isFinite)})
        });
        const entries=Array.isArray(result.data)?result.data:[result.data];
        for(const entry of entries) {
          const id=String(entry?.request_id||"");
          const order=mkOrders.find((o:any)=>String(o.provider_request_id)===id);
          if(order&&["success","multiple"].includes(String(entry?.status||"").toLowerCase())) successful.add(order.id);
          const msgs=Array.isArray(entry?.messages)?entry.messages:[entry];
          for(const msg of msgs) {
            const otp=String(msg.otp_code||msg.otp||"").trim();
            if(!order||!otp) continue;
            const identity=String(msg.sms_id||msg.id||otp);
            const eventKey="otp:"+String(order.number).replace(/\D/g,"")+":"+identity;
            const {error}=await admin.from("wallet_transactions").upsert({event_key:eventKey,user_id:user.id,amount:7,reason:"OTP received",number:order.number},{onConflict:"event_key",ignoreDuplicates:true});
            if(error) throw error;
            await recordAgentCommission(admin,user.id,eventKey);
          }
        }
      }
      if(zenexOrders.length&&apiKey) {
        const result=await zenex("/v1/numsuccess/info",apiKey);
        const messages=Array.isArray(result.data?.otps)?result.data.otps:[];
        const byNumber=new Map(zenexOrders.map((o:any)=>[String(o.number).replace(/\D/g,""),o]));
        for(const msg of messages) {
          const order=byNumber.get(String(msg.number||"").replace(/\D/g,""));
          const otp=String(msg.otp||"").trim();
          if(!order||!otp) continue;
          successful.add(order.id);
          const identity=String(msg.id||msg.message_id||msg.sms_id||msg.created_at||otp);
          const eventKey="otp:"+String(order.number).replace(/\D/g,"")+":"+identity;
          const {error}=await admin.from("wallet_transactions").upsert({event_key:eventKey,user_id:user.id,amount:7,reason:"OTP received",number:order.number},{onConflict:"event_key",ignoreDuplicates:true});
          if(error) throw error;
          await recordAgentCommission(admin,user.id,eventKey);
        }
      }
      return reply(200,orders.map((order:any)=>{
        const expiry=order.provider_expires_at||new Date(new Date(order.created_at).getTime()+(order.provider==="mknetwork"?15:20)*60000).toISOString();
        const status=successful.has(order.id)?"success":Date.now()>=new Date(expiry).getTime()?"failed":"pending";
        return {...order,expires_at:expiry,status};
      }));
    }
    if (action === "getAssignedNumbers") {
      const { data, error } = await admin.from("assigned_numbers")
        .select("id,number,range,created_at").eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return reply(200, data || []);
    }
    if (action === "getSiteFeed") {
      if (isExternalApi) return reply(403, { error: "User session required" });
      const { data, error } = await admin.from("site_activity_feed")
        .select("id,event_type,range,masked_number,created_at")
        .order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      return reply(200, data || []);
    }
    if (!apiKey) return reply(503, { error: "SMS service setup is incomplete. Please try again later." });

    if (action === "getRanges") {
      const provider = String(input.provider || "all").toLowerCase();
      const disabled = await getDisabledCountries(admin);
      const combined: any[] = [];
      if (provider === "all" || provider === "zenex") {
        const result = await zenex("/v1/active-ranges", apiKey);
        if (!result.success) throw new Error("Zenex ranges unavailable");
        const rows = Array.isArray(result.data?.active_ranges) ? result.data.active_ranges : [];
        for (const item of rows) {
          const range = String(item.range || item.range_id || item.id || "");
          if (range && !disabled.has(countryCodeForRange(range))) combined.push({ ...item, range, provider: "zenex" });
        }
      }
      const mkKey = Deno.env.get("MK_NETWORK_API_KEY");
      if ((provider === "all" || provider === "mknetwork") && mkKey) {
        const response = await mkRequest("/access_list?limit=500", mkKey);
        const rows = mkArray(response);
        const mkItems = response?.data?.items;
        console.info("MK Network range catalogue diagnostic", {
          rootKeys: Object.keys(response || {}),
          dataKeys: response?.data && typeof response.data === "object" && !Array.isArray(response.data) ? Object.keys(response.data) : [],
          itemsType: Array.isArray(mkItems) ? "array" : typeof mkItems,
          itemsCount: Array.isArray(mkItems) ? mkItems.length : null,
          firstItemKeys: Array.isArray(mkItems) && mkItems[0] && typeof mkItems[0] === "object" ? Object.keys(mkItems[0]) : [],
          firstItemSample: Array.isArray(mkItems) ? mkItems[0] || null : mkItems || null,
          rowCount: rows.length,
          firstRowKeys: rows[0] && typeof rows[0] === "object" ? Object.keys(rows[0]) : []
        });
        for (const item of rows) {
          // Only expose MK Network ranges explicitly rated excellent by the provider.
          if (String(item.health || "").trim().toLowerCase() !== "excellent") continue;
          const range = String(item.phone_range || item.range || item.range_id || item.range_code || item.rangeCode || item.number_range || item.prefix || item.code || "");
          if (!range) continue;
          const country = String(item.country_code || item.iso2 || item.countryCode || item.country_iso || item.countryIso || "").toUpperCase();
          const dialCountry = countryCodeForRange(range);
          if (disabled.has(country || dialCountry)) continue;
          const countryName = item.country || item.country_name || item.countryName || country || undefined;
          const platforms = Array.isArray(item.supported_platforms) && item.supported_platforms.length
            ? item.supported_platforms
            : [item.service || item.app || item.service_name || item.application || item.application_name || item.name || item.operator || "Other"];
          for (const platform of platforms) {
            combined.push({ ...item, range, provider: "mknetwork",
              service: String(platform || "Other"),
              country: countryName,
              hits: Number(item.hits || item.uses || item.count || 0) });
          }
        }
      }
      return await trackedReply(200, combined);
    }
    if (action === "getFeed") {
      const result = await zenexFeed(apiKey);
      const root = result && typeof result === "object" ? result : {};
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
      const safeFeed = candidate.map(safeRadarItem).filter(Boolean);
      return await trackedReply(200, safeFeed);
    }
    if (action === "provisionNumber") {
      const range = String(input.range || "");
      const provider = String(input.provider || "zenex").toLowerCase();
      if (!/^[0-9A-Za-z]+$/.test(range)) return await trackedReply(400, { error: "Invalid number range" });
      const countryCode = countryCodeForRange(range);
      if (countryCode) {
        const { data: setting, error } = await admin.from("country_controls").select("enabled,country_name").eq("country_code",countryCode).maybeSingle();
        if (error) throw error;
        if (setting?.enabled === false) return await trackedReply(403,{error:"New numbers from "+(setting.country_name||countryCode)+" are temporarily unavailable."});
      }
      let data: any;
      let requestId: string | null = null;
      let expiresAt: string | null = null;
      if (provider === "mknetwork") {
        const mkKey = Deno.env.get("MK_NETWORK_API_KEY");
        if (!mkKey) return await trackedReply(503,{error:"MK Network is not configured yet."});
        const result = await mkRequest("/getnum/number",mkKey,{method:"POST",body:JSON.stringify({range})});
        data = result.data || {};
        requestId = String(data.request_id || "");
        expiresAt = data.expires_at ? new Date(data.expires_at).toISOString() : new Date(Date.now()+15*60*1000).toISOString();
      } else {
        if (!apiKey) return await trackedReply(503,{error:"Zenex is not configured."});
        const result = await zenex("/v1/getnum",apiKey,{method:"POST",body:JSON.stringify({range,is_national:false,remove_plus:false})});
        if (result.meta?.status !== "success") return await trackedReply(409,{error:"Number unavailable. Please try another range."});
        data = result.data || {};
      }
      const number = String(data.full_number || data.number || "").trim();
      if (!number) return await trackedReply(502,{error:"Provider returned an invalid number"});
      const { data: assigned, error } = await admin.from("assigned_numbers")
        .insert({user_id:user.id,number,range,provider,provider_request_id:requestId,provider_expires_at:expiresAt})
        .select("id").single();
      if (error) return await trackedReply(409,{error:"Number could not be assigned to this account"});
      const {error:feedError}=await admin.from("site_activity_feed").insert({
        event_key:"number-assigned:"+assigned.id,event_type:"number_assigned",range,masked_number:maskPhone(number)
      });
      if(feedError) console.error("Site feed assignment event failed:",feedError);
      return await trackedReply(200,{...data,number,full_number:number,provider,request_id:requestId,expires_at:expiresAt});
    }
    if (action === "getInbox") {
      const number = String(input.number || "").trim();
      const normalized = number.replace(/\D/g,"");
      if (!normalized) return await trackedReply(400,{error:"Phone number is required"});
      const {data:owned,error:ownerError}=await admin.from("assigned_numbers")
        .select("number,range,provider,provider_request_id,provider_expires_at").eq("user_id",user.id).eq("number",number).maybeSingle();
      if(ownerError) throw ownerError;
      if(!owned) return await trackedReply(403,{error:"This number is not assigned to your account"});
      let ownMessages: any[] = [];
      if(String(owned.provider||"zenex")==="mknetwork") {
        const mkKey=Deno.env.get("MK_NETWORK_API_KEY");
        if(!mkKey) return await trackedReply(503,{error:"MK Network is not configured."});
        if(!owned.provider_request_id) return await trackedReply(200,[]);
        const result=await mkRequest("/check/status",mkKey,{method:"POST",body:JSON.stringify({request_ids:[Number(owned.provider_request_id)]})});
        const shapePaths:string[]=[];
        const shapeSeen=new Set<any>();
        const inspectShape=(node:any,path="root",depth=0):void=>{
          if(!node||typeof node!=="object"||depth>5||shapeSeen.has(node)) return;
          shapeSeen.add(node);
          if(Array.isArray(node)){
            shapePaths.push(path+"[]:"+node.length);
            for(let index=0;index<Math.min(node.length,3);index++) inspectShape(node[index],path+"["+index+"]",depth+1);
            return;
          }
          const keys=Object.keys(node);
          shapePaths.push(path+"{"+keys.join(",")+"}");
          for(const key of keys) {
            const value=node[key];
            if(value&&typeof value==="object") inspectShape(value,path+"."+key,depth+1);
            else shapePaths.push(path+"."+key+":"+typeof value);
          }
        };
        inspectShape(result);
        console.info("MK inbox response shape (values hidden)",{rootType:Array.isArray(result)?"array":typeof result,paths:shapePaths.slice(0,100)});
        const expectedRequestId=String(owned.provider_request_id);
        const discovered: Array<{message:any;requestId:string}> = [];
        const visited=new Set<any>();
        const scan=(node:any,inheritedRequestId=expectedRequestId,depth=0):void=>{
          if(!node || typeof node!=="object" || depth>8 || visited.has(node)) return;
          visited.add(node);
          if(Array.isArray(node)) {
            for(const child of node) scan(child,inheritedRequestId,depth+1);
            return;
          }
          const nodeRequestId=String(node.request_id||node.requestId||inheritedRequestId||"");
          const otp=String(node.otp_code||node.otp||node.code||"").trim();
          const body=String(node.full_sms||node.sms||node.message||node.text||node.body||"").trim();
          if(otp||body) discovered.push({message:node,requestId:nodeRequestId});
          for(const value of Object.values(node)) {
            if(value && typeof value==="object") scan(value,nodeRequestId,depth+1);
          }
        };
        scan(result);
        for(const entry of discovered) {
          if(entry.requestId && entry.requestId!==expectedRequestId) continue;
          const msg=entry.message;
          const body=String(msg.full_sms||msg.sms||msg.message||msg.text||msg.body||"").trim();
          const otp=String(msg.otp_code||msg.otp||msg.code||"").trim();
          const smsId=msg.sms_id||msg.message_id||msg.id||"";
          ownMessages.push({id:smsId||expectedRequestId+":"+ownMessages.length,
            sms_id:smsId,number:owned.number,phone:owned.number,otp,
            sms:body,message:body,text:body,body,
            operator:msg.operator||msg.network||"",
            created_at:msg.received_at||msg.created_at||msg.timestamp||msg.date||new Date().toISOString()});
        }
      } else {
        const result=await zenex("/v1/numsuccess/info",apiKey);
        const messages=Array.isArray(result.data?.otps)?result.data.otps:[];
        ownMessages=messages.filter((item:Record<string,unknown>)=>String(item.number||"").replace(/\D/g,"")===normalized);
      }
      for(const message of ownMessages) {
        const otp=String(message.otp||"").trim();
        if(!otp) continue;
        const identity=String(message.sms_id||message.id||message.message_id||message.created_at||otp);
        const eventKey="otp:"+normalized+":"+identity;
        const {error:insertError}=await admin.from("wallet_transactions").upsert({
          event_key:eventKey,user_id:user.id,amount:7,reason:"OTP received",number:owned.number
        },{onConflict:"event_key",ignoreDuplicates:true});
        if(insertError) throw insertError;
        await recordAgentCommission(admin,user.id,eventKey);
        const {error:feedError}=await admin.from("site_activity_feed").upsert({
          event_key:eventKey,event_type:"otp_received",range:owned.range,masked_number:maskPhone(owned.number)
        },{onConflict:"event_key",ignoreDuplicates:true});
        if(feedError) console.error("Site feed OTP event failed:",feedError);
      }
      return await trackedReply(200,ownMessages);
    }
    return await trackedReply(400, { error: "Unknown action" });
  } catch (error) {
    console.error("SMS Hub API error:", error);
    if (isExternalApi) return await trackedReply(503, { error: "Service temporarily unavailable. Please try again." });
    return reply(503, { error: "Service temporarily unavailable. Please try again." });
  }
});
