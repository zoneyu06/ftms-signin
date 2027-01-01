// 一汽丰田每日自动签到：重放本机捕获的签到请求，通知显示本次得分与总积分
function cleanHeaders(src) {
  var headers = {};
  src = src || {};
  for (var k in src) {
    var lk = k.toLowerCase();
    if (lk === "host" || lk === "content-length" || lk === "accept-encoding") continue;
    headers[k] = src[k];
  }
  return headers;
}
function optsOf(cap) {
  var opts = { url: cap.url, method: cap.method || "POST", headers: cleanHeaders(cap.headers) };
  if (cap.body) opts.body = cap.body;
  return opts;
}
function findTotal(obj) {
  if (!obj || typeof obj !== "object") return null;
  var keys = ["totalPoints", "totalPoint", "points", "pointBalance", "balance", "FTMSPoints"];
  for (var i = 0; i < keys.length; i++) {
    if (typeof obj[keys[i]] === "number") return obj[keys[i]];
  }
  for (var k in obj) {
    var v = findTotal(obj[k]);
    if (v !== null) return v;
  }
  return null;
}
var cap = null, pcap = null;
try { cap = JSON.parse($prefs.valueForKey("ftms_sign_cap") || "null"); } catch (e) {}
try { pcap = JSON.parse($prefs.valueForKey("ftms_points_cap") || "null"); } catch (e) {}
if (!cap || !cap.url) {
  $notify("一汽丰田签到", "还没有捕获到签到请求", "先手动签到一次让捕获脚本记录");
  $done();
} else {
  $task.fetch(optsOf(cap)).then(function (resp) {
    var gained = null, msg = "";
    try {
      var j = JSON.parse(resp.body || "{}");
      if (j.data && typeof j.data.point === "number") gained = j.data.point;
      else if (j.data && typeof j.data.fawValue === "number") gained = j.data.fawValue;
      msg = j.message || "";
      var already = /已签|重复|already/i.test(msg) || j.success === false;
      var title = already ? "今日已签到" : "签到成功";
      var sub = gained !== null ? ("本次 +" + gained + " 分") : (msg || ("状态码 " + resp.statusCode));
      if (pcap && pcap.url) {
        $task.fetch(optsOf(pcap)).then(function (r2) {
          var total = null;
          try { total = findTotal(JSON.parse(r2.body || "{}")); } catch (e) {}
          $notify("一汽丰田签到", title + " · " + sub, total !== null ? ("总积分 " + total) : "总积分查询无结果");
          $done();
        }, function () {
          $notify("一汽丰田签到", title + " · " + sub, "总积分查询失败");
          $done();
        });
      } else {
        $notify("一汽丰田签到", title + " · " + sub, "打开 App 积分页一次，捕获后即可显示总积分");
        $done();
      }
    } catch (e) {
      $notify("一汽丰田签到", "状态码 " + resp.statusCode, (resp.body || "").slice(0, 300));
      $done();
    }
  }, function (err) {
    $notify("一汽丰田签到", "请求失败", String(err && err.error || err));
    $done();
  });
}
