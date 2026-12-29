// 一汽丰田签到凭证捕获：只存本机 $prefs，不外发
try {
  var url = $request.url || "";
  var path = $request.path || url;
  var meta = [];
  try { meta = JSON.parse($prefs.valueForKey("ftms_meta") || "[]"); } catch (e) { meta = []; }
  meta.push({ t: Date.now(), m: $request.method, p: path.split("?")[0], h: Object.keys($request.headers || {}) });
  if (meta.length > 80) meta = meta.slice(-80);
  $prefs.setValueForKey(JSON.stringify(meta), "ftms_meta");
  if (/sign|check|task|point|integral|score|daily/i.test(path)) {
    var cap = { url: url, method: $request.method, headers: $request.headers, body: $request.body || "" };
    $prefs.setValueForKey(JSON.stringify(cap), "ftms_sign_cap");
    $notify("一汽丰田签到", "已捕获签到请求", path.split("?")[0]);
  }
} catch (e) {}
$done({});
