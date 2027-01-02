// 一汽丰田签到凭证捕获：只存本机 $prefs，不外发
try {
  var url = $request.url || "";
  var path = $request.path || url;
  var meta = [];
  try { meta = JSON.parse($prefs.valueForKey("ftms_meta") || "[]"); } catch (e) { meta = []; }
  meta.push({ t: Date.now(), m: $request.method, p: path.split("?")[0], h: Object.keys($request.headers || {}) });
  if (meta.length > 80) meta = meta.slice(-80);
  $prefs.setValueForKey(JSON.stringify(meta), "ftms_meta");
  var cap = { url: url, method: $request.method, headers: $request.headers, body: $request.body || "" };
  if (/sign/i.test(path) && !/signInDate/i.test(path)) {
    var hadSign = !!$prefs.valueForKey("ftms_sign_cap");
    $prefs.setValueForKey(JSON.stringify(cap), "ftms_sign_cap");
    if (!hadSign) $notify("一汽丰田签到", "已捕获签到请求", path.split("?")[0]);
  } else if (/point/i.test(path)) {
    var hadPoints = !!$prefs.valueForKey("ftms_points_cap");
    $prefs.setValueForKey(JSON.stringify(cap), "ftms_points_cap");
    if (!hadPoints) $notify("一汽丰田签到", "已捕获积分查询", "以后签到通知会显示总积分");
  }
} catch (e) {}
$done({});
