import { normalise } from '../../lib/skills.js';

export const PROPERTY_DATA = {
  sf:         { propScore:.55, buildCost:95, riskIndex:18, propTypes:['office','mixed'],        note:'High demand, limited supply. Premium grade-A available in SoMa/FiDi.' },
  nyc:        { propScore:.60, buildCost:88, riskIndex:20, propTypes:['office','mixed'],        note:'Strong office market. Hudson Yards & Midtown have available floors.' },
  seattle:    { propScore:.65, buildCost:78, riskIndex:18, propTypes:['office','mixed'],        note:'Bellevue expanding fast. Lower cost than SF with good infrastructure.' },
  austin:     { propScore:.80, buildCost:55, riskIndex:15, propTypes:['office','land','mixed'], note:'One of the fastest-growing tech hubs. Large land plots available N Austin.' },
  toronto:    { propScore:.72, buildCost:62, riskIndex:12, propTypes:['office','mixed'],        note:'Waterfront development zones. Stable regulatory environment.' },
  london:     { propScore:.65, buildCost:82, riskIndex:16, propTypes:['office','mixed'],        note:'Canary Wharf & Old Street (Silicon Roundabout). Post-Brexit land deals.' },
  berlin:     { propScore:.75, buildCost:52, riskIndex:12, propTypes:['office','land','mixed'], note:'Adlershof tech park. Berlin Brandenburg zone has large plots.' },
  amsterdam:  { propScore:.68, buildCost:60, riskIndex:11, propTypes:['office','mixed'],        note:'Zuidas financial district. EU HQ destination.' },
  warsaw:     { propScore:.82, buildCost:32, riskIndex:22, propTypes:['office','land','mixed'], note:'Rapidly growing. Several new office parks under construction.' },
  prague:     { propScore:.78, buildCost:30, riskIndex:14, propTypes:['office','land'],         note:'Central European hub. Lower cost, strong EU access.' },
  kyiv:       { propScore:.50, buildCost:18, riskIndex:75, propTypes:['office'],               note:'⚠️ High geopolitical risk. Significant talent pool but infrastructure disruption.' },
  lisbon:     { propScore:.70, buildCost:38, riskIndex:10, propTypes:['office','land','mixed'], note:'Growing tech hub. Government incentives for foreign investment.' },
  barcelona:  { propScore:.72, buildCost:42, riskIndex:18, propTypes:['office','mixed'],        note:'22@ district is Europe\'s leading tech cluster.' },
  stockholm:  { propScore:.68, buildCost:65, riskIndex:10, propTypes:['office','mixed'],        note:'Kista Science City is the Silicon Valley of Scandinavia.' },
  tallinn:    { propScore:.75, buildCost:28, riskIndex:11, propTypes:['office','land'],         note:'Digital nation. E-residency hub. Low corporate tax.' },
  bangalore:  { propScore:.85, buildCost:15, riskIndex:22, propTypes:['office','land','mixed'], note:'Electronic City & Whitefield tech corridors. Massive capacity at low cost.' },
  hyderabad:  { propScore:.88, buildCost:12, riskIndex:20, propTypes:['office','land','mixed'], note:'HITEC City. Largest available grade-A office space in India.' },
  mumbai:     { propScore:.65, buildCost:18, riskIndex:24, propTypes:['office','mixed'],        note:'BKC financial district. Limited land but strong office stock.' },
  singapore:  { propScore:.62, buildCost:78, riskIndex:8,  propTypes:['office','mixed'],        note:'One-North & Jurong Lake District. Gold standard regulatory environment.' },
  tokyo:      { propScore:.60, buildCost:72, riskIndex:10, propTypes:['office'],               note:'Shibuya, Minato-ku. Limited land, abundant grade-A office.' },
  seoul:      { propScore:.65, buildCost:55, riskIndex:25, propTypes:['office','mixed'],        note:'Gangnam tech cluster. Good infrastructure.' },
  beijing:    { propScore:.70, buildCost:38, riskIndex:45, propTypes:['office','mixed'],        note:'⚠️ Regulatory complexity for foreign firms. Zhongguancun tech zone.' },
  shanghai:   { propScore:.68, buildCost:40, riskIndex:42, propTypes:['office','mixed'],        note:'Pudong & Zhangjiang Hi-Tech Park. Regulatory complexity.' },
  saopaulo:   { propScore:.70, buildCost:22, riskIndex:38, propTypes:['office','mixed'],        note:'Faria Lima corridor. Latin America\'s largest commercial property market.' },
  bogota:     { propScore:.72, buildCost:16, riskIndex:35, propTypes:['office','land'],         note:'El Chico & Salitre zones. Growing foreign investment incentives.' },
  mexico:     { propScore:.74, buildCost:18, riskIndex:36, propTypes:['office','land','mixed'], note:'Santa Fe & Polanco. Nearshoring boom driving demand.' },
  buenosaires:{ propScore:.65, buildCost:12, riskIndex:48, propTypes:['office','mixed'],        note:'⚠️ Currency instability. Puerto Madero has quality office stock at low USD cost.' },
  lagos:      { propScore:.60, buildCost:14, riskIndex:55, propTypes:['office','mixed'],        note:'Victoria Island tech cluster. Infrastructure improving. High risk-reward.' },
  nairobi:    { propScore:.65, buildCost:12, riskIndex:38, propTypes:['office','land'],         note:'Konza Technopolis (under dev). Westlands commercial zone.' },
  cairo:      { propScore:.68, buildCost:10, riskIndex:42, propTypes:['office','land','mixed'], note:'New Administrative Capital. Massive planned development.' },
  capetown:   { propScore:.70, buildCost:22, riskIndex:30, propTypes:['office','mixed'],        note:'Century City & V&A Waterfront. Africa\'s top-rated investment destination.' },
};

function skillScore(region, skills) {
  if (!skills.length) return 0;
  let total = 0, count = 0;
  skills.forEach(s => {
    const norm = normalise(s);
    let val = region.skills[norm];
    if (val === undefined) {
      const key = Object.keys(region.skills).find(k => k.toLowerCase() === norm.toLowerCase());
      val = key ? region.skills[key] : 0.3;
    }
    total += val;
    count++;
  });
  return count > 0 ? Math.round(total / count * 100) : 0;
}

export function scoreLocation(region, skills, headcount, officeType) {
  const prop = PROPERTY_DATA[region.id] || { propScore:.5, buildCost:50, riskIndex:30, propTypes:['office'], note:'' };
  const talentScore = skillScore(region, skills);
  const poolSufficiency = Math.min(100, Math.round(region.pool / headcount * 20));
  const propFit = officeType === 'any' ? 100 : prop.propTypes.includes(officeType) ? 100 : 30;
  const costScore = Math.max(0, 100 - prop.buildCost);
  const safetyScore = 100 - prop.riskIndex;

  const composite = Math.round(
    talentScore * 0.35 +
    poolSufficiency * 0.20 +
    (propFit * prop.propScore * 100) * 0.15 +
    costScore * 0.15 +
    safetyScore * 0.15
  );

  return { talentScore, poolSufficiency, costScore, safetyScore, propFit, composite, prop };
}
