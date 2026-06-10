// ZIP/city geocoding — local lookup → Zippopotam (US ZIPs) → Nominatim (global)

const ZIP_LOOKUP = {
  // US ZIPs
  '10001':{lat:40.748,lng:-73.997,label:'New York, NY'},
  '10036':{lat:40.759,lng:-73.990,label:'Midtown, NY'},
  '11201':{lat:40.692,lng:-73.990,label:'Brooklyn, NY'},
  '94102':{lat:37.779,lng:-122.419,label:'San Francisco, CA'},
  '94103':{lat:37.772,lng:-122.412,label:'SoMa, SF'},
  '94107':{lat:37.765,lng:-122.395,label:'Mission Bay, SF'},
  '94110':{lat:37.749,lng:-122.415,label:'Mission, SF'},
  '94043':{lat:37.386,lng:-122.084,label:'Mountain View, CA'},
  '94025':{lat:37.453,lng:-122.182,label:'Menlo Park, CA'},
  '94301':{lat:37.442,lng:-122.143,label:'Palo Alto, CA'},
  '95014':{lat:37.319,lng:-122.042,label:'Cupertino, CA'},
  '95054':{lat:37.354,lng:-121.969,label:'Santa Clara, CA'},
  '94086':{lat:37.374,lng:-122.036,label:'Sunnyvale, CA'},
  '95112':{lat:37.338,lng:-121.885,label:'San Jose, CA'},
  '94612':{lat:37.804,lng:-122.271,label:'Oakland, CA'},
  '94702':{lat:37.872,lng:-122.272,label:'Berkeley, CA'},
  '90015':{lat:34.034,lng:-118.268,label:'Downtown LA, CA'},
  '90028':{lat:34.100,lng:-118.326,label:'Hollywood, CA'},
  '90210':{lat:34.090,lng:-118.406,label:'Beverly Hills, CA'},
  '90401':{lat:34.014,lng:-118.497,label:'Santa Monica, CA'},
  '92101':{lat:32.718,lng:-117.162,label:'San Diego, CA'},
  '98101':{lat:47.606,lng:-122.332,label:'Seattle, WA'},
  '98004':{lat:47.614,lng:-122.201,label:'Bellevue, WA'},
  '78701':{lat:30.267,lng:-97.743,label:'Austin, TX'},
  '75201':{lat:32.783,lng:-96.797,label:'Dallas, TX'},
  '77002':{lat:29.756,lng:-95.366,label:'Houston, TX'},
  '02101':{lat:42.358,lng:-71.057,label:'Boston, MA'},
  '02139':{lat:42.365,lng:-71.104,label:'Cambridge, MA'},
  '60601':{lat:41.884,lng:-87.619,label:'Chicago, IL'},
  '80202':{lat:39.752,lng:-104.999,label:'Denver, CO'},
  '80301':{lat:40.039,lng:-105.241,label:'Boulder, CO'},
  '30303':{lat:33.754,lng:-84.386,label:'Atlanta, GA'},
  '33130':{lat:25.762,lng:-80.193,label:'Miami, FL'},
  '20001':{lat:38.912,lng:-77.018,label:'Washington, DC'},
  '27601':{lat:35.779,lng:-78.638,label:'Raleigh, NC'},
  '97201':{lat:45.514,lng:-122.690,label:'Portland, OR'},
  '55401':{lat:44.978,lng:-93.275,label:'Minneapolis, MN'},
  '85001':{lat:33.449,lng:-112.074,label:'Phoenix, AZ'},
  '84101':{lat:40.760,lng:-111.891,label:'Salt Lake City, UT'},
  '15201':{lat:40.467,lng:-79.959,label:'Pittsburgh, PA'},
  '19101':{lat:39.952,lng:-75.165,label:'Philadelphia, PA'},
};

