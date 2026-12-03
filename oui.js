// OUI Search — Alfred Script Filter (osascript -l JavaScript, input as argv)
// 1. Looks the prefix up in macOS's own IEEE OUI tables (no network, no key).
// 2. Falls back to api.maclookup.app only when the prefix is not in the local tables.
ObjC.import('Cocoa');

const DB_DIR = '/System/Library/Frameworks/AudioVideoBridging.framework/Versions/A/Resources/';
const API    = 'https://api.maclookup.app/v2/macs/';

function out(items) { return JSON.stringify({ items }); }
function msg(title, subtitle) { return out([{ title, subtitle, valid: false, icon: { path: 'icon.png' } }]); }

function lookupLocal(hex) {
  // oui.plist holds 24-bit MA-L blocks keyed by 6 hex chars; oui36.plist holds 36-bit MA-S blocks keyed by 9.
  const tables = [['oui36.plist', 9, 'MA-S'], ['oui.plist', 6, 'MA-L']];
  for (const [file, len, block] of tables) {
    if (hex.length < len) continue;
    const dict = $.NSDictionary.dictionaryWithContentsOfFile(DB_DIR + file);
    if (dict.isNil()) continue;
    const v = dict.objectForKey(hex.slice(0, len));
    if (!v.isNil()) return { company: v.js, oui: hex.slice(0, len), block, source: 'macOS OUI table' };
  }
  return null;
}

function lookupRemote(hex) {
  const req = $.NSMutableURLRequest.alloc.initWithURLCachePolicyTimeoutInterval($.NSURL.URLWithString(API + hex), 0, 8);
  const resp = Ref(), err = Ref();
  const data = $.NSURLConnection.sendSynchronousRequestReturningResponseError(req, resp, err);
  if (data.isNil()) return { error: 'Could not reach api.maclookup.app' };
  let j;
  try { j = JSON.parse($.NSString.alloc.initWithDataEncoding(data, $.NSUTF8StringEncoding).js); }
  catch (e) { return { error: 'Unexpected reply from api.maclookup.app' }; }
  if (!j.success) return { error: j.error || 'api.maclookup.app returned an error' };
  if (!j.found)   return null;
  return { company: j.company, oui: j.macPrefix, block: j.blockType, country: j.country, source: 'api.maclookup.app' };
}

function run(argv) {
  const hex = (argv[0] || '').replace(/[^0-9a-f]/gi, '').toUpperCase();
  if (hex.length < 6) return msg('Keep typing…', 'Enter at least the first 6 hex digits of a MAC address');

  // Second hex digit of the first octet carries the IEEE flag bits:
  // bit 1 (values 2,6,A,E) = locally administered (randomised / private MAC); bit 0 (odd) = multicast.
  const d = hex[1];
  const local = '26AE'.includes(d);
  const multicast = '13579BDF'.includes(d);

  let r = lookupLocal(hex);
  if (!r && !local) r = lookupRemote(hex);
  if (r && r.error) return msg('Lookup failed', r.error);
  if (!r) {
    if (local) return msg('Randomised / locally administered address', hex.slice(0, 6) + ' is not a vendor OUI (private Wi-Fi address or VM)');
    return msg('No results', hex.slice(0, 6) + ' is not a registered OUI');
  }

  const flags = [r.block, r.country, multicast ? 'multicast' : null, r.source].filter(Boolean).join(' · ');
  return out([{
    uid: r.oui,
    title: r.company,
    subtitle: r.oui + ' · ' + flags,
    arg: r.company,
    text: { copy: r.company, largetype: r.company + '\n' + r.oui },
    mods: {
      cmd: { arg: r.oui, subtitle: 'Copy OUI ' + r.oui },
      alt: { arg: 'https://api.maclookup.app/v2/macs/' + r.oui, subtitle: 'Copy lookup URL' }
    },
    quicklookurl: 'https://maclookup.app/search/result?mac=' + r.oui,
    icon: { path: 'icon.png' }
  }]);
}
