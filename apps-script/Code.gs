// LikesA names: tells the OBS name strip who your newest PUBLIC subscribers are.
// It only reads (YouTube read-only permission) and only sends names.
// Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
function doGet() {
  var cache = CacheService.getScriptCache();
  var text = cache.get('likesa-names');
  if (!text) {
    var out;
    try {
      var me = YouTube.Channels.list('snippet', { mine: true });
      var ch = (me.items || [])[0];
      var r = YouTube.Subscriptions.list('snippet,subscriberSnippet', { myRecentSubscribers: true, maxResults: 20 });
      out = {
        ok: true,
        channel: ch ? ch.snippet.title : '',
        channelId: ch ? ch.id : '',
        subs: (r.items || []).map(function (s) {
          return { name: (s.subscriberSnippet || {}).title || '', at: (s.snippet || {}).publishedAt || '' };
        }).filter(function (s) { return s.name; })
      };
    } catch (e) {
      out = { ok: false, error: String(e) };
    }
    text = JSON.stringify(out);
    if (out.ok) cache.put('likesa-names', text, 50);
  }
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}