// City name → coords (handles "Austin", "Austin TX", "Austin, TX", etc.)
const CITY_LOOKUP = {
  'san francisco':   {lat:37.779,lng:-122.418,label:'San Francisco, CA'},
  'sf':              {lat:37.779,lng:-122.418,label:'San Francisco, CA'},
  'mountain view':   {lat:37.386,lng:-122.084,label:'Mountain View, CA'},
  'palo alto':       {lat:37.442,lng:-122.143,label:'Palo Alto, CA'},
  'menlo park':      {lat:37.453,lng:-122.182,label:'Menlo Park, CA'},
  'sunnyvale':       {lat:37.374,lng:-122.036,label:'Sunnyvale, CA'},
  'santa clara':     {lat:37.354,lng:-121.969,label:'Santa Clara, CA'},
  'san jose':        {lat:37.338,lng:-121.886,label:'San Jose, CA'},
  'cupertino':       {lat:37.319,lng:-122.042,label:'Cupertino, CA'},
  'redwood city':    {lat:37.485,lng:-122.236,label:'Redwood City, CA'},
  'san mateo':       {lat:37.563,lng:-122.322,label:'San Mateo, CA'},
  'fremont':         {lat:37.548,lng:-121.989,label:'Fremont, CA'},
  'oakland':         {lat:37.804,lng:-122.271,label:'Oakland, CA'},
  'berkeley':        {lat:37.872,lng:-122.272,label:'Berkeley, CA'},
  'los angeles':     {lat:34.052,lng:-118.244,label:'Los Angeles, CA'},
  'la':              {lat:34.052,lng:-118.244,label:'Los Angeles, CA'},
  'santa monica':    {lat:34.019,lng:-118.492,label:'Santa Monica, CA'},
  'culver city':     {lat:34.021,lng:-118.397,label:'Culver City, CA'},
  'el segundo':      {lat:33.919,lng:-118.416,label:'El Segundo, CA'},
  'hawthorne':       {lat:33.919,lng:-118.328,label:'Hawthorne, CA'},
  'san diego':       {lat:32.715,lng:-117.157,label:'San Diego, CA'},
  'irvine':          {lat:33.684,lng:-117.826,label:'Irvine, CA'},
  'new york':        {lat:40.712,lng:-74.006,label:'New York, NY'},
  'new york city':   {lat:40.712,lng:-74.006,label:'New York, NY'},
  'nyc':             {lat:40.712,lng:-74.006,label:'New York, NY'},
  'brooklyn':        {lat:40.678,lng:-73.944,label:'Brooklyn, NY'},
  'manhattan':       {lat:40.758,lng:-73.985,label:'Manhattan, NY'},
  'seattle':         {lat:47.606,lng:-122.332,label:'Seattle, WA'},
  'bellevue':        {lat:47.610,lng:-122.201,label:'Bellevue, WA'},
  'redmond':         {lat:47.674,lng:-122.121,label:'Redmond, WA'},
  'austin':          {lat:30.267,lng:-97.743,label:'Austin, TX'},
  'dallas':          {lat:32.776,lng:-96.797,label:'Dallas, TX'},
  'houston':         {lat:29.760,lng:-95.370,label:'Houston, TX'},
  'boston':          {lat:42.360,lng:-71.059,label:'Boston, MA'},
  'cambridge':       {lat:42.373,lng:-71.119,label:'Cambridge, MA'},
  'chicago':         {lat:41.878,lng:-87.630,label:'Chicago, IL'},
  'denver':          {lat:39.739,lng:-104.984,label:'Denver, CO'},
  'boulder':         {lat:40.015,lng:-105.270,label:'Boulder, CO'},
  'atlanta':         {lat:33.749,lng:-84.388,label:'Atlanta, GA'},
  'miami':           {lat:25.774,lng:-80.194,label:'Miami, FL'},
  'washington':      {lat:38.907,lng:-77.037,label:'Washington, DC'},
  'dc':              {lat:38.907,lng:-77.037,label:'Washington, DC'},
  'raleigh':         {lat:35.779,lng:-78.638,label:'Raleigh, NC'},
  'portland':        {lat:45.523,lng:-122.676,label:'Portland, OR'},
  'minneapolis':     {lat:44.977,lng:-93.265,label:'Minneapolis, MN'},
  'phoenix':         {lat:33.449,lng:-112.074,label:'Phoenix, AZ'},
  'scottsdale':      {lat:33.494,lng:-111.926,label:'Scottsdale, AZ'},
  'tempe':           {lat:33.414,lng:-111.909,label:'Tempe, AZ'},
  'salt lake city':  {lat:40.760,lng:-111.891,label:'Salt Lake City, UT'},
  'slc':             {lat:40.760,lng:-111.891,label:'Salt Lake City, UT'},
  'pittsburgh':      {lat:40.440,lng:-79.996,label:'Pittsburgh, PA'},
  'philadelphia':    {lat:39.952,lng:-75.165,label:'Philadelphia, PA'},
  'philly':          {lat:39.952,lng:-75.165,label:'Philadelphia, PA'},
  'nashville':       {lat:36.162,lng:-86.781,label:'Nashville, TN'},
  'charlotte':       {lat:35.227,lng:-80.843,label:'Charlotte, NC'},
  'toronto':         {lat:43.651,lng:-79.383,label:'Toronto, Canada'},
  'london':          {lat:51.507,lng:-0.128,label:'London, UK'},
  'berlin':          {lat:52.520,lng:13.405,label:'Berlin, Germany'},
  'amsterdam':       {lat:52.370,lng:4.895,label:'Amsterdam, Netherlands'},
  'paris':           {lat:48.857,lng:2.351,label:'Paris, France'},
  'singapore':       {lat:1.352,lng:103.820,label:'Singapore'},
  'sydney':          {lat:-33.869,lng:151.209,label:'Sydney, Australia'},
};

