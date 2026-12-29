// 一汽丰田每日自动签到：重放本机捕获的签到请求
var cap = null;
try { cap = JSON.parse($prefs.valueForKey("ftms_sign_cap") || "null"); } catch (e) {}
if (!cap || !cap.url) {
  $notify("一汽丰田签到", "还没有捕获到签到请求", "先手动签到一次让捕获脚本记录");
  $done();
} else {
  var headers = {};
  var src = cap.headers || {};
  for (var k in src) {
    var lk = k.toLowerCase();
    if (lk === "host" || lk === "content-length" || lk === "accept-encoding") continue;
    headers[k] = src[k];
  }
  var opts = { url: cap.url, method: cap.method || "POST", headers: headers };
  if (cap.body) opts.body = cap.body;
  $task.fetch(opts).then(function (resp) {
    var body = (resp.body || "").slice(0, 300);
    $notify("一汽丰田签到", "状态码 " + resp.statusCode, body);
    $done();
  }, function (err) {
    $notify("一汽丰田签到", "请求失败", String(err && err.error || err));
    $done();
  });
}
