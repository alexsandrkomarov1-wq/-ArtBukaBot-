const MAX_UPLOAD_BYTES = 95 * 1024 * 1024;
const MAX_ARCHIVE_BYTES = 9 * 1024 * 1024 * 1024;
const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CATEGORIES = new Set(["family-portrait","architecture-cities","generations-memory","travel","books-stories","festive-moments","family"]);
function json(data,status=200,headers={}) {
  return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
}
function archiveBinding(env) {
  if(!env.FAMILY_ARCHIVE) throw new Error("Cloudflare R2 family archive binding is not configured");
  return env.FAMILY_ARCHIVE;
}
function familyAllowed(identity,env) {
  const emails=(env.ALLOWED_EMAILS||"").split(",").map(value=>value.trim().toLowerCase()).filter(Boolean);
  if(!emails.length) throw new Error("Family access allowlist is not configured");
  if(!emails.includes(String(identity.email||"").toLowerCase())) throw new Error("Family access denied for this Google account");
}
function safeFilename(value) {
  const name=String(value||"").normalize("NFKC").replace(/[\\/\u0000-\u001f\u007f]/g,"_").trim().slice(0,180);
  return name||"family-file";
}
function parseRange(value,size) {
  if(!value) return null;
  const match=/^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if(!match) return null;
  let start,end;
  if(match[1]==="") {
    const suffix=Number(match[2]);
    if(!Number.isSafeInteger(suffix)||suffix<=0) return null;
    start=Math.max(0,size-suffix); end=size-1;
  } else {
    start=Number(match[1]); end=match[2]===""?size-1:Number(match[2]);
  }
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||start>=size) return null;
  end=Math.min(end,size-1);
  return {offset:start,length:end-start+1};
}
function publicMedia(object) {
  const meta=object.customMetadata||{};
  return {id:meta.id||object.key.split("/").pop(),name:meta.filename||"Файл",title:meta.title||meta.filename||"Файл",category:meta.category||"family",contentType:meta.contentType||object.httpMetadata?.contentType||"application/octet-stream",size:object.size,uploadedBy:meta.uploadedBy||"",capturedAt:meta.capturedAt||null,walkId:meta.walkId||null,createdAt:meta.createdAt||object.uploaded?.toISOString?.()||null,etag:object.etag};
}
function validateWalk(value) {
  if(!value||typeof value!=="object"||Array.isArray(value)) throw new Error("Некорректная запись прогулки.");
  const title=String(value.title||"").trim().slice(0,120);
  if(!title) throw new Error("Укажите название прогулки.");
  const city=String(value.city||"").trim().slice(0,100);
  const description=String(value.description||"").trim().slice(0,4000);
  const date=String(value.date||"").slice(0,32);
  const stops=Array.isArray(value.stops)?value.stops.slice(0,40).map((stop,index)=>({
    id:String(stop.id||index).slice(0,80),
    title:String(stop.title||"").trim().slice(0,120),
    description:String(stop.description||"").trim().slice(0,1200),
    latitude:stop.latitude!==null&&stop.latitude!==undefined&&Number.isFinite(Number(stop.latitude))?Number(stop.latitude):null,
    longitude:stop.longitude!==null&&stop.longitude!==undefined&&Number.isFinite(Number(stop.longitude))?Number(stop.longitude):null,
    mediaIds:Array.isArray(stop.mediaIds)?stop.mediaIds.filter(id=>ID_RE.test(String(id))).slice(0,30):[]
  })): [];
  const mediaIds=Array.isArray(value.mediaIds)?value.mediaIds.filter(id=>ID_RE.test(String(id))).slice(0,100):[];
  return {title,city,description,date,stops,mediaIds};
}
export async function handleFamilyCloud(request,env,url,identity,headers={}) {
  const path=url.pathname;
  if(!path.startsWith("/api/archive/")&&!path.startsWith("/api/walks")) return null;
  familyAllowed(identity,env);
  const bucket=archiveBinding(env);
  if(request.method==="GET"&&path==="/api/archive/items") {
    const options={prefix:"media/",limit:1000,include:["customMetadata"]};
    const cursor=url.searchParams.get("cursor");
    if(cursor) options.cursor=cursor.slice(0,2048);
    const result=await bucket.list(options);
    const category=url.searchParams.get("category")||"";
    const items=result.objects.map(publicMedia).filter(item=>!category||item.category===category).sort((a,b)=>String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
    return json({items,cursor:result.truncated?result.cursor:null,truncated:Boolean(result.truncated)},200,headers);
  }
  if(request.method==="POST"&&path==="/api/archive/upload") {
    const size=Number(request.headers.get("Content-Length")||0);
    const contentType=(request.headers.get("Content-Type")||"application/octet-stream").split(";")[0].trim().toLowerCase();
    if(!Number.isSafeInteger(size)||size<=0||size>MAX_UPLOAD_BYTES) return json({error:"Файл должен быть от 1 байта до 95 МБ."},413,headers);
    if(!(contentType.startsWith("image/")||contentType.startsWith("video/")||contentType.startsWith("audio/"))) return json({error:"Разрешены фотографии, видео и аудио."},415,headers);
    if(!request.body) return json({error:"В запросе нет файла."},400,headers);
    const usage=await bucket.list({prefix:"media/",limit:1000});
    if(usage.truncated) return json({error:"Достигнут предел безопасной проверки объёма архива. Новая загрузка остановлена."},507,headers);
    const usedBytes=usage.objects.reduce((total,item)=>total+item.size,0);
    if(usedBytes+size>MAX_ARCHIVE_BYTES) return json({error:"Лимит семейного облака 9 ГБ достигнут. Файл не загружен; платное расширение не включается."},507,headers);
    const id=crypto.randomUUID();
    const filename=safeFilename(url.searchParams.get("filename"));
    const title=String(url.searchParams.get("title")||filename).trim().slice(0,180)||filename;
    const requestedCategory=String(url.searchParams.get("category")||"family");
    const category=CATEGORIES.has(requestedCategory)?requestedCategory:"family";
    const capturedAt=String(url.searchParams.get("capturedAt")||"").slice(0,40);
    const walkId=String(url.searchParams.get("walkId")||"");
    if(walkId&&!ID_RE.test(walkId)) return json({error:"Некорректный идентификатор прогулки."},400,headers);
    const key="media/"+id;
    const createdAt=new Date().toISOString();
    await bucket.put(key,request.body,{httpMetadata:{contentType,cacheControl:"private, no-store"},customMetadata:{id,filename,title,category,contentType,uploadedBy:identity.email,capturedAt,walkId,createdAt}});
    const saved=await bucket.head(key);
    if(!saved||saved.size!==size) {
      await bucket.delete(key);
      throw new Error("R2 upload read-back size verification failed");
    }
    return json({item:{id,name:filename,title,category,contentType,size,uploadedBy:identity.email,capturedAt:capturedAt||null,walkId:walkId||null,createdAt,etag:saved.etag},verification:"size-and-metadata-readback"},201,headers);
  }
  const contentMatch=/^\/api\/archive\/content\/([0-9a-f-]{36})$/i.exec(path);
  if(request.method==="GET"&&contentMatch) {
    const id=contentMatch[1];
    if(!ID_RE.test(id)) return json({error:"Некорректный идентификатор файла."},400,headers);
    const key="media/"+id;
    const head=await bucket.head(key);
    if(!head) return json({error:"Файл не найден."},404,headers);
    const rangeHeader=request.headers.get("Range");
    let range=parseRange(rangeHeader,head.size);
    const ifRange=request.headers.get("If-Range");
    if(range&&ifRange) {
      const date=Date.parse(ifRange);
      const etagMatches=ifRange===head.httpEtag||ifRange===head.etag;
      const dateMatches=Number.isFinite(date)&&head.uploaded instanceof Date&&head.uploaded.getTime()<=date;
      if(!etagMatches&&!dateMatches) range=null;
    }
    if(rangeHeader&&!range&&(!ifRange||ifRange===head.httpEtag||ifRange===head.etag)) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+head.size,...headers}});
    const object=await bucket.get(key,range?{range}:undefined);
    if(!object) return json({error:"Файл не найден."},404,headers);
    const responseHeaders={"Content-Type":object.httpMetadata?.contentType||head.customMetadata?.contentType||"application/octet-stream","Content-Length":String(range?range.length:head.size),"Accept-Ranges":"bytes","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","ETag":head.httpEtag||head.etag,"Last-Modified":head.uploaded?.toUTCString?.()||"",...headers};
    if(range) responseHeaders["Content-Range"]="bytes "+range.offset+"-"+(range.offset+range.length-1)+"/"+head.size;
    return new Response(object.body,{status:range?206:200,headers:responseHeaders});
  }
  if(request.method==="GET"&&path==="/api/walks") {
    const result=await bucket.list({prefix:"walks/",limit:1000});
    const walks=[];
    for(const entry of result.objects) {
      const object=await bucket.get(entry.key);
      if(!object) continue;
      try { walks.push(await object.json()); } catch(_) {}
    }
    walks.sort((a,b)=>String(b.updatedAt||b.createdAt||"").localeCompare(String(a.updatedAt||a.createdAt||"")));
    return json({walks,truncated:Boolean(result.truncated),cursor:result.truncated?result.cursor:null},200,headers);
  }
  const walkMatch=/^\/api\/walks\/([0-9a-f-]{36})$/i.exec(path);
  if(request.method==="GET"&&walkMatch) {
    const id=walkMatch[1];
    if(!ID_RE.test(id)) return json({error:"Некорректный идентификатор прогулки."},400,headers);
    const object=await bucket.get("walks/"+id+".json");
    if(!object) return json({error:"Прогулка не найдена."},404,headers);
    return new Response(object.body,{headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
  }
  if((request.method==="POST"&&path==="/api/walks")||(request.method==="PUT"&&walkMatch)) {
    let body;
    try { body=await request.json(); } catch(_) { return json({error:"Ожидается JSON прогулки."},400,headers); }
    const id=request.method==="PUT"?walkMatch[1]:crypto.randomUUID();
    if(request.method==="PUT"&&!ID_RE.test(id)) return json({error:"Некорректный идентификатор прогулки."},400,headers);
    const key="walks/"+id+".json";
    const existing=request.method==="PUT"?await bucket.get(key):null;
    if(request.method==="PUT"&&!existing) return json({error:"Прогулка не найдена."},404,headers);
    const prior=existing?await existing.json():{};
    const clean=validateWalk(body);
    const record={id,...clean,createdAt:prior.createdAt||new Date().toISOString(),createdBy:prior.createdBy||identity.email,updatedAt:new Date().toISOString(),updatedBy:identity.email};
    await bucket.put(key,JSON.stringify(record),{httpMetadata:{contentType:"application/json; charset=utf-8",cacheControl:"private, no-store"},customMetadata:{id,kind:"walk",updatedBy:identity.email,updatedAt:record.updatedAt}});
    return json({walk:record},request.method==="POST"?201:200,headers);
  }
  return null;
}