function cityLookup(raw) {
  // Strip state/country suffixes for matching: "Austin, TX" → "austin"
  const cleaned = raw.toLowerCase()
    .replace(/,?\s*(tx|ca|ny|wa|il|ma|co|ga|fl|dc|nc|or|mn|az|ut|pa|tn|oh|mi|nj|va|md|mo|in|wi|nv|id|nm|sc|ky|al|ms|ar|ia|ks|ne|ok|wv|me|nh|vt|ri|de|sd|nd|mt|wy|ak|hi|usa|us|uk|canada|australia|germany|france|netherlands)$/i, '')
    .trim();
  return CITY_LOOKUP[cleaned];
}

export async function geocode(raw) {
  const trimmed = raw.trim();
  const zip = trimmed.replace(/\s+/g, '').toUpperCase();

  // 1. Exact ZIP table match
  const zipMatch = ZIP_LOOKUP[zip] || ZIP_LOOKUP[trimmed];
  if (zipMatch) return zipMatch;

  // 2. City name local lookup (instant, no network)
  const cityMatch = cityLookup(trimmed);
  if (cityMatch) return cityMatch;

  // 3. Zippopotam.us — for any US ZIP not in our table
  if (/^\d{5}$/.test(zip)) {
    try {
      const r = await fetch(`https://api.zippopotam.us/us/${zip}`);
      if (r.ok) {
        const d = await r.json();
        const p = d.places?.[0];
        if (p) return {
          lat: parseFloat(p.latitude),
          lng: parseFloat(p.longitude),
          label: `${p['place name']}, ${p['state abbreviation']}`,
        };
      }
    } catch { /* fall through */ }
  }

  // 4. Nominatim (OpenStreetMap) — handles global postcodes, city names, addresses
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(trimmed)}&format=json&limit=1&addressdetails=0`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (r.ok) {
      const d = await r.json();
      if (d.length) {
        const parts = d[0].display_name.split(',').map(s => s.trim());
        const label = parts.slice(0, 2).join(', ');
        return { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon), label };
      }
    }
  } catch { /* fall through */ }

  throw new Error('Location not found');
}

export function haversineMi(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
