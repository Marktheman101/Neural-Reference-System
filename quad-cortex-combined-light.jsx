import { useState } from 'react';
import { Search, Guitar } from 'lucide-react';

// --- Image fetching via Anthropic API ----------------------------------------
const imageCache = new Map();

async function fetchGearImage(query) {
  if (imageCache.has(query)) return imageCache.get(query);

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 200,
        tools: [{ type: "web_search_20250305", name: "web_search" }],
        system: 'You find product photos of guitar gear. Search for the item and return ONLY a JSON object with one key: {"url":"https://..."} containing a direct image URL (jpg/png/webp), or {"url":null} if none found. No markdown, no explanation, nothing else.',
        messages: [{ role: "user", content: `Find a product photo URL for: ${query}` }]
      })
    });

    const data = await res.json();
    // The final answer comes in the last text block (after any tool_use blocks)
    const textBlocks = (data.content ?? []).filter(b => b.type === "text");
    const raw = textBlocks[textBlocks.length - 1]?.text ?? "";
    const clean = raw.replace(/```[\w]*\n?|```/g, "").trim();
    const parsed = JSON.parse(clean);
    const url = typeof parsed?.url === "string" && parsed.url.startsWith("http") ? parsed.url : null;
    imageCache.set(query, url);
    return url;
  } catch {
    imageCache.set(query, null);
    return null;
  }
}

// --- Shared colours ----------------------------------------------------------

const TAB_CONFIG = [
  { id: 'amps',       label: 'Amplifiers',     color: 'bg-red-500' },
  { id: 'cabs',       label: 'Cabs / IRs',     color: 'bg-stone-500' },
  { id: 'drives',     label: 'Drive Pedals',   color: 'bg-yellow-500' },
  { id: 'compressor', label: 'Compressors',    color: 'bg-blue-500' },
  { id: 'reverb',     label: 'Reverb',         color: 'bg-violet-500' },
  { id: 'delay',      label: 'Delay',          color: 'bg-amber-500' },
  { id: 'modulation', label: 'Modulation',     color: 'bg-green-500' },
  { id: 'eq',         label: 'EQ',             color: 'bg-orange-500' },
  { id: 'filter',     label: 'Filter',         color: 'bg-rose-500' },
  { id: 'wah',        label: 'Wah',            color: 'bg-pink-400' },
  { id: 'pitch',      label: 'Pitch',          color: 'bg-cyan-500' },
  { id: 'morph',      label: 'Morph / Glitch', color: 'bg-fuchsia-500' },
  { id: 'synth',      label: 'Synth',          color: 'bg-teal-500' },
  { id: 'utility',    label: 'Utility / Misc', color: 'bg-zinc-400' },
  { id: 'plugins',    label: 'Plugins',        color: 'bg-indigo-500' },
];

// --- Data ---------------------------------------------------------------------

// --- Amp and Drive data ---

const GAIN_CONFIG = {
  clean:  { label: 'Clean',          badgeClass: 'nbadge-comp' },
  low:    { label: 'Low Gain',       badgeClass: 'nbadge-filter' },
  medium: { label: 'Medium Gain',    badgeClass: 'nbadge-mod' },
  high:   { label: 'High Gain',      badgeClass: 'nbadge-delay' },
  vhigh:  { label: 'Very High Gain', badgeClass: 'nbadge-drive' },
};

const GENRE_CONFIG = {
  jazz:    { label: 'Jazz',    badgeClass: 'nbadge-cab' },
  blues:   { label: 'Blues',   badgeClass: 'nbadge-comp' },
  country: { label: 'Country', badgeClass: 'nbadge-mod' },
  rock:    { label: 'Rock',    badgeClass: 'nbadge-delay' },
  indie:   { label: 'Indie',   badgeClass: 'nbadge-reverb' },
  metal:   { label: 'Metal',   badgeClass: 'nbadge-drive' },
  prog:    { label: 'Prog',    badgeClass: 'nbadge-cab' },
  worship: { label: 'Worship', badgeClass: 'nbadge-plugin' },
  ambient: { label: 'Ambient', badgeClass: 'nbadge-reverb' },
};

const TYPE_CONFIG = {
  overdrive:  { label: 'Overdrive',  badgeClass: 'nbadge-mod' },
  distortion: { label: 'Distortion', badgeClass: 'nbadge-drive' },
  fuzz:       { label: 'Fuzz',       badgeClass: 'nbadge-cab' },
  boost:      { label: 'Boost',      badgeClass: 'nbadge-filter' },
};

const amps = [
  // Marshall
  { name: "Brit 2203", realAmp: "Marshall JCM800", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Mid-forward British crunch with a punchy attack. Responds well to pick dynamics. Standard for classic metal and hard rock rhythms. Reference: AC/DC, Slash, Judas Priest." },
  { name: "Brit 2203 87", realAmp: "Marshall JCM800 1987", gain: "high", lows: "warm", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Slightly warmer and darker than later JCM800s. Less top-end bite with more body in the mids. Better for vintage hard rock and clean-to-crunch transitions." },
  { name: "Brit 900 Clean", realAmp: "Marshall JCM900 4100", gain: "clean", lows: "full", mids: "neutral", highs: "bright", genres: ["rock","metal"], sound: "Bright, articulate clean channel with enough headroom for pedal use. More headroom than earlier Marshall cleans." },
  { name: "Brit 900 Lead", realAmp: "Marshall JCM900 4100", gain: "high", lows: "tight", mids: "slightly scooped", highs: "sizzling", genres: ["rock","metal"], sound: "Higher gain and smoother saturation than the JCM800. Slightly scooped mids give it a more modern character. Good for 90s rock and grunge." },
  { name: "Brit Plexi 100 Bright", realAmp: "Marshall Super Lead 100", gain: "low", lows: "full", mids: "prominent", highs: "sparkly", genres: ["rock","blues"], sound: "Classic British tone at low-to-medium gain. The bright channel adds sparkle and note definition. Sounds best pushed hard. Reference: Hendrix, Clapton, Page." },
  { name: "Brit Plexi 100 Normal", realAmp: "Marshall Super Lead 100", gain: "low", lows: "full", mids: "prominent", highs: "warm", genres: ["rock","blues"], sound: "Warmer than the bright channel with more body. Breakup cleans up well with guitar volume roll-off. Organic overdrive character." },
  { name: "Brit Plexi 50 Bright", realAmp: "Marshall Lead 50", gain: "low", lows: "compressed", mids: "prominent", highs: "bright", genres: ["rock","blues"], sound: "50W Plexi breaks up earlier with a slightly compressed feel. Sweeter saturation than the 100W version. Lower headroom is easier to manage in studio settings." },
  { name: "Brit Plexi 50 Normal", realAmp: "Marshall Lead 50", gain: "low", lows: "warm", mids: "smooth", highs: "warm", genres: ["rock","blues"], sound: "Warm, woody tone that saturates early. Good for bluesy crunch at moderate volumes. Slightly more compressed than the bright channel." },
  { name: "Brit TM45 Bright", realAmp: "Marshall JTM 45", gain: "low", lows: "full", mids: "sweet", highs: "bright", genres: ["blues","rock"], sound: "The earliest Marshall circuit, closely derived from the Fender Bassman. Forgiving character with natural breakup. Good for blues and classic rock." },
  { name: "Brit TM45 Normal", realAmp: "Marshall JTM 45", gain: "low", lows: "warm", mids: "round", highs: "smooth", genres: ["blues","rock"], sound: "Warm, round tone with strong pick-attack response. Creamy overdrive at moderate settings. Reference: Clapton's Bluesbreakers album." },
  { name: "Brit UBL Lead", realAmp: "Marshall Silver Jubilee", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Tighter and more focused than the Plexi. Smooth saturation with well-defined low end. Reference: Slash on Appetite for Destruction." },
  { name: "Brit 2555 Clean", realAmp: "Marshall Silver Jubilee 2555", gain: "clean", lows: "full", mids: "neutral", highs: "sparkly", genres: ["rock"], sound: "Sparkly, high-headroom clean channel. Handles gain pedals cleanly without muddying the low end." },
  { name: "Brit 2555 Lead", realAmp: "Marshall Silver Jubilee 2555", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Saturated lead tones with good sustain and note separation. Half-power mode adds compression. Reference: Slash on GNR records." },

  // Mesa Boogie
  { name: "CA Duo Ch3 Modern", realAmp: "Mesa Boogie Dual Rectifier", gain: "vhigh", lows: "massive", mids: "scooped", highs: "sizzling", genres: ["metal"], sound: "Very high gain with a heavily scooped mid, large low end, and aggressive highs. Thick, dense character. Common in nu-metal and modern heavy rock." },
  { name: "CA Duo Ch3 Raw", realAmp: "Mesa Boogie Dual Rectifier", gain: "vhigh", lows: "loose", mids: "neutral", highs: "sizzling", genres: ["metal"], sound: "Less compressed than Modern mode with more harmonic complexity. Looser low end and less processing. Better for doom or stoner rock." },
  { name: "CA Duo Ch3 Vintage", realAmp: "Mesa Boogie Dual Rectifier", gain: "high", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["metal","rock"], sound: "More focused and tighter than Modern mode with better note definition. Slight classic rock character. Reference: Petrucci's earlier Dream Theater work." },
  { name: "CA John's 2C Ch1", realAmp: "Mesa Boogie JP2C", gain: "clean", lows: "full", mids: "neutral", highs: "crystal", genres: ["rock","metal","worship"], sound: "Extremely touch-sensitive clean channel with studio-quality clarity. High dynamic range. Designed by John Petrucci for live and studio use." },
  { name: "CA John's 2C Ch2", realAmp: "Mesa Boogie JP2C", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["metal","prog"], sound: "Tight crunch with complex harmonics and clear note separation. Well-suited for prog metal and technical rhythm work." },
  { name: "CA John's 2C Ch3", realAmp: "Mesa Boogie JP2C", gain: "vhigh", lows: "tight", mids: "neutral", highs: "smooth", genres: ["metal","prog"], sound: "Full-saturation lead channel with long sustain and a smooth top end. Petrucci's main lead tone on modern Dream Theater records." },
  { name: "CA MkCC+", realAmp: "Mesa Boogie Mark IIC+", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["metal"], sound: "Tight, aggressive tone with complex harmonic content. Well-defined low end even at high gain. Reference: Metallica's Master of Puppets." },
  { name: "CA MkIIIRed", realAmp: "Mesa Boogie Mark III Red Stripe", gain: "vhigh", lows: "tight", mids: "prominent", highs: "bright", genres: ["metal","prog"], sound: "More gain and tighter response than the IIC+. Slightly more aggressive midrange. Common in progressive metal." },
  { name: "CA 1Star Clean 100W Normal", realAmp: "Mesa Boogie Lone Star", gain: "clean", lows: "sparkly", mids: "neutral", highs: "bright", genres: ["jazz","country","worship","ambient"], sound: "Fender-influenced American clean with strong pick-attack response. Works well for country, jazz, and ambient styles." },
  { name: "CA 1Star Drive 100W Normal", realAmp: "Mesa Boogie Lone Star", gain: "medium", lows: "warm", mids: "prominent", highs: "smooth", genres: ["blues","rock"], sound: "Warm, singing overdrive with American tonal character. Not a high-gain channel — better suited for blues and classic rock." },
  { name: "CA Tremo Orange", realAmp: "Mesa Boogie Trem-O-Verb", gain: "medium", lows: "warm", mids: "neutral", highs: "warm", genres: ["rock"], sound: "Warmer, more organic Rectifier variant. Vintage-voiced with less gain than the standard Recto. The built-in tremolo circuit is musical and usable." },
  { name: "CA Tremo Red", realAmp: "Mesa Boogie Trem-O-Verb", gain: "high", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["rock","metal"], sound: "More saturated than the Orange channel with a tighter, punchier low end. Better suited for heavier styles within the Trem-O-Verb range." },

  // Diezel
  { name: "D-Cell H4 Ch1", realAmp: "Diezel VH4", gain: "clean", lows: "full", mids: "neutral", highs: "crystal", genres: ["jazz","rock","metal"], sound: "Very clean with wide headroom. Neutral and accurate — well-suited as a pedal platform. Good frequency balance throughout." },
  { name: "D-Cell H4 Ch2", realAmp: "Diezel VH4", gain: "medium", lows: "tight", mids: "neutral", highs: "bright", genres: ["rock","metal"], sound: "Crunchy rhythm channel with a tight, responsive feel. Cleans up noticeably with guitar volume roll-off. Versatile across rock styles." },
  { name: "D-Cell H4 Ch3", realAmp: "Diezel VH4", gain: "high", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["metal"], sound: "High-gain with precise note articulation and a tight low end. Less midrange warmth than Marshall-style amps. Good for modern metal." },
  { name: "D-Cell H4 Ch4", realAmp: "Diezel VH4", gain: "vhigh", lows: "very tight", mids: "scooped", highs: "bright", genres: ["metal","prog"], sound: "Maximum gain channel. Notes stay clearly defined even in low tunings. Common choice for djent and modern progressive metal." },
  { name: "D-Cell Hisbert Ch1", realAmp: "Diezel Herbert", gain: "clean", lows: "full", mids: "warm", highs: "bright", genres: ["rock","metal"], sound: "Slightly warmer clean tone than the VH4. Good headroom with a fuller midrange. Handles pedals well." },
  { name: "D-Cell Hisbert Ch2", realAmp: "Diezel Herbert", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Aggressive crunch with more midrange presence than the VH4. Covers classic rock through metal rhythm tones." },
  { name: "D-Cell Hisbert Ch3", realAmp: "Diezel Herbert", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["metal"], sound: "High-gain with a distinct midrange bark. More aggressive mids than the VH4 Ch3. Forward and punchy." },

  // EVH
  { name: "EV101IIIS Blue 6L6 100W", realAmp: "EVH 5150 III 100S 6L6", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "6L6-driven crunch channel with tight low end and strong pick response. More dynamic and open than the red channel. EVH's interpretation of the brown sound." },
  { name: "EV101IIIS Blue EL34 100W", realAmp: "EVH 5150 IIIS EL34", gain: "high", lows: "tight", mids: "prominent", highs: "growly", genres: ["rock","metal"], sound: "EL34 tubes add more midrange growl and harmonic complexity. British tube character applied to the EVH circuit." },
  { name: "EV101IIIS Red 6L6 100W", realAmp: "EVH 5150 III 100S 6L6", gain: "vhigh", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["metal"], sound: "Maximum gain 6L6 channel. American tightness at high saturation. Less mid-forward than the EL34 version." },
  { name: "EV101IIIS Red EL34 100W", realAmp: "EVH 5150 IIIS EL34", gain: "vhigh", lows: "tight", mids: "neutral", highs: "warm", genres: ["metal"], sound: "Full-throttle gain with EL34 warmth rounding out the top end. Harmonically rich with a distinctive upper-mid snarl." },

  // Peavey
  { name: "PV-505 Lead", realAmp: "Peavey 6505", gain: "vhigh", lows: "very tight", mids: "scooped", highs: "aggressive", genres: ["metal"], sound: "Ultra-tight low end with scooped mids and sharp, aggressive highs. One of the most widely used metal amplifier circuits. Reference: Pantera, Trivium." },
  { name: "PV-505 Rhythm", realAmp: "Peavey 6505", gain: "high", lows: "tight", mids: "slightly scooped", highs: "aggressive", genres: ["metal"], sound: "Slightly less gain than the Lead channel with better note separation. Tighter feel for rhythm work. A standard for modern metal rhythm tones." },

  // Soldano
  { name: "Solo 100 Crunch Bright", realAmp: "Soldano SLO 100", gain: "high", lows: "full", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Hot-rodded Marshall-derived circuit with strong harmonic content and singing sustain. More refined and vocal than a stock Marshall." },
  { name: "Solo 100 Crunch Normal", realAmp: "Soldano SLO 100", gain: "medium", lows: "full", mids: "warm", highs: "smooth", genres: ["blues","rock"], sound: "Warmer SLO crunch with a smoother top end. Thick mids with less bite than the bright channel. Good for bluesy leads and classic rock rhythms." },
  { name: "Solo 100 Lead", realAmp: "Soldano SLO 100", gain: "high", lows: "tight", mids: "neutral", highs: "smooth", genres: ["rock","metal"], sound: "High-gain lead channel with smooth, controllable sustain. Less harsh than comparable high-gain amps. Common in 80s rock lead tones." },

  // Bogner
  { name: "Bogna Uber Clean", realAmp: "Bogner Uberschall Rev. Blue", gain: "clean", lows: "full", mids: "neutral", highs: "bright", genres: ["rock"], sound: "Usable clean channel from a high-gain amplifier. Chimey and clear with reasonable headroom." },
  { name: "Bogna Uber Lead", realAmp: "Bogner Uberschall Rev. Blue", gain: "vhigh", lows: "very tight", mids: "scooped", highs: "bright", genres: ["metal"], sound: "Extremely tight with a large, scooped low end. Less midrange presence than Diezel or Marshall equivalents. Associated with Meshuggah-style djent." },
  { name: "Bogna Vishnu 20th Clean", realAmp: "Bogner Shiva 20th Anniversary", gain: "clean", lows: "full", mids: "neutral", highs: "glassy", genres: ["ambient","worship","rock"], sound: "Boutique clean with British tonal character. Glassy, three-dimensional response. Good for ambient playing and clean passages." },
  { name: "Bogna X Blue", realAmp: "Bogner Ecstasy Blue", gain: "low", lows: "full", mids: "prominent", highs: "bright", genres: ["blues","rock"], sound: "Touch-sensitive crunch with wide dynamic range. Cleans up well with guitar volume. Covers blues and rock styles." },
  { name: "Bogna X100B Ch1", realAmp: "Bogner Ecstasy 100B Ch1", gain: "clean", lows: "full", mids: "neutral", highs: "sparkly", genres: ["jazz","worship","rock"], sound: "Deep, pristine clean with strong note separation. Frequently used in studio work." },
  { name: "Bogna X100B Ch2", realAmp: "Bogner Ecstasy 100B Ch2", gain: "medium", lows: "full", mids: "prominent", highs: "bright", genres: ["blues","rock"], sound: "Blues and rock crunch with high sensitivity to playing dynamics. Midrange-forward with a clear, singing character." },
  { name: "Bogna X100B Ch3", realAmp: "Bogner Ecstasy 100B Ch3", gain: "high", lows: "tight", mids: "neutral", highs: "smooth", genres: ["rock","metal"], sound: "High-gain lead channel with smooth saturation and good sustain. Less aggressive than German-style amps." },

  // Friedman
  { name: "Freeman 100 Clean", realAmp: "Friedman HBE100", gain: "clean", lows: "full", mids: "neutral", highs: "bright", genres: ["rock"], sound: "Hot-rodded Marshall-influenced clean with a chimey character. Good platform for drive pedals." },
  { name: "Freeman 100 Lead", realAmp: "Friedman HBE100", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Friedman's high-gain take on a modified Marshall. More aggressive than a stock Plexi with better low-end control. Common in modern rock." },
  { name: "Freeman 100 Rhythm", realAmp: "Friedman HBE100", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock"], sound: "Hot-rodded Plexi-style crunch with more gain. Tight for rhythm work with a big, open sound." },

  // ENGL
  { name: "ENG Energy", realAmp: "ENGL Powerball Mark I", gain: "vhigh", lows: "tight", mids: "scooped", highs: "bright", genres: ["metal"], sound: "German high-gain with scooped mids and a precise, tight low end. Common in European metal. Accurate and clean without a lot of harmonic warmth." },
  { name: "ENG Marty's", realAmp: "ENGL Inferno Marty Friedman", gain: "high", lows: "tight", mids: "neutral", highs: "smooth", genres: ["metal"], sound: "Marty Friedman's signature model. Vocal, singing lead character focused on melodic sustain. Suited for lead playing and shred." },
  { name: "ENG Rainbow", realAmp: "ENGL Ritchie Blackmore Signature", gain: "medium", lows: "full", mids: "prominent", highs: "warm", genres: ["rock"], sound: "Classic rock-voiced crunch with a darker character than most Marshalls. Reference: Blackmore's Deep Purple and Rainbow tones." },

  // Vox
  { name: "UK C30 Normal", realAmp: "Vox AC30", gain: "low", lows: "warm", mids: "bright", highs: "chimey", genres: ["rock","indie","worship"], sound: "Class A British tone with a distinctive chime in the upper mids and highs. Compresses naturally at higher volumes. Reference: Beatles, Queen, U2, The Edge." },
  { name: "UK C30 TopBoost", realAmp: "Vox AC30", gain: "medium", lows: "warm", mids: "bright", highs: "sizzling", genres: ["rock","indie"], sound: "The Top Boost channel pushes the highs and upper mids via a presence circuit. More aggressive and cutting than the Normal channel. Reference: Brian May." },
  { name: "UK C15 Normal", realAmp: "Vox AC15", gain: "low", lows: "warm", mids: "bright", highs: "chimey", genres: ["rock","indie","worship"], sound: "Lower-wattage AC30 sibling that breaks up earlier. Same Vox chime character but easier to drive in smaller settings." },
  { name: "UK C15 TopBoost", realAmp: "Vox AC15", gain: "medium", lows: "warm", mids: "bright", highs: "sizzling", genres: ["rock","indie"], sound: "AC15 with the Top Boost presence boost. More bite and jangle. Common in indie and alternative rock." },

  // Fender
  { name: "US TWN Normal", realAmp: "Fender Twin Reverb", gain: "clean", lows: "tight", mids: "neutral", highs: "sparkly", genres: ["jazz","country","blues","worship"], sound: "High-headroom American clean with sparkly highs. Stays clean at high volume. Standard for country, jazz, and pedal-dependent rigs." },
  { name: "US TWN Vibrato", realAmp: "Fender Twin Reverb", gain: "clean", lows: "tight", mids: "neutral", highs: "sparkly", genres: ["jazz","country","blues"], sound: "Twin Reverb with the vibrato circuit active. Adds movement and depth to the clean tone. Same tonal character as the Normal channel." },
  { name: "US SPR Normal", realAmp: "Fender Super Reverb '65", gain: "clean", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","country"], sound: "4x10 Fender with a warmer character and slightly earlier breakup than the Twin. Common in blues." },
  { name: "US SPR Vibrato", realAmp: "Fender Super Reverb '65", gain: "clean", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","country"], sound: "Super Reverb with vibrato circuit. Adds dimension to the warm, open clean tone." },
  { name: "US Prince", realAmp: "Fender Blackface Princeton Reverb", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock","indie","worship"], sound: "Low-wattage Fender that breaks up sweetly at achievable volumes. Regarded as a studio recording amp for clean-to-crunch transitions." },
  { name: "US DLX 64 Vintage", realAmp: "Fender Deluxe Reverb '64 Vintage", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock","country"], sound: "Pre-CBS Fender character with warm, responsive breakup. Natural pick-attack dynamics. Vintage tonality without excessive volume requirements." },
  { name: "US DLX 65 Reissue", realAmp: "Fender Deluxe Reverb '65 Reissue", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock","country","worship"], sound: "Blackface Deluxe tone with touch-sensitive crunch at moderate volumes. A standard for studio and small venue work." },
  { name: "US HP Tweed TWN Bright", realAmp: "Fender High Power Tweed Twin 5F8-A", gain: "low", lows: "tight", mids: "bright", highs: "bright", genres: ["blues","rock"], sound: "Pre-blackface Fender with an earlier, rawer breakup character. Brighter and more aggressive than blackface models. Reference: Larry Carlton, SRV." },
  { name: "US HP Tweed TWN Normal", realAmp: "Fender High Power Tweed Twin 5F8-A", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock"], sound: "Warmer tweed channel with sweeter breakup. More vintage American blues character than the bright channel." },
  { name: "US Tweed Basslad Bright", realAmp: "Fender Bassman Tweed", gain: "low", lows: "warm", mids: "bright", highs: "bright", genres: ["blues","rock"], sound: "The circuit that directly inspired the original Marshall designs. Warm breakup with vintage character. Works well for guitar despite the 'bass' name." },
  { name: "US Tweed Basslad Normal", realAmp: "Fender Bassman Tweed", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock"], sound: "Rounder and warmer than the bright channel. Early rock and roll breakup with a full-bodied low end." },

  // Hiwatt
  { name: "Watt D103 Bright", realAmp: "Hiwatt DR103", gain: "clean", lows: "tight", mids: "neutral", highs: "sparkly", genres: ["rock","ambient"], sound: "Very high headroom with clear, articulate response. Stays clean at high volume levels. Reference: David Gilmour's clean tones." },
  { name: "Watt D103 Normal", realAmp: "Hiwatt DR103", gain: "clean", lows: "full", mids: "neutral", highs: "warm", genres: ["rock"], sound: "Warmer Hiwatt channel with the same high headroom. Less bright than the Bright channel but with more body. Reference: The Who's rhythm tones." },

  // Roland
  { name: "Rols Jazz CH120", realAmp: "Roland Jazz Chorus 120", gain: "clean", lows: "tight", mids: "neutral", highs: "crystal", genres: ["jazz","indie","worship","ambient"], sound: "Solid-state clean with a hyper-accurate, uncolored character. The built-in stereo chorus is the most imitated clean chorus sound in guitar. Reference: 80s clean tones." },

  // Matchless
  { name: "Matchmore D30 Ch1", realAmp: "Matchless DC30 Ch1", gain: "clean", lows: "warm", mids: "bright", highs: "chimey", genres: ["indie","worship","ambient","blues"], sound: "Boutique Vox-influenced Class A tone. Very touch-sensitive with a chimey character. Responds noticeably to pick attack dynamics." },
  { name: "Matchmore D30 Ch2", realAmp: "Matchless DC30 Ch2", gain: "medium", lows: "warm", mids: "prominent", highs: "bright", genres: ["rock","indie"], sound: "More gain than Ch1 with richer harmonic content. Retains the AC30 character with added saturation." },
  { name: "Matchmore Jefe", realAmp: "Matchless Chieftain", gain: "clean", lows: "warm", mids: "neutral", highs: "bright", genres: ["indie","worship","blues"], sound: "Fender/Vox hybrid character. Clean headroom with a British chime quality. Versatile across styles." },

  // Victory
  { name: "Victor Squid Ch1", realAmp: "Victory Kraken Ch1", gain: "clean", lows: "tight", mids: "neutral", highs: "bright", genres: ["rock"], sound: "Modern British clean with good definition and pedal response." },
  { name: "Victor Squid Ch2", realAmp: "Victory Kraken Ch2", gain: "high", lows: "tight", mids: "neutral", highs: "bright", genres: ["metal","prog"], sound: "Modern high-gain with British character. Articulate and aggressive. Used in progressive metal." },
  { name: "Victor Mega Squid", realAmp: "Victory Super Kraken", gain: "vhigh", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["metal"], sound: "Maximum-gain Victory model. Strong note definition at high saturation levels. Suited for modern metal." },

  // Boutique / Others
  { name: "Captain 50", realAmp: "Morgan SW50", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock","worship"], sound: "Boutique American-British hybrid with warm, musical breakup. Highly responsive to picking dynamics." },
  { name: "Comet 60", realAmp: "Komet 60", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "Hot-rodded Marshall-style boutique amp. Smooth gain with good note separation." },
  { name: "Corn Vixen", realAmp: "Cornford Hellcat", gain: "high", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "British boutique high-gain with a cutting midrange. Tight and aggressive. Suited for modern rock lead and rhythm." },
  { name: "Crank Rev1", realAmp: "Krank Rev1", gain: "vhigh", lows: "very tight", mids: "scooped", highs: "aggressive", genres: ["metal"], sound: "American high-gain with massive, controlled low end. Very aggressive character. Common in nu-metal and modern heavy rock." },
  { name: "Cravin X100", realAmp: "Carvin X100B Series IV", gain: "high", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["metal","rock"], sound: "Underused 80s high-gain circuit with tight low end and decent note definition. A metal workhorse of the era." },

  // Orange
  { name: "Range Rock", realAmp: "Orange Rocker 30", gain: "medium", lows: "warm", mids: "prominent", highs: "warm", genres: ["rock"], sound: "Orange crunch with thick, chewy mids. Covers classic rock through early stoner rock." },
  { name: "Range Rverb", realAmp: "Orange Rockerverb 100 MK3", gain: "high", lows: "full", mids: "prominent", highs: "warm", genres: ["rock","metal"], sound: "Orange's high-gain flagship. Saturated tone with a strong British midrange character. A modern rock standard." },
  { name: "Range Stormverb", realAmp: "Orange Thunderverb 50", gain: "medium", lows: "full", mids: "prominent", highs: "warm", genres: ["rock"], sound: "Vintage-voiced Orange with a warmer, more organic character than the Rockerverb. Covers classic rock to doom." },

  // Dumble
  { name: "Dumbbell ODS", realAmp: "Dumble Overdrive Special", gain: "medium", lows: "warm", mids: "neutral", highs: "smooth", genres: ["blues","jazz","rock"], sound: "Smooth, complex overdrive circuit with very high sensitivity to pick dynamics. Well-balanced frequency response with a glassy, open quality. Reference: Larry Carlton, Robben Ford." },

  // Tone King
  { name: "TuneRoyal MK2", realAmp: "Tone King Imperial MKII", gain: "low", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","country","worship"], sound: "Boutique American clean with a natural breakup. Built-in attenuator makes it practical for studio use at lower volumes." },
];

const drives = [
  // Overdrives
  { name: "Green 808", realPedal: "Ibanez TS808 Tube Screamer", type: "overdrive", gain: "medium", lows: "tight", mids: "mid-hump", highs: "smooth", sound: "The defining mid-boost overdrive. Cuts low end and adds a pronounced upper-mid hump. Works as a standalone drive or as a boost into a high-gain amp to tighten the low end. Reference: SRV, John Mayer, Trey Anastasio." },
  { name: "Vemural Ray", realPedal: "Vemuram Jan Ray", type: "overdrive", gain: "low", lows: "full", mids: "neutral", highs: "bright", sound: "Highly transparent, amp-like overdrive. Preserves the guitar and amp's natural character with minimal coloring. Very responsive to pick dynamics and guitar volume. Associated with John Mayer's cleaner tones." },
  { name: "Myth Drive", realPedal: "Klon Centaur", type: "overdrive", gain: "low", lows: "full", mids: "neutral", highs: "bright", sound: "Transparent overdrive that maintains full low end — unlike TS-style pedals. Preserves the amp's natural character. Works well as a clean boost or for light breakup. One of the most widely cloned overdrive circuits." },
  { name: "Brit Blues", realPedal: "Marshall BluesBreaker", type: "overdrive", gain: "low", lows: "warm", mids: "neutral", highs: "warm", sound: "Warm, soft-clipping overdrive with a natural attack bloom. Responds well to pick dynamics and guitar volume. Based on the 1962 Marshall BluesBreaker combo amp circuit. Good for vintage bluesy crunch." },
  { name: "Brit Governor", realPedal: "Marshall Guv'nor", type: "distortion", gain: "high", lows: "tight", mids: "prominent", highs: "bright", sound: "British distortion with a mid-forward character and tight low end. More aggressive than the BluesBreaker. A presence boost in the high mids gives it cut. Common in British rock." },
  { name: "Chief OD1", realPedal: "Boss SD-1 Super OverDrive", type: "overdrive", gain: "medium", lows: "tight", mids: "slightly prominent", highs: "bright", sound: "Asymmetric clipping overdrive similar in concept to the TS but slightly brighter and less pronounced in the mid-hump. Very common as a boost for high-gain amps. Tightens the low end well." },
  { name: "Chief BD2", realPedal: "Boss BD-2 Blues Driver", type: "overdrive", gain: "medium", lows: "warm", mids: "slightly prominent", highs: "bright", sound: "Warm asymmetric clipping overdrive. More transparent than TS-style pedals with a slightly bright top end. Reasonable pick-attack response for a Boss circuit." },
  { name: "Obsessive Drive", realPedal: "Fulltone OCD", type: "overdrive", gain: "high", lows: "full", mids: "neutral", highs: "bright", sound: "Wide gain range from clean boost to heavy crunch. JFET clipping gives a more amp-like breakup than diode-clipped circuits. HP/LP modes adjust low-end response for different amp pairings." },
  { name: "No-Bell OD1", realPedal: "Nobels ODR-1", type: "overdrive", gain: "medium", lows: "full", mids: "neutral", highs: "bright", sound: "Natural-sounding overdrive with a stronger bass response than TS-style pedals. Good note separation at higher gain. Widely used in Nashville country sessions." },
  { name: "Red Drive", realPedal: "Keeley Electronics Red Dirt", type: "overdrive", gain: "medium", lows: "warm", mids: "slightly prominent", highs: "bright", sound: "Refined TS-style overdrive with more low-end clarity than the original TS808. Sits between a transparent overdrive and a classic mid-boost. Wide gain range covers light crunch to heavier drive." },
  { name: "Love Drive 11", realPedal: "Lovepedal OD Eleven", type: "overdrive", gain: "medium", lows: "full", mids: "slightly prominent", highs: "bright", sound: "Amp-in-a-box style overdrive with a warm, musical character. Natural tube-amp feel with a responsive dynamic range." },
  { name: "Love TM", realPedal: "Lovepedal JTM", type: "overdrive", gain: "medium", lows: "warm", mids: "prominent", highs: "bright", sound: "JTM-style tone in pedal form. British warmth with a mid-forward character and natural breakup. More musical and dynamic than typical high-gain pedals." },
  { name: "Love Champion", realPedal: "Lovepedal Champ", type: "overdrive", gain: "low", lows: "warm", mids: "neutral", highs: "warm", sound: "Based on the Fender Champ circuit. Warm, natural American breakup with a simple signal path and natural compression." },
  { name: "Love DLX", realPedal: "Lovepedal 5E3 Deluxe", type: "overdrive", gain: "low", lows: "warm", mids: "neutral", highs: "warm", sound: "Fender 5E3 Tweed Deluxe circuit in pedal form. Warm, vintage American breakup with natural sag and harmonic character." },
  { name: "TW Tube Drive", realPedal: "Tube Works Tube Driver", type: "overdrive", gain: "medium", lows: "full", mids: "neutral", highs: "smooth", sound: "Actual tube-driven overdrive with a warm, organic character. Transparent and dynamic. Associated with David Gilmour and Eric Johnson." },

  // Distortions
  { name: "Rodent Drive", realPedal: "ProCo RAT", type: "distortion", gain: "high", lows: "tight", mids: "prominent", highs: "variable", sound: "Versatile distortion with wide gain range. The Filter control is key — rolled back it's brighter and rawer, turned up it cuts highs for a darker, thicker sound. Mid-prominent character gives good note definition." },
  { name: "Chief DS1", realPedal: "Boss DS-1", type: "distortion", gain: "high", lows: "tight", mids: "slightly scooped", highs: "bright", sound: "Bright, slightly fizzy distortion with a tight low end. One of the best-selling distortion pedals ever made. Works for grunge and punk where extra brightness adds edge." },
  { name: "Chief MT", realPedal: "Boss MT-2 Metal Zone", type: "distortion", gain: "vhigh", lows: "tight", mids: "scooped", highs: "aggressive", sound: "Very high gain with a parametric mid-EQ that allows deep mid-scooping. Tight, aggressive character. Popular in 90s metal. Known for extreme tone-shaping and a powerful midrange notch." },
  { name: "Chief HM2", realPedal: "Boss HM-2 Heavy Metal", type: "distortion", gain: "high", lows: "warm", mids: "prominent", highs: "sizzling", sound: "All four knobs at maximum produce the 'chainsaw' sound used in Swedish death metal. At more moderate settings it delivers heavy crunch with a distinct mid-forward presence. Reference: Entombed, Dismember." },
  { name: "OD250", realPedal: "DOD Overdrive Preamp 250", type: "distortion", gain: "medium", lows: "full", mids: "neutral", highs: "warm", sound: "One of the earliest OD/distortion pedals. Simple op-amp circuit with warm, natural distortion and good note clarity. Closely related to the MXR Dist+ circuit." },
  { name: "Freeman BOD", realPedal: "Friedman BE-OD", type: "distortion", gain: "high", lows: "tight", mids: "prominent", highs: "bright", sound: "Captures the Friedman BE-100 amp's gain structure in pedal form. Tight, British-influenced high-gain. Works as a standalone distortion or to push an already-gainy amp." },

  // Fuzz
  { name: "Fuzz Pi", realPedal: "EHX Big Muff Pi (NYC)", type: "fuzz", gain: "high", lows: "warm", mids: "scooped", highs: "bright", sound: "The standard American Big Muff circuit. Heavy sustain with a pronounced mid-scoop and bright top end. Defining fuzz for grunge and alternative rock. Reference: Smashing Pumpkins, Dinosaur Jr." },
  { name: "Soviet Fuzz", realPedal: "EHX Russian Big Muff", type: "fuzz", gain: "high", lows: "full", mids: "scooped", highs: "warm", sound: "The Russian 'green' Big Muff with more low-end weight and a darker, looser character than the American version. Common in stoner rock and shoegaze." },
  { name: "Facial Fuzz", realPedal: "Dunlop Fuzz Face", type: "fuzz", gain: "medium", lows: "warm", mids: "smooth", highs: "warm", sound: "Classic fuzz with a warm, smooth character. Highly responsive to guitar volume — clears up significantly when rolled back. Germanium and silicon variants have slightly different characters. Reference: Hendrix." },
  { name: "MK3 Silicon Fuzz", realPedal: "Sola Sound Tone Bender MkIII", type: "fuzz", gain: "high", lows: "warm", mids: "smooth", highs: "bright", sound: "Silicon Tone Bender with more sustain than the Fuzz Face and a brighter, more cutting character. Presence in the upper mids gives it clarity and cut. Reference: Jimmy Page (early Led Zeppelin), Jeff Beck." },

  // Boosts
  { name: "Exotic", realPedal: "Xotic BB Preamp", type: "boost", gain: "low", lows: "full", mids: "slightly prominent", highs: "bright", sound: "Clean boost with optional light overdrive. Two-band EQ allows wide tonal adjustment. Works as a buffer, boost, or light OD. Wide range from transparent boost to light crunch." },
  { name: "Exotic Z Boost", realPedal: "Xotic RC Booster", type: "boost", gain: "clean", lows: "full", mids: "neutral", highs: "sparkly", sound: "Transparent clean boost with two-band EQ and minimal tonal coloring. Adds volume and presence without significantly altering the amp's character. Often used as an always-on buffer and clean boost." },
  { name: "Rage Booster", realPedal: "Dallas Rangemaster Treble Booster", type: "boost", gain: "low", lows: "tight", mids: "bright", highs: "bright", sound: "Treble booster designed to push an already-overdriving amp. Cuts lows and emphasizes upper mids and highs to add harmonic density and cut. Reference: Tony Iommi, Brian May, Rory Gallagher." },
];

// --- Reference data for Amps, Drives, and Cabs --------------------------------

const AMP_REFERENCE = {
  paramGuide: [
    { param: 'Gain / Preamp Volume', desc: 'Controls how hard the preamp stage is being driven. Low settings give clean headroom; high settings push the preamp into saturation and compression. This is the primary control for the amount of distortion character — distinct from the Master Volume.' },
    { param: 'Master Volume', desc: 'Sets the overall output level after the preamp. A high Gain + low Master gives saturated tone at low volume. A low Gain + high Master gives a cleaner, louder sound with more power amp breakup at the speaker level. Finding the right balance between the two is the key to dialling in an amp.' },
    { param: 'Bass', desc: 'Low-frequency EQ control. Boosting adds warmth and body; cutting tightens the low end and removes mud. Interacts significantly with the Resonance control (when present). On high-gain amps, too much bass causes low-end congestion in the mix.' },
    { param: 'Middle / Mids', desc: 'Mid-frequency presence. Highly amp-dependent — on a Marshall, cutting the mids gives a scooped, modern tone; boosting gives the classic forward, vocal British character. On a Fender, the Mid control is more subtle. Mids are the most important control for cutting through a band mix.' },
    { param: 'Treble', desc: 'High-frequency brightness at the preamp stage. Controls top-end sparkle and the initial bite of pick attack. Works in conjunction with Presence — Treble shapes the preamp signal, Presence shapes the power amp output.' },
    { param: 'Presence', desc: 'A high-frequency resonance control that acts in the power amp stage, not the preamp. Increases the upper harmonic content and perceived clarity without making the tone harsh in the way that boosting Treble can. Essential for cutting through a mix without adding fizz. On many amps, 0 Presence sounds noticeably dull; 10 sounds brittle — 4-7 is usually the sweet spot.' },
    { param: 'Resonance / Depth', desc: 'Low-frequency resonance control in the power amp stage, found on Mesa Boogie and other modern amps. Adds low-end "depth" and bloom — distinct from the Bass EQ control which affects the preamp. Too much Resonance causes a flabby, boomy low end. Works well at 3-6 to add fullness to a tight-sounding amp sim.' },
    { param: 'Bright Switch', desc: 'A fixed high-frequency boost, usually affecting a specific range around 3-5kHz. Designed to compensate for the human ear\'s reduced treble sensitivity at lower listening volumes (the Fletcher-Munson curve). Sounds great at bedroom volumes; can become too harsh at higher volumes or with already bright pickups.' },
    { param: 'Channel Volume / Input Volume', desc: 'On multi-channel amps, sets the level entering that specific channel\'s preamp. Higher input volume drives the preamp harder, increasing saturation at a given Gain setting. Useful for fine-tuning the gain structure independently of the Master Volume.' },
  ],
  tips: [
    'Start with all EQ controls at noon (5 on a 0-10 scale) and adjust from there. Most amp characters emerge from subtle deviations, not extreme settings.',
    'Gain and Master Volume are the most interactive controls. For a live setting, find the Master level that works in the room first, then use Gain to shape the saturation character.',
    'Presence is not Treble. Think of Treble as "brightness of the preamp signal" and Presence as "the liveliness and air of the power amp." Use both together to shape the high-frequency character.',
    'Your guitar\'s volume knob is part of the amp setup. A well-set amp should clean up noticeably when you roll the guitar volume back to 7, and break up naturally when pushed to 10.',
    'On high-gain amps, less Gain usually sounds better on record than it does in isolation. Excessive gain obscures pick attack and note separation. Start at 50-60% gain and only add more if needed.',
    'The Bass control on a high-gain amp matters most for mix clarity. Cut to 30-40% when playing with a bass player — your low end competes directly with the bass guitar around 80-200Hz.',
    'Resonance/Depth on Mesa-style amps adds "throw" to the low end. At 0 it sounds tight and direct; at 10 it blooms and can become muddy. Match Resonance to the room — smaller rooms need less.',
    'The QC\'s amp sims respond to input level from the guitar. Active pickups and boosted signals hit the preamp harder — compensate with the input gain on the QC if your sims are consistently too gainy.',
  ],
};

const DRIVE_REFERENCE = {
  paramGuide: [
    { param: 'Drive / Gain / Distortion', desc: 'Controls the amount of clipping and saturation applied to the signal. Low settings = light, touch-sensitive breakup; high settings = compressed, sustained distortion. On most pedals, the "sweet spot" is in the lower half of the range — excessive gain obscures note definition and articulation.' },
    { param: 'Tone', desc: 'A high-frequency filter, usually a single-knob treble rolloff or boost. Rolling back darkens and warms the sound; increasing brightens and adds cut. The most important control for fitting a drive pedal into a full band mix — a slightly dark setting prevents drive from masking the midrange of vocals and other instruments.' },
    { param: 'Level / Volume / Output', desc: 'Sets the output volume relative to the bypassed signal. Always set Level before adjusting Drive — bypass and engage the pedal at equal volume to accurately judge what the drive is doing. Use Level to boost into the amp for a lead tone, or match unity gain for an always-on tone.' },
    { param: 'Filter (RAT-style)', desc: 'The RAT\'s Filter control works opposite to a typical Tone knob — turning it clockwise cuts treble, making the sound darker and thicker. Fully counter-clockwise is bright and raw; fully clockwise is dark and compressed. The RAT sounds most usable between 9 and 3 o\'clock on the Filter.' },
    { param: 'Blend / Mix', desc: 'Found on parallel-circuit drives. Mixes the dry (unaffected) signal with the wet (driven) signal. Lower blend preserves pick attack and retains bass frequencies that clipping removes. Higher blend gives more saturation and sustain. A Blend around 50-70% is often more natural-sounding than full wet.' },
    { param: 'HP / LP Mode (OCD-style)', desc: 'Switches the clipping structure and low-end response. HP (High Peak) mode has more low-end content and a wider dynamic range — better for high-gain amps. LP (Low Peak) mode tightens the low end and increases compression — better for clean amp platforms and single coils.' },
    { param: 'Bass / Treble (two-band EQ drives)', desc: 'On drives with independent Bass and Treble controls, these work post-clipping (after the gain stage), meaning they shape the distorted signal directly. Cut Bass to tighten the low end in a band mix; boost Treble for cut and presence. These are more surgical than a single Tone knob.' },
    { param: 'Asymmetry / Clipping Mode', desc: 'Some drives offer switch-selectable clipping diodes (silicon vs germanium, symmetrical vs asymmetrical). Silicon clips harder with a more compressed, defined sound. Germanium clips softer with a more open, vintage character. Asymmetric clipping produces stronger odd harmonics, giving a more "amp-like" quality.' },
  ],
  tips: [
    'Set Level to unity gain first (bypassed and engaged volumes match) before judging the drive character. Louder always sounds "better" — volume-matched A/B is the only honest comparison.',
    'Less Drive + more Level almost always sounds better on a recording than cranked Drive. High drive settings compress heavily and can obscure pick attack and note clarity.',
    'TS-style pedals (Green 808, etc.) in front of a high-gain amp are not adding more gain — they are tightening the low end and boosting the midrange going into an already-saturated preamp. Set Drive very low (9 o\'clock) and Level high (2-3 o\'clock) for this use case.',
    'A transparent overdrive (Klon, Jan Ray) in front of a clean amp adds gain while preserving the character of the guitar and amp. An opaque drive (TS, RAT) colors the signal significantly regardless of the amp.',
    'Stacking drives: put the lower-gain pedal first in the chain, into the higher-gain pedal. A light OD into a heavy distortion gives a more complex, layered sound than either pedal alone.',
    'Fuzz pedals are voltage-sensitive and interact with the guitar\'s pickup impedance. Fuzz Face-style pedals in particular change character significantly when placed after a buffered pedal — buffer last in the chain if using fuzz.',
    'The Tone control on a drive is the most mix-critical setting. On record, a drive that sounds great in isolation often needs the Tone rolled back 10-20% to stop it masking other instruments in the 3-5kHz range.',
    'High-gain pedals into a clean amp (Diezel-style "pedal platform") give more note definition and feel than a high-gain amp sim at the same gain level, because the preamp dynamics remain intact.',
  ],
};

const CAB_REFERENCE = {
  paramGuide: [
    { param: 'Cabinet Size', desc: 'Larger cabinets produce more low-end extension and volume. A 4x12 has more bass weight than a 2x12 or 1x12 with the same speakers. Smaller cabs break up sooner and have a tighter, more focused sound. For recording, smaller cabs often sit better in a mix; for live use, larger cabs project further.' },
    { param: 'Open Back vs Closed Back', desc: 'Open-back cabs (Fender, Vox) allow air to move freely behind the speaker, producing a more diffuse, roomy, and airy sound with less low-end punch. Closed-back cabs (Marshall, Mesa) trap the rear wave, giving a tighter, more directional, and more powerful low end. Metal and high-gain styles almost universally use closed-back; jazz, country, and clean styles favor open-back.' },
    { param: 'Speaker Power Handling', desc: 'Lower-wattage speakers (Celestion Greenback at 25W) break up and saturate earlier at lower SPLs, adding their own harmonic coloration. Higher-wattage speakers (G12T-75 at 75W) stay cleaner and tighter. Playing a high-wattage amp through low-wattage speakers accelerates their natural compression and adds musical "sag."' },
    { param: 'Magnet Type (Alnico vs Ceramic)', desc: 'Alnico magnets (Celestion Blue, Gold) produce a warmer, more compressed, and more harmonically complex breakup. Associated with Vox and vintage Fender tones. Ceramic magnets (G12T-75, Vintage 30) are tighter, louder, and more efficient. The choice of magnet type contributes to the overall character of the cab as much as the cabinet dimensions.' },
    { param: 'IR Length', desc: 'In digital cab simulation (IRs), the length of the impulse response determines how much room ambiance and tail is captured. Short IRs (20-50ms) are tight and close-sounding. Long IRs (100-500ms) capture room reflections and sound more natural and spacious. Most professional cab IRs are 200ms, which balances presence with natural room feel.' },
    { param: 'IR Blending', desc: 'Loading two IRs from different cabs or mic positions and blending them produces a more complex, realistic result than a single IR. A common technique: blend a V30 IR (mid-forward, tight) with a Greenback IR (warm, smooth) at 50/50 for a sound neither speaker achieves alone. Adjust the blend ratio to shift the tonal balance.' },
    { param: 'Low Cut on IR/Cab', desc: 'A high-pass filter applied to the cab or IR output. Guitar produces very little energy below 80Hz, and low-frequency content in a cab sim mostly contributes to muddiness rather than fullness. A low cut at 80-100Hz is almost always correct. Go up to 120Hz for cleaner mixes with a bass player.' },
    { param: 'High Cut on IR/Cab', desc: 'A low-pass filter applied to the cab output. Real speakers have natural high-frequency rolloff above 6-8kHz that microphones capture. Digital cab sims can sometimes sound artificially bright or harsh without a high cut. Rolling off above 8-10kHz removes harshness and adds the warmth of a real mic-cab combination.' },
  ],
  tips: [
    'The cabinet matters as much as the amp sim. The same amp through a Greenback 4x12 versus a V30 4x12 sounds like a different amp entirely — treat cab selection as part of the tone-shaping process, not an afterthought.',
    'Always use a low cut (80-100Hz HPF) on your cab/IR. Sub-bass content from guitar is almost entirely inaudible on its own but causes pumping in compressors, muddiness in mixes, and headphone fatigue.',
    'High-cut your IR above 8-10kHz. Real guitar speakers roll off steeply above this range — leaving it open sounds unnatural and adds harshness that will cause ear fatigue.',
    'Open-back cabs respond differently to mic placement than closed-back. Moving the mic toward the edge has less effect on an open-back; the rear-mic technique is unique to open-backs and adds a more "in the room" character.',
    'Blending two different IRs (different cabs, different mic positions) is the most reliable way to get a sound that feels three-dimensional and "real." Use one mid-forward and one warm IR; blend at 40-60%.',
    'When using the QC without an external cab (direct to PA/interface), always use a cab block or IR. Running amp-only without a cab sim produces a harsh, unnatural result — real amps are always heard through a speaker that colors the sound significantly.',
    'Match cab to amp heritage: Marshalls belong with British cabs (Greenbacks or V30s), Mesa Rectifiers with Mesa cabs, Fenders with open-back 1x12 or 2x12. Cross-pairing (Mesa amp + Greenback 4x12) is valid and can give unexpected results — experiment deliberately.',
    'IR libraries (3rd party IRs from ML Sound Lab, Ownhammer, etc.) can be loaded onto the QC. Commercial IRs are usually captured at multiple mic positions and blend ratios — start with the "blended" presets before diving into individual positions.',
  ],
};

// --- Reusable collapsible reference panel ------------------------------------

function ReferencePanel({ paramGuide, tips, title }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ncol" style={{ marginBottom: 16 }}>
      <button className="ncol-btn" onClick={() => setOpen(o => !o)}>
        <span className="nt" style={{ fontSize: 14, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444' }}>{title}</span>
        <span className="nt" style={{ fontSize: 14, color: '#444' }}>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div style={{ padding: '0 16px 16px', borderTop: '1px solid #e5e5e5' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 8, marginTop: 12, marginBottom: 14 }}>
            {paramGuide.map((p, i) => (
              <div key={i} className="nparam">
                <p className="nt" style={{ fontSize: 15, color: '#004d30', letterSpacing: '0.08em', margin: '0 0 5px', textTransform: 'uppercase', opacity: 0.8 }}>{p.param}</p>
                <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', margin: 0, lineHeight: 1.6 }}>{p.desc}</p>
              </div>
            ))}
          </div>
          <p className="nt" style={{ fontSize: 15, color: '#444', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Pro Tips</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {tips.map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div className="ntip-dot" />
                <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', margin: 0, lineHeight: 1.65 }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// --- Cab data ----------------------------------------------------------------

const CAB_SIZE_CONFIG = {
  '1x10': { label: '1x10', badgeClass: 'nbadge-filter' },
  '1x12': { label: '1x12', badgeClass: 'nbadge-reverb' },
  '2x10': { label: '2x10', badgeClass: 'nbadge-comp' },
  '2x12': { label: '2x12', badgeClass: 'nbadge-mod' },
  '4x10': { label: '4x10', badgeClass: 'nbadge-delay' },
  '4x12': { label: '4x12', badgeClass: 'nbadge-amp' },
};

const CAB_SPEAKER_CONFIG = {
  v30:       { label: 'Vintage 30',     badgeClass: 'nbadge-amp' },
  g12t75:    { label: 'G12T-75',        badgeClass: 'nbadge-drive' },
  greenback: { label: 'Greenback',      badgeClass: 'nbadge-filter' },
  blue:      { label: 'Celestion Blue', badgeClass: 'nbadge-comp' },
  jensen:    { label: 'Jensen',         badgeClass: 'nbadge-mod' },
  eminence:  { label: 'Eminence',       badgeClass: 'nbadge-reverb' },
  ev:        { label: 'EV',             badgeClass: 'nbadge-cab' },
  wgs:       { label: 'WGS',            badgeClass: 'nbadge-delay' },
};

const cabs = [
  // Marshall
  { name: "Brit 412A Slant", realCab: "Marshall 1960A (Angled)", size: "4x12", speaker: "v30", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "The angled version of the most iconic 4x12 in history. Celestion Vintage 30s give it a forward, mid-prominent character with a tight, punchy low end. Angles the top two speakers upward for better projection at ear level on stage. The go-to cab for Marshall-driven rock and metal." },
  { name: "Brit 412B Straight", realCab: "Marshall 1960B (Straight)", size: "4x12", speaker: "v30", lows: "full", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "The straight version has slightly more low-end weight and a fuller, rounder tone than the angled 1960A. Both V30 speakers produce that signature mid-forward British character. Preferred by many players for studio use where the full sound can be captured close-mic'd." },
  { name: "Brit 412 Greenback", realCab: "Marshall 1960 w/ G12M Greenbacks", size: "4x12", speaker: "greenback", lows: "warm", mids: "smooth", highs: "warm", genres: ["rock","blues"], sound: "The Greenback-loaded 1960 has a warmer, smoother character than V30-loaded versions. Lower power handling (25W per speaker) means earlier breakup and a more compressed, vintage feel. Preferred for classic rock and blues where a softer top end is desirable. Reference: Led Zeppelin, early Clapton." },
  { name: "Brit 212", realCab: "Marshall 1936 2x12", size: "2x12", speaker: "v30", lows: "tight", mids: "prominent", highs: "bright", genres: ["rock","metal"], sound: "The Marshall 2x12 compact cab. Same V30 character as the 1960 in a more portable format. Slightly less low-end weight than the 4x12 — can sound tighter and more focused in a mix. Good for players who want the Marshall sound without a full stack." },

  // Mesa Boogie
  { name: "CA 412 Traditional", realCab: "Mesa Boogie Traditional Slant 4x12", size: "4x12", speaker: "v30", lows: "tight", mids: "neutral", highs: "bright", genres: ["metal","rock"], sound: "Mesa's answer to the Marshall 4x12, loaded with Celestion V30s. Tighter and more balanced than the Marshall equivalent — less aggressive upper-mid spike. The cab that defined modern metal tone alongside the Dual Rectifier. Lower mid response is slightly scooped compared to the Marshall 1960." },
  { name: "CA 412 OS", realCab: "Mesa Boogie Oversized 4x12", size: "4x12", speaker: "v30", lows: "massive", mids: "neutral", highs: "bright", genres: ["metal"], sound: "The oversized Mesa 4x12 is physically larger, producing a more massive, room-filling low end. Preferred by many metal players for the extra bass extension. Works best with high-gain amps where extra low-end weight is wanted rather than tight punch." },
  { name: "CA 212", realCab: "Mesa Boogie Recto 2x12", size: "2x12", speaker: "v30", lows: "tight", mids: "neutral", highs: "bright", genres: ["metal","rock"], sound: "Compact Mesa 2x12 cab. Same V30 tonal character as the full 4x12 in a more manageable format. Works well for studio and smaller stage use." },
  { name: "CA Thiele 112", realCab: "Mesa Boogie Thiele 1x12", size: "1x12", speaker: "ev", lows: "tight", mids: "neutral", highs: "extended", genres: ["jazz","country","worship","blues"], sound: "A front-ported 1x12 loaded with an EV speaker — highly regarded as a studio workhorse. Extremely flat, accurate, and neutral response. Very little coloration, which makes it a near-FRFR option for hearing what your amp sim actually sounds like. Pairs exceptionally well with clean and fusion tones." },

  // Orange
  { name: "Range 412", realCab: "Orange PPC412", size: "4x12", speaker: "v30", lows: "full", mids: "prominent", highs: "warm", genres: ["rock","metal"], sound: "Orange's 4x12 loaded with Celestion V30s in a distinctly voiced birch-ply cabinet. Slightly warmer top end than a Marshall 1960, with a fuller low-mid response. The cabinet construction gives it a more organic, woody character. Works well across classic rock through modern metal." },
  { name: "Range 212", realCab: "Orange PPC212", size: "2x12", speaker: "v30", lows: "full", mids: "prominent", highs: "warm", genres: ["rock","indie"], sound: "The Orange 2x12 has a similar character to the 4x12 but slightly less low-end extension. Good choice for gigging players wanting Orange character in a lighter package." },

  // Fender
  { name: "US TWN 212", realCab: "Fender Twin Reverb 2x12", size: "2x12", speaker: "jensen", lows: "tight", mids: "neutral", highs: "sparkly", genres: ["jazz","country","blues","worship"], sound: "The Twin Reverb's open-back 2x12 cab loaded with Jensen P12N speakers. Open-back design produces a more diffuse, roomy sound with less low-end punch than a closed-back. The Jensens add vintage American sparkle and brightness. Classic clean platform. Reference: Stevie Ray Vaughan, country session players." },
  { name: "US Basslad 410", realCab: "Fender Bassman 4x10", size: "4x10", speaker: "jensen", lows: "warm", mids: "bright", highs: "sparkly", genres: ["blues","country","rock"], sound: "Open-back 4x10 with Jensen P10R speakers. The Bassman cab produces a warm, early-breakup character that influenced both guitar and bass amplification. Individual 10\" speakers give a quick, snappy attack and a slightly more forward midrange than 12\" speakers. Reference: SRV, Keith Richards." },
  { name: "US DLX 112", realCab: "Fender Deluxe Reverb 1x12", size: "1x12", speaker: "jensen", lows: "warm", mids: "neutral", highs: "warm", genres: ["blues","rock","country","worship"], sound: "The Deluxe Reverb's open-back 1x12 loaded with a Jensen C12N. Small cabinet with a warm, intimate tone. Breakup happens at achievable volumes. Captures the studio-recording magic of the Deluxe Reverb — notes feel immediate and present." },
  { name: "US Prince 110", realCab: "Fender Princeton 1x10", size: "1x10", speaker: "jensen", lows: "warm", mids: "bright", highs: "warm", genres: ["blues","indie","worship"], sound: "Small open-back 1x10 Jensen cab from the Princeton. The smaller speaker gives a slightly more forward, punchy midrange. Very directional and immediate-sounding. Records beautifully up close with a dynamic microphone." },

  // Vox
  { name: "UK C30 212", realCab: "Vox AC30 2x12", size: "2x12", speaker: "blue", lows: "warm", mids: "bright", highs: "chimey", genres: ["rock","indie","worship"], sound: "The AC30's open-back 2x12 loaded with Celestion Alnico Blues. The Alnico magnet structure gives a warmer, more compressed character than ceramic speakers. The 'chimey' high-end is a signature of the Blue speaker. Smooth breakup that cleans up with volume rolloff. Reference: The Edge, Brian May, Queen." },
  { name: "UK C15 112", realCab: "Vox AC15 1x12", size: "1x12", speaker: "blue", lows: "warm", mids: "bright", highs: "chimey", genres: ["indie","worship","rock"], sound: "AC15's open-back 1x12 with a Celestion Blue. Same chime character as the AC30 in a smaller, more focused package. The single 15W Blue speaker saturates earlier, giving a sweeter, more compressed quality at lower volumes. Studio-friendly." },

  // Diezel
  { name: "D-Cell 412", realCab: "Diezel 4x12", size: "4x12", speaker: "v30", lows: "tight", mids: "neutral", highs: "bright", genres: ["metal","prog"], sound: "Diezel's proprietary 4x12, purpose-built for high-gain use. V30-loaded with a specially braced cabinet that controls bass resonance more tightly than a Marshall 1960. Very controlled low end — ideal when playing in low tunings where cab resonance can become muddy." },

  // EVH
  { name: "EV 412 Straight", realCab: "EVH 5150 4x12 Straight", size: "4x12", speaker: "g12t75", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["rock","metal"], sound: "EVH's 4x12 loaded with Celestion G12T-75 speakers. The G12T-75 has a slightly scooped midrange and extended high-frequency response compared to V30s. More aggressive and less warm, with a tighter, more modern character. Pairs well with high-gain amps that need help in the high-mid clarity department." },

  // Peavey
  { name: "PV 412 Sheffield", realCab: "Peavey 6505 4x12", size: "4x12", speaker: "eminence", lows: "very tight", mids: "scooped", highs: "aggressive", genres: ["metal"], sound: "The 6505's stock 4x12 loaded with Peavey Sheffield speakers (Eminence-made). Ultra-tight low end, deeply scooped mids, and aggressive highs. The companion to the 6505 head and a classic metal cab. Works well for players who want maximum low-end tightness without the warmth of V30s." },

  // Bogner
  { name: "Bogna OS 412", realCab: "Bogner Uberschall 4x12", size: "4x12", speaker: "v30", lows: "very tight", mids: "neutral", highs: "bright", genres: ["metal"], sound: "Bogner's oversized 4x12 designed for the Uberschall. Closed-back construction with heavy internal bracing. V30-loaded but voiced to have a particularly controlled low end — less resonant than a Marshall 1960. Surgical tightness makes it ideal for djent and modern metal where note definition at low tunings is critical." },

  // Friedman
  { name: "Freeman 412", realCab: "Friedman 4x12", size: "4x12", speaker: "greenback", lows: "warm", mids: "smooth", highs: "warm", genres: ["rock","metal"], sound: "Friedman's Greenback-loaded 4x12. Warmer and smoother than V30-loaded cabs. Excellent for rock players who want the classic vintage cab sound paired with Friedman's hot-rodded amp tones. The Greenbacks tame the high-gain amp's potential harshness." },

  // ENGL
  { name: "ENG Pro 412", realCab: "ENGL Pro 4x12", size: "4x12", speaker: "v30", lows: "tight", mids: "slightly scooped", highs: "bright", genres: ["metal"], sound: "ENGL's V30-loaded 4x12 with a tight, German-engineered response. Less low-mid warmth than a Marshall equivalent. Pairs well with ENGL amps and other high-gain circuits where tightness and clarity are the priority." },

  // Matchless / boutique
  { name: "Matchmore 212", realCab: "Matchless 2x12", size: "2x12", speaker: "blue", lows: "warm", mids: "bright", highs: "chimey", genres: ["indie","worship","blues","ambient"], sound: "Matchless's open-back 2x12 loaded with Celestion Blues. Boutique build quality with tight internal dimensions that give a more focused, controlled tone than a Twin Reverb-style open back. Very touch-sensitive. Excels on clean and lightly overdriven tones." },

  // WGS
  { name: "WGS 412", realCab: "Generic 4x12 w/ WGS Veteran 30", size: "4x12", speaker: "wgs", lows: "full", mids: "neutral", highs: "warm", genres: ["rock","blues","worship"], sound: "The WGS Veteran 30 is a popular aftermarket alternative to the Celestion V30. Less harsh in the upper-mids, with a warmer, fuller response. Players who find V30s too sharp often prefer the WGS voice. Works across genres without the nasal quality some players dislike in V30-loaded cabs." },
];

// --- Mic placement reference --------------------------------------------------
const MIC_TIPS = [
  { position: 'On-axis, cap edge', character: 'Bright / Aggressive', desc: 'Pointing at the edge of the dust cap. Maximum brightness and presence. Most pick attack detail. Can sound harsh on fizzy high-gain tones. Good starting point — then move toward center or edge to taste.' },
  { position: 'On-axis, dust cap center', character: 'Balanced / Full', desc: 'Aimed directly at the center of the cone. Fullest, most balanced tone. Strong fundamental and even harmonic distribution. The standard "safe" position. Use for most rock and metal applications.' },
  { position: 'Off-axis, 45°', character: 'Warm / Smooth', desc: 'Angled 45 degrees away from center. Reduces high-frequency content and harshness. Warmer, smoother character. Useful for taking edge off bright, modern high-gain tones or fizzy combinations.' },
  { position: 'Edge of cone', character: 'Vintage / Dark', desc: 'Pointed at the outer edge near the speaker surround. Darkest, most vintage character. Reduces presence and attack. Works well for clean tones, jazz, and blues where warmth is prioritized over cut.' },
  { position: 'Rear mic (open-back)', character: 'Room / Airy', desc: 'Placed behind the speaker on open-back cabs. Captures the rear wave which is phase-inverted and darker. Blend with a front mic for depth and room. Essential for achieving a natural, "in the room" Fender or Vox sound.' },
  { position: 'Blended (2 mics)', character: 'Custom', desc: 'Classic studio approach: a dynamic close-mic (e.g. SM57 on-axis) blended with a condenser mic slightly off-axis or at the cab edge. The dynamic gives punch and clarity; the condenser adds air and room. Adjust blend ratio to shape the character.' },
];

const MIC_MODEL_TIPS = [
  { mic: 'SM57 (Dynamic)', desc: 'The standard guitar cab mic. Close-placement workhorse. Slightly boosted upper-mids add presence and cut. Handles extremely high SPLs without distortion. Start here for rock and metal — it works on virtually every cab.' },
  { mic: 'MD421 (Dynamic)', desc: 'Sennheiser ribbon-style dynamic. Warmer and fuller than the SM57 with a more even frequency response. Five-position bass rolloff switch helps tune low-end buildup from close-mic proximity effect. Preferred for vintage tones and cleaner sounds.' },
  { mic: 'Ribbon (e.g. Royer R-121)', desc: 'Very dark, smooth, and natural-sounding. No harshness. Excellent for capturing the "right in the room" feel of an amp. Sensitive — keep back slightly from the cone. Best for vintage, blues, and anything where high-gain fizz needs taming.' },
  { mic: 'Condenser (e.g. AKG C414)', desc: 'Full frequency response with extended top-end. Great for capturing open-back cabs and the room feel. Too sensitive for close-placement on very high SPL situations. Mix with a dynamic close-mic for a blended, studio-quality result.' },
];

// --- CabView component -------------------------------------------------------

function CabView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSize, setFilterSize] = useState('all');
  const [filterSpeaker, setFilterSpeaker] = useState('all');
  const [expandedMic, setExpandedMic] = useState(null);

  const filtered = cabs.filter(c => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q ||
      c.name.toLowerCase().includes(q) ||
      c.realCab.toLowerCase().includes(q) ||
      c.sound.toLowerCase().includes(q) ||
      c.lows.toLowerCase().includes(q) ||
      c.mids.toLowerCase().includes(q) ||
      c.highs.toLowerCase().includes(q);
    const matchesSize = filterSize === 'all' || c.size === filterSize;
    const matchesSpeaker = filterSpeaker === 'all' || c.speaker === filterSpeaker;
    return matchesSearch && matchesSize && matchesSpeaker;
  });

  return (
    <>
      <ReferencePanel title="Cabinet Parameter Reference & Pro Tips" paramGuide={CAB_REFERENCE.paramGuide} tips={CAB_REFERENCE.tips} />
      <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search by QC name, real cab, speaker, or character..." />

      <FilterRow label="Size" options={CAB_SIZE_CONFIG} active={filterSize} onChange={setFilterSize} />
      <FilterRow label="Speaker" options={CAB_SPEAKER_CONFIG} active={filterSpeaker} onChange={setFilterSpeaker} />

      <p className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.1em', marginBottom: 12 }}>Showing {filtered.length} / {cabs.length}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 28 }}>
        {filtered.map((c, i) => (
          <ItemCard
            key={i}
            name={c.name}
            subtitle={c.realCab}
            badgeKey={c.size}
            badgeConfig={CAB_SIZE_CONFIG}
            lows={c.lows}
            mids={c.mids}
            highs={c.highs}
            sound={c.sound}
            tags={[c.speaker]}
            tagConfig={CAB_SPEAKER_CONFIG}
            imageQuery={c.realCab}
          />
        ))}
      </div>

      {filtered.length === 0 && <EmptyState />}

      {/* Mic Placement Guide */}
      <div className="ncol" style={{ marginBottom: 8 }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #161616' }}>
          <p className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>Mic Placement Reference</p>
          <p className="nb" style={{ fontSize: 15, color: '#444', margin: '4px 0 0' }}>Position changes tone as much as the cab itself — applies to real mic or IR loader</p>
        </div>
        <div style={{ padding: '8px 16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {MIC_TIPS.map((tip, i) => (
            <div key={i} style={{ background: '#f8f8f8', border: `1px solid ${expandedMic === i ? '#888' : '#e0e0e0'}`, cursor: 'pointer' }}
              onClick={() => setExpandedMic(expandedMic === i ? null : i)}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="nt" style={{ fontSize: 15, color: '#004d30', letterSpacing: '0.06em', opacity: 0.9 }}>{tip.position}</span>
                  <span className="nt" style={{ fontSize: 15, color: '#444', border: '1px solid #1a1a1a', padding: '1px 6px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{tip.character}</span>
                </div>
                <span className="nt" style={{ fontSize: 15, color: '#444' }}>{expandedMic === i ? '▲' : '▼'}</span>
              </div>
              {expandedMic === i && (
                <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', padding: '0 12px 10px', margin: 0, borderTop: '1px solid #e5e5e5', paddingTop: 8, lineHeight: 1.6 }}>{tip.desc}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mic Model Tips */}
      <div className="ncol">
        <div style={{ padding: '14px 16px', borderBottom: '1px solid #161616' }}>
          <p className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.12em', textTransform: 'uppercase', margin: 0 }}>Microphone Character Guide</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8, padding: '12px 16px' }}>
          {MIC_MODEL_TIPS.map((m, i) => (
            <div key={i} className="nparam">
              <p className="nt" style={{ fontSize: 15, color: '#004d30', margin: '0 0 5px', letterSpacing: '0.06em', opacity: 0.9 }}>{m.mic}</p>
              <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', margin: 0, lineHeight: 1.6 }}>{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

const SECTIONS = {

  // -- COMPRESSORS -------------------------------------------------------------
  compressor: {
    paramGuide: [
      { param: 'Threshold', desc: 'The level (in dB) above which the compressor starts reducing gain. Lower threshold = more compression. Set low for "always on" sustain, higher to only clamp loud peaks.' },
      { param: 'Ratio', desc: 'How aggressively gain is reduced once the signal crosses the threshold. 2:1 is gentle; 4:1 is moderate; 10:1+ is limiting. Start around 3:1 for clean boost, 6-8:1 for heavy sustain.' },
      { param: 'Attack', desc: 'How fast the compressor reacts after the signal crosses threshold. Slower attack (30-80 ms) lets transients through, preserving pick attack. Faster attack smooths everything out.' },
      { param: 'Release', desc: 'How quickly compression stops after the signal drops below threshold. Too fast causes "pumping." Match release to the tempo of the music  -  longer for slow, ambient; shorter for tight, rhythmic.' },
      { param: 'Sustain / Sensitivity', desc: 'Some compressor models use Sustain instead of Threshold+Ratio. Turning it up increases how much signal is compressed. Common on guitar-specific optical compressors. Start at 50% and work up.' },
      { param: 'Level / Output / Makeup Gain', desc: 'Compensates for the volume reduction caused by compression. Increase until the compressed signal matches the bypassed volume when you toe the pedal in and out.' },
      { param: 'Mix / Blend', desc: 'Parallel compression control  -  blends dry (uncompressed) signal with compressed signal. Keeping some dry signal preserves transient punch while still adding sustain and density.' },
      { param: 'Tone', desc: 'Simple treble rolloff or boost after the compressor stage. Useful for warming up a thin guitar or brightening a dark pickup.' },
      { param: 'Input Pad / High Cut', desc: 'Reduces signal level entering the compressor, useful for humbuckers or active pickups that tend to slam the input too hard.' },
    ],
    tips: [
      'Place the compressor first in the chain (before drives) for tighter, more even signal into dirt blocks. Place after drives for a studio-style "glue" effect.',
      'Use very low Ratio (2:1) and fast Attack with high Sustain for clean country chicken-picking  -  adds note consistency without killing the snappy attack.',
      'For ambient/clean chord work, try high Sustain + slow Attack + slow Release + ~30% Mix. Notes will bloom and sustain without sounding squashed.',
      'Stack two compressors: a gentle VCA first (low ratio, subtle) then an Opto second (higher ratio, slower attack). This is a studio trick for deeply even tone.',
      'Always set Makeup Gain last  -  dial in compression first, then bring the output level back to match bypass so you can A/B accurately.',
      'For metal rhythm: compressor after the amp sim at very low ratio (1.5:1) with high threshold can "glue" the tone without killing articulation.',
    ],
    blocks: [
      { name: 'Chief CS3', realDevice: 'Boss CS-3 Compression Sustainer', type: 'Optical / Op-Amp',
        params: ['Level', 'Tone', 'Attack', 'Sustain'],
        sound: 'The CS-3 is a very common "always-on" compressor. It colors the tone with a slight mid presence boost. Sustain controls overall compression depth; Attack controls how fast the compressor reacts. Great for single-coil guitars  -  adds consistency without obviously squashing.' },
      { name: 'Jewel', realDevice: 'Diamond Compressor', type: 'Optical',
        params: ['Volume', 'Comp', 'Tone', 'HP Filter'],
        sound: 'One of the most transparent and musical compressors. The Comp knob is a single "depth" control. The HP Filter rolls off low end before compression  -  very useful for bass or to avoid pumping on full chords. Smooth, open character. Popular for clean tones and pedal steel-influenced country.' },
      { name: 'Legendary 87', realDevice: 'Universal Audio 1176 FET Compressor', type: 'FET',
        params: ['Input', 'Output', 'Attack', 'Release', 'Ratio'],
        sound: 'Studio-grade FET compressor. The 1176 reacts extremely fast, so it catches pick transients readily. The "All Buttons In" trick (every ratio button enabled) creates an aggressive, smashed sound iconic in rock drumming and punk guitar. Fast attack and release with moderate ratio gives classic rock edge and presence.' },
      { name: 'Opto Comp', realDevice: 'Optical Compressor (Teletronix LA-2A style)', type: 'Optical',
        params: ['Gain', 'Peak Reduction', 'Mix'],
        sound: 'Slow-reacting optical compressor. The LA-2A-style circuit cannot be set to fully react fast, which means transients always poke through. Extremely smooth, "breathes" with playing. Perfect for jazz, ambient, and clean leads. Peak Reduction controls compression depth  -  Gain adds output makeup.' },
      { name: 'VCA Comp', realDevice: 'VCA-style (dbx / SSL style)', type: 'VCA',
        params: ['Threshold', 'Ratio', 'Attack', 'Release', 'Makeup'],
        sound: 'Tight, modern compressor with full parameter control. VCA circuits react faster than optical and have less "character"  -  very clean and transparent. Good for high-gain rhythm work or any situation where you want compression without coloration. DBX-style "over easy" knee makes transitions smooth.' },
      { name: 'Studio Comp', realDevice: 'Studio-style Stereo Compressor', type: 'VCA',
        params: ['Threshold', 'Ratio', 'Attack', 'Release', 'Knee', 'Makeup'],
        sound: 'Full-featured clean compressor with a Knee control. Soft knee smooths the onset of compression, making it less audible on moderate signals. Use in stereo for ambient pads and clean atmospheric work.' },
      { name: 'Vintage Comp', realDevice: 'Ross Compressor / MXR Dyna Comp style', type: 'OTA (Operational Transconductance Amplifier)',
        params: ['Sustain', 'Level'],
        sound: 'Classic two-knob compressor. Sustain determines how hard the compressor clamps; Level adjusts output. OTA circuits have a coloured, "squish" character  -  the sustain becomes noticeably pumpy at high settings, which some players actively seek for funky rhythm work. Twang-machine for Tele players.' },
    ],
  },

  // -- REVERB -------------------------------------------------------------------
  reverb: {
    paramGuide: [
      { param: 'Mix / Wet', desc: 'Balance between dry and reverb signal. 10-20% is subtle ambience; 50%+ is lush wash. For live use, keep under 30% to avoid muddying the mix. For ambient music, push it much higher.' },
      { param: 'Decay / Time', desc: 'How long the reverb tail rings out. Longer decay = more spacious. Match to song tempo: a simple formula is 60,000 / BPM = quarter-note length in ms. For 120 BPM, keep decay under 500ms to stay in time.' },
      { param: 'Pre-Delay', desc: 'Gap between the dry note and the reverb onset. 20-40ms of pre-delay creates psychoacoustic separation  -  the dry note stays intelligible while the reverb follows behind. Critical for keeping reverb from sounding cluttered.' },
      { param: 'High Cut / Damping', desc: 'Rolls off high frequencies in the reverb tail, simulating an acoustic space (hard, bright surfaces reflect highs; soft surfaces absorb them). More damping = warmer, smaller-feeling room. Essential for realism.' },
      { param: 'Low Cut', desc: 'Removes low frequencies from the reverb tail. Important for avoiding "mud"  -  reverb on bass frequencies blooms and makes mixes cloudy. Set a low cut around 150-200Hz on most patches.' },
      { param: 'Size', desc: 'Virtual room/hall size. Small size = bathroom or studio booth. Large size = concert hall or cathedral. Works closely with Decay to shape the overall character.' },
      { param: 'Modulation / Depth / Rate', desc: 'Introduces subtle pitch modulation in the reverb tail, giving it a lush, living quality. Slow rate + low depth = Fender spring-like warble. Higher values = shimmery chorus-in-reverb sound.' },
      { param: 'Shimmer / Pitch', desc: 'Adds pitch-shifted (usually +1 octave or +5th) signal into the reverb feedback loop. Creates ethereal, U2/ambient-style swells. Use sparingly  -  even 10-15% Shimmer Mix goes a long way.' },
      { param: 'Diffusion', desc: 'Controls how quickly the early reflections spread out. Low diffusion = distinct, echo-like early reflections (metallic). High diffusion = smooth, blended wash. Most players keep this at 50-75%.' },
      { param: 'Boing', desc: 'Spring reverb specific. Controls the "boing" or resonance of the spring tank  -  the characteristic drip and wobble. Higher values exaggerate the spring artifact.' },
    ],
    tips: [
      'Always set a Pre-Delay of at least 15-25ms. This single setting does more to keep a reverb sound professional and clear than almost anything else.',
      'High-cut the reverb tail around 3-5kHz. High-frequency reverb quickly sounds harsh and fake. Warm tails sit better in a mix.',
      'Low-cut the reverb at 150-200Hz to prevent bass frequencies from blooming and making things muddy.',
      'For rhythmic playing, set Decay so the tail dies before the next beat. If tempo is 120 BPM, each beat is 500ms  -  keep decay under that.',
      'Room and Tight Room types are best placed after the amp and before a cab/IR. They simulate a recorded room feel rather than an added effect.',
      'Use Hall reverb for leads and solos  -  the long, smooth decay gives notes space and sustain.',
      'Spring reverb is most authentic before the amp sim (in the amp\'s effects loop position), since that\'s where a physical spring tank lives.',
      'Shimmer sounds best with a medium Mix (20-40%), slow Attack on any envelope, and a Decay of 3+ seconds. Keep Mix low  -  it fills space without becoming the main sound.',
    ],
    blocks: [
      { name: 'Ambience', type: 'Ambience / Air',
        params: ['Mix', 'Decay', 'Pre-Delay', 'Size', 'High Cut', 'Low Cut'],
        sound: 'The subtlest reverb  -  adds a sense of space without a distinct tail. Sounds like a very close, treated acoustic space. Use at low mix (5-15%) as an "air" around the dry signal to make it feel less "in your face" on recordings.' },
      { name: 'Cave', type: 'Non-Linear / Spatial',
        params: ['Mix', 'Decay', 'Pre-Delay', 'Size', 'High Cut', 'Diffusion'],
        sound: 'Large, dark, irregular reflections  -  mimics a cave or stone chamber. The irregular diffusion creates a dense, non-repeating tail. Great for doom, post-rock, and experimental music. Contrast with brighter guitar tones.' },
      { name: 'Hall', type: 'Hall',
        params: ['Mix', 'Decay', 'Pre-Delay', 'Size', 'High Cut', 'Low Cut', 'Diffusion'],
        sound: 'Classic concert hall. Long, smooth, even decay. The go-to for leads and solos  -  gives notes room to breathe. Keep decay 1.5-3s for natural. Push to 5+ seconds for epic, cinematic pads.' },
      { name: 'Mind Hall', type: 'Algorithmic Hall (Neural proprietary)',
        params: ['Mix', 'Decay', 'Pre-Delay', 'Size', 'High Cut', 'Low Cut', 'Modulation Rate', 'Modulation Depth'],
        sound: 'Neural DSP\'s own lush, modulated hall. The built-in modulation gives the tail a shimmering, living quality even without a separate mod block. More animated than a standard Hall. Excellent for ambient, worship, and indie clean tones.' },
      { name: 'Modulated Plate', type: 'Plate + Modulation',
        params: ['Mix', 'Decay', 'Pre-Delay', 'High Cut', 'Mod Rate', 'Mod Depth'],
        sound: 'Plate reverb with built-in modulation. Plate reverbs are brighter and more metallic-sounding than halls  -  they simulate vibrating metal plates rather than an acoustic space. The modulation adds a chorus-like quality to the tail. Works well for vocals-influenced lead tones.' },
      { name: 'Plate', type: 'Plate',
        params: ['Mix', 'Decay', 'Pre-Delay', 'High Cut', 'Low Cut'],
        sound: 'Classic EMT 140-style plate reverb. Bright, smooth, fast-building tail. Less "spatial" feeling than a hall  -  more of a sheen on the sound. Common in studios since the 1970s. Great for snare and for guitar leads that need shimmer without enormous space.' },
      { name: 'Lush Plate', type: 'Plate (Dense)',
        params: ['Mix', 'Decay', 'Pre-Delay', 'High Cut', 'Low Cut', 'Density'],
        sound: 'Denser, more saturated plate. The Density parameter fills in the early reflections for a particularly smooth, thick tail onset. Best for ambient layers and "wall of sound" guitar parts. Wash mixes can push Mix to 50-70%.' },
      { name: 'Room', type: 'Room',
        params: ['Mix', 'Decay', 'Pre-Delay', 'Size', 'High Cut', 'Low Cut'],
        sound: 'Small to medium room simulation. Gives the impression of acoustic space without adding obvious reverb. Best for making dry digital signals feel like they were recorded in a real room. Small Size + short Decay (under 600ms) mimics a live recording room.' },
      { name: 'Tight Room', type: 'Room (Small)',
        params: ['Mix', 'Decay', 'Pre-Delay', 'High Cut'],
        sound: 'Very short, dense room. Almost no perceptible "reverb"  -  just a thickening of the sound. Use as a subtle always-on block to remove the "lifeless" quality of dry amp tones. Mix at 10-20%, Decay under 200ms.' },
      { name: 'Shimmer', type: 'Pitch-Shifted Reverb',
        params: ['Mix', 'Decay', 'Pre-Delay', 'Shimmer Mix', 'Pitch', 'High Cut', 'Low Cut', 'Modulation'],
        sound: 'Feeds octave-shifted signal back into the reverb loop, creating an ethereal, angelic swell. U2\'s The Edge, Sigur Ros, and most ambient/post-rock use this heavily. Keep Shimmer Mix under 30% for subtle elegance. High Decay (4-8s) with low guitar volume creates incredibly atmospheric pads.' },
      { name: 'Spring', type: 'Spring Tank',
        params: ['Mix', 'Decay', 'Tone', 'Boing', 'Pre-Delay'],
        sound: 'Emulation of a physical spring reverb tank found in Fender amps. Characteristic "drip" and wobble on loud attack notes. Boing exaggerates this artifact. Tone adjusts overall brightness. Place before the amp block for the most authentic behavior. Essential for surf, rockabilly, and vintage country.' },
    ],
  },

  // -- DELAY --------------------------------------------------------------------
  delay: {
    paramGuide: [
      { param: 'Time / Rate', desc: 'The gap between the dry signal and first echo repeat. Can be set in milliseconds or synced to BPM. For rhythmic delays, common settings: dotted 8th = 562ms at 80 BPM (creates the classic U2 feel); quarter note = 500ms at 120 BPM.' },
      { param: 'Feedback / Repeats', desc: 'Controls how many times the echo repeats. Low feedback (20-30%) gives 2-3 fading echoes. High feedback (80%+) creates self-oscillation and runaway repeats (useful as a sound design tool  -  be careful live).' },
      { param: 'Mix / Wet', desc: 'Level of delay signal relative to dry. For subtle "slapback" keep under 20%. For edge-of-dotted-eighth rhythmic delays, keep under 30%. For isolated ambient echo work, push higher.' },
      { param: 'High Cut / Tone', desc: 'Rolls off treble in the delay repeats. Analog-style delays have natural high-frequency rolloff with each repeat  -  this parameter recreates that warmer, darker, "vintage" echo character. Most players set this around 4-6kHz.' },
      { param: 'Low Cut', desc: 'Removes bass from delay repeats. Prevents the echoes from cluttering the low end of the mix. Especially useful for high-gain or rhythm playing where delay is a texture rather than a melody.' },
      { param: 'Modulation', desc: 'Adds subtle pitch wobble to the delay repeats, mimicking the mechanical instability of tape delays or old analog bucket-brigade devices (BBD). Adds a warm, organic "breathing" quality.' },
      { param: 'Ping Pong / Spread', desc: 'Bounces the delay signal between left and right outputs. Creates a wide, moving stereo image. Excellent through stereo rigs. The Spread control determines how wide the stereo field is.' },
      { param: 'Tempo Sync', desc: 'Locks delay time to the tap tempo or set BPM. Dotted eighth is the most musical setting for most lead playing. Quarter note is clean and rhythmic. Eighth note creates a denser rhythmic effect.' },
      { param: 'Trails', desc: 'When enabled, delay repeats continue to ring out even after the effect is bypassed. Important for live use  -  disabling without Trails causes an abrupt silence. Always enable Trails on ambient and lead delay blocks.' },
    ],
    tips: [
      'The "dotted eighth" trick: set delay time to a dotted 8th note and mix low (20-25%). It rhythmically fills the gaps between your played notes without cluttering. The backbone of U2-style and modern worship playing.',
      'High-cut your delay repeats to around 3-5kHz. Each repeat should get progressively darker and quieter, mimicking tape echo behavior. This keeps the rhythm section clear.',
      'Low-cut delay at around 200Hz for high-gain or rhythm parts. Bass frequencies in delay repeats will muddy tight riffs quickly.',
      'For slapback (rockabilly, surf, country): 80-120ms, 0 feedback, low mix (15-20%). Just one short echo  -  no repeats. Creates a "doubled" vocal-like quality on single notes.',
      'Use Ping Pong delay through a stereo rig for solos. The left-right bounce creates a sense of width and movement that makes leads feel much more three-dimensional.',
      'Tape Delay with heavy Modulation and rolled-off tone mimics the old Echoplex/Space Echo sound. Use Feedback around 40-60% for those loopy, breathing textures.',
      'Two delays in series: a short one (150ms, no sync, 1-2 repeats) followed by a longer synced one. The first thickens the dry signal; the second adds rhythmic depth.',
      'Reverse Delay: set before a long reverb for an otherworldly, backwards-tape-machine sound. Swell into the note after playing it.',
    ],
    blocks: [
      { name: 'Analog Delay', realDevice: 'Bucket Brigade (BBD) style',
        params: ['Time', 'Feedback', 'Mix', 'Tone', 'Modulation Depth', 'Modulation Rate', 'Tempo Sync'],
        sound: 'Warm, slightly dark echo that degrades with each repeat (high-frequency rolloff is inherent). Inherits the subtle wobble of real BBD circuits. Classic rock and vintage feel. Excellent for slapback and medium rhythmic delays.' },
      { name: 'Slapback Delay', realDevice: 'Tape Echo (short)',
        params: ['Time', 'Mix', 'Tone'],
        sound: 'Single-repeat delay specifically voiced for 50s-60s slapback. No Feedback control  -  intentionally one echo. Short time (60-120ms), medium mix, slightly dark tone. Perfect for rockabilly, country, and soul.' },
      { name: 'Digital Delay', realDevice: 'Digital Echo (HiF fidelity)',
        params: ['Time', 'Feedback', 'Mix', 'High Cut', 'Low Cut', 'Tempo Sync', 'Trails'],
        sound: 'Clean, transparent delay where repeats are nearly identical to the original signal. The most neutral delay  -  no coloration or degradation. Use when you want the echo to sound exactly like your dry signal. Excellent for complex, rhythmic post-rock layering.' },
      { name: 'Dual Delay', realDevice: 'Two-Voice Delay',
        params: ['Time L', 'Time R', 'Feedback', 'Mix', 'High Cut', 'Spread', 'Tempo Sync'],
        sound: 'Two separate delay times in stereo. Set different values for left and right to create polyrhythmic echo patterns. Excellent for ambient textures where you want the delays to cascade and overlap in an unpredictable way.' },
      { name: 'Dual Reverse Delay', realDevice: 'Dual Reversed Echo',
        params: ['Time L', 'Time R', 'Feedback', 'Mix', 'High Cut'],
        sound: 'Two reversed delay signals playing simultaneously. Notes bloom backwards out of the air. Extremely ambient and experimental. Works best with chords and single notes played slowly. Stack with a reverb for massive cinematic textures.' },
      { name: 'Ping Pong Delay', realDevice: 'Stereo Ping Pong Echo',
        params: ['Time', 'Feedback', 'Mix', 'High Cut', 'Low Cut', 'Spread', 'Tempo Sync', 'Trails'],
        sound: 'Alternating left-right stereo echoes. Each repeat bounces to the opposite channel. Very wide, dynamic stereo image. Most effective through stereo amplifier rigs or headphones. Lower Spread tightens the image; higher opens it fully.' },
      { name: 'Reverse Delay', realDevice: 'Reversed Echo',
        params: ['Time', 'Feedback', 'Mix', 'High Cut'],
        sound: 'The recorded dry signal is played backwards and fed back as an echo. The effect plays "before" the note in a dreamlike way. Jimi Hendrix introduced this sound. Highly unconventional  -  best for textures, transitions, and experimental passages.' },
      { name: 'Simple Delay', realDevice: 'Basic Echo',
        params: ['Time', 'Feedback', 'Mix', 'Tempo Sync'],
        sound: 'The most minimal delay block  -  just Time, Feedback, and Mix. CPU-light. Use when you need a basic utility echo without any coloration or additional features.' },
      { name: 'Tape Delay', realDevice: 'Tape Echo (Echoplex / Space Echo style)',
        params: ['Time', 'Feedback', 'Mix', 'Tone', 'Modulation Depth', 'Modulation Rate', 'Wow/Flutter', 'Tempo Sync'],
        sound: 'Emulates vintage magnetic tape echo machines. Inherent high-frequency loss, subtle pitch instability, and warmth. Wow/Flutter adds the mechanical imperfection of aging tape transport. The most "musical" sounding delay  -  repeats become warm, almost reverb-like.' },
      { name: 'Stereo Delay', realDevice: 'Stereo Digital Echo',
        params: ['Time', 'Feedback', 'Mix', 'High Cut', 'Low Cut', 'Spread', 'Tempo Sync', 'Trails'],
        sound: 'Standard digital delay in full stereo. Excellent for running into two amps or a stereo interface. Spread adjusts width of the stereo field. The cleanest option for stereo rigs that need wide, accurate echo.' },
    ],
  },

  // -- MODULATION ---------------------------------------------------------------
  modulation: {
    paramGuide: [
      { param: 'Rate / Speed', desc: 'How fast the modulation effect cycles. Measured in Hz (cycles per second) or synced to BPM. Slow rates (0.2-0.8 Hz) are lush and organic. Fast rates (4Hz+) become vibrato or Leslie-speaker-style textures. Tempo-synced modulation locks to the song feel.' },
      { param: 'Depth', desc: 'How extreme the modulation is  -  the width of the pitch, volume, or filter sweep. Low depth (10-30%) is subtle thickening. High depth (70%+) is a pronounced, obvious effect. Find the point just before it sounds obvious for most musical contexts.' },
      { param: 'Feedback / Resonance', desc: 'Found on flangers and phasers  -  increases the intensity of the "jet plane" or comb-filtering effect by feeding the output back into the input. High feedback creates metallic, extreme sounds; low feedback is more subtle.' },
      { param: 'Mix / Wet', desc: 'Balance of modulated and dry signal. Full wet (100%) sounds most extreme. Chorus and vibrato are often run at 50-100%. Phaser and flanger often sound better at 40-70% to keep definition.' },
      { param: 'Waveform', desc: 'Shape of the LFO (Low Frequency Oscillator) driving the effect. Sine = smooth, continuous sweep. Triangle = similar but with slightly sharper peaks. Square = abrupt jump between states (good for tremolo stutter effects).' },
      { param: 'Stereo / Phase Offset', desc: 'Offset between the left and right LFO signals. 90 deg or 180 deg offset creates the classic "spinning" stereo width of a chorus or rotary speaker. Critical for stereo rigs.' },
      { param: 'Crossover (Rotary)', desc: 'The frequency that separates bass (horn) and treble (rotor) drivers in a rotary/Leslie simulation. Below crossover frequency goes to the slow bass driver; above goes to the fast horn driver.' },
      { param: 'Intensity / Sensitivity (Auto-Wah / Envelope)', desc: 'How strongly the playing dynamics control the filter sweep. Higher sensitivity means even soft notes trigger the effect. Lower sensitivity means only hard attacks open the filter.' },
    ],
    tips: [
      'Chorus sounds most natural at low Depth (15-30%) and low Rate (0.3-0.6 Hz). Push beyond that and it starts sounding 80s  -  which can be intentional.',
      'For classic The Edge chorus tone: two chorus blocks in series at slightly different rates, or a single chorus at very slow rate + high mix. Then add dotted eighth delay.',
      'Phaser works best on clean tones. A slow rate (0.3-0.5Hz) phaser at medium depth and mix gives the classic Van Halen "Eruption" or Robin Trower swirl.',
      'Flanger with high Feedback and slow Rate creates a jet-plane sweep. Use for dramatic transitions or as a texture effect rather than a constant wash.',
      'Tremolo at rhythmic intervals (synced to quarter or dotted quarter) gives a rhythmic pulse that complements fingerpicked or arpeggiated patterns. Bias toward slower attack to soften the chop.',
      'Vibrato is pitch modulation only (no dry signal). Very small Depth (under 15%) mimics natural human vocal pitch variation  -  useful for making single-note leads feel alive.',
      'Rotary/Leslie effect sounds best with Slow/Fast switch automated to footswitch. Accelerating from slow to fast mid-song is dramatic and classic.',
      'Chorus before an amp block has a thicker, more embedded sound. Chorus in the amp FX loop (or after the amp block) sounds more spacious and separated from the drive.',
    ],
    blocks: [
      { name: 'Chorus Engine', realDevice: 'Proprietary Neural DSP Chorus',
        params: ['Rate', 'Depth', 'Mix', 'High Cut', 'Stereo Width'],
        sound: 'Neural\'s own clean chorus algorithm. Full stereo, very low noise, smooth modulation. Use it as a neutral reference or for any situation where you want chorus without strong vintage coloring.' },
      { name: 'Dream Chorus', realDevice: 'Proprietary Lush Chorus',
        params: ['Rate', 'Depth', 'Mix', 'Voices', 'Detune'],
        sound: 'Multi-voice chorus with a lush, thick character. Higher voice counts (4-6) create a richer, ensemble-like thickening. The Detune control adds subtle pitch spreading for a wider stereo image.' },
      { name: 'Dual Chorus', realDevice: 'Two-Voice Chorus',
        params: ['Rate 1', 'Depth 1', 'Rate 2', 'Depth 2', 'Mix', 'Stereo'],
        sound: 'Two chorus modulators at slightly different rates combine to create a more complex, unpredictable modulation pattern. Sounds richer and less repetitive than a single-voice chorus. Great for ambient and post-rock.' },
      { name: 'Chief CE2W', realDevice: 'Boss CE-2W Waza Craft Chorus',
        params: ['Rate', 'Depth', 'Mix', 'Mode (CE-1 / CE-2)'],
        sound: 'The CE-2W includes both CE-1 and CE-2 modes. CE-2 is the classic 80s Boss chorus  -  warm, full, with that slightly lush, tape-like quality. CE-1 mode adds a vibrato option and broader depth range. Reference: Andy Summers (Police), John Frusciante.' },
      { name: 'Chief DC2W', realDevice: 'Boss DC-2W Waza Craft Dimension C',
        params: ['Button 1', 'Button 2', 'Button 3', 'Button 4'],
        sound: 'Based on the rare Roland Dimension D rack unit. Works by blending four different chorus voicings via buttons rather than continuous knobs. Creates a spacious, almost reverb-like depth. Very "hi-fi" and non-obvious  -  the listener doesn\'t hear "chorus," just width.' },
      { name: 'Chorus 229T', realDevice: 'TC Electronic TonePrint Chorus',
        params: ['Speed', 'Depth', 'Mix', 'Stereo'],
        sound: 'Based on TC\'s proprietary chorus algorithm. Extremely transparent. Accurate stereo imaging. Works well for high-definition clean tones where most chorus would add too much color.' },
      { name: 'Vintage Chorus', realDevice: 'Vintage BBD Chorus',
        params: ['Rate', 'Depth', 'Mix', 'Tone'],
        sound: 'Warmer, darker chorus modeled on bucket-brigade analog circuitry. Each repeat is slightly degraded by the BBD chip\'s inherent high-frequency loss, which gives it an organic, tape-like quality. Good for 80s new wave or vintage clean tones.' },
      { name: 'Flanger Engine', realDevice: 'Proprietary Flanger',
        params: ['Rate', 'Depth', 'Feedback', 'Mix', 'Waveform'],
        sound: 'Clean, flexible flanger algorithm. The Waveform control lets you choose between sine (smooth sweep), triangle, and square (choppy). Low Feedback is a light doubling; high Feedback is the dramatic jet-plane whoosh.' },
      { name: 'MX Flanger', realDevice: 'MXR M117R Flanger',
        params: ['Speed', 'Width', 'Regen', 'Manual', 'Mix'],
        sound: 'One of the most famous flanger units. The Manual knob sets the center frequency of the flange effect. Regen = Feedback. Reference: Eddie Van Halen used this extensively for his signature swirling intro to "Unchained." High Regen + medium Width = intense, sweeping effect.' },
      { name: 'Flangerish', realDevice: 'Creative Flanger variant',
        params: ['Rate', 'Depth', 'Feedback', 'Mix'],
        sound: 'A more subtle, chorus-adjacent flanger. Less metallic than the MX Flanger. Useful when you want a hint of flanging without the dramatic sweep.' },
      { name: 'Phaser', realDevice: 'Phase Shifter',
        params: ['Rate', 'Depth', 'Feedback', 'Mix', 'Stages'],
        sound: 'Creates sweeping "notches" in the frequency spectrum by phase-shifting the signal. Stages controls how many phase-shift stages are used (4 = subtle; 8 = deeper; 12+ = intense). More stages = more notches = more dramatic effect.' },
      { name: 'MX Phase 95', realDevice: 'MXR Phase 95',
        params: ['Speed', 'Mix', '45/90 Toggle', 'Script Toggle'],
        sound: 'Combines four classic MXR phasers: Phase 45, Phase 90, Script Phase 45, and Script Phase 90. Script versions are the rare vintage versions with a smoother, more subtle effect. The 90 is the Van Halen/Robin Trower standard. Phase 45 is barely noticeable  -  a gentle, musical thickening.' },
      { name: 'Tremolo', realDevice: 'Amplitude Modulator',
        params: ['Rate', 'Depth', 'Waveform', 'Mix'],
        sound: 'Rhythmically pulses the volume of your signal. Sine wave is smooth and musical (classic Fender amp tremolo). Square wave creates a hard stutter effect. Triangle is between the two. At slow rates and low depth it\'s subtle warmth; cranked it becomes rhythmic choppy gating.' },
      { name: 'Vibrato', realDevice: 'Pitch Modulator',
        params: ['Rate', 'Depth'],
        sound: 'Pitch-only modulation  -  there is no dry signal mixed in (unlike chorus which is dry + pitch-modulated signal). Mimics natural vocal or string vibrato. Very small Depth (5-15%) sounds organic on single-note lines. Higher Depth is a dive-bomber-like wobble.' },
      { name: 'Rotary', realDevice: 'Leslie Speaker Simulator',
        params: ['Speed (Slow/Fast)', 'Acceleration', 'Drive', 'High Rotor Mix', 'Low Rotor Mix', 'Crossover'],
        sound: 'Simulates a Leslie rotating speaker cabinet  -  Doppler pitch shift, amplitude modulation, and frequency splitting between horn (high) and drum (low) rotors. The Slow/Fast footswitch modulation (slow swirl to fast chop) is its most iconic feature. Reference: Eric Clapton, Gary Moore, Stevie Ray Vaughan.' },
      { name: 'MX Vibes', realDevice: 'MXR Uni-Vibe style',
        params: ['Speed', 'Depth', 'Chorus/Vibrato Toggle', 'Mix'],
        sound: 'The Uni-Vibe is a modified phase shifter designed to approximate a Leslie. More uneven and organic-sounding than a typical phaser. Chorus mode mixes dry signal; Vibrato mode is wet only. Reference: Jimi Hendrix "Machine Gun," Robin Trower, Stevie Ray Vaughan.' },
    ],
  },

  // -- EQ -----------------------------------------------------------------------
  eq: {
    paramGuide: [
      { param: 'Low Shelf', desc: 'Boosts or cuts all frequencies below the shelf frequency by the same amount. A broad, gentle tool for adding warmth (+low shelf at 80-120Hz) or tightening up the low end (-low shelf at 100-200Hz). Less surgical than a peak filter.' },
      { param: 'High Shelf', desc: 'Boosts or cuts all frequencies above the shelf frequency. Boosting the high shelf (at 6-10kHz) adds air and presence. Cutting it warms up brittle tones. Use instead of a tone knob for overall brightness adjustment.' },
      { param: 'Peak / Bell', desc: 'A symmetrical boost or cut centered on a specific frequency. The narrowness is controlled by Q (bandwidth). Most flexible EQ tool  -  surgical cutting of problem frequencies, or targeted boosting for tone shaping.' },
      { param: 'Q / Bandwidth', desc: 'Controls how narrow or wide the frequency boost/cut is. Low Q (0.5-1) = broad, gentle  -  affects a wide range of frequencies. High Q (4-10) = very narrow, surgical  -  affects only a small range. Use high Q to cut specific resonances; low Q for general shaping.' },
      { param: 'High Pass Filter (HPF)', desc: 'Removes all frequencies below the cutoff  -  "passes" the high frequencies. Indispensable for eliminating rumble, HVAC noise, and low-end clutter from guitar signals. Start at 80-100Hz. Never go above 200Hz unless you want a distinctly thin, telephone-like sound.' },
      { param: 'Low Pass Filter (LPF)', desc: 'Removes all frequencies above the cutoff  -  "passes" the low frequencies. Used to warm up harsh tones or add darkness. Rolling off above 8-10kHz removes digital harshness without audibly dulling the tone.' },
      { param: 'Frequency', desc: 'Where the filter or peak is centered, measured in Hz. Critical to understand what ranges do: sub-bass 20-80Hz, bass 80-250Hz, low mids 250Hz-1kHz, mids 1-4kHz, presence 4-6kHz, air/brilliance 8-20kHz.' },
      { param: 'Gain', desc: 'How much boost (+) or cut (-) is applied at the chosen frequency. In dB. +/-3dB is subtle. +/-6dB is clear and audible. +/-12dB is dramatic. Cutting is almost always more effective and natural-sounding than heavy boosting.' },
    ],
    tips: [
      'Cut before you boost. Find the muddy or harsh frequency and cut it first  -  you\'ll often need far less boost of "good" frequencies than you think.',
      'The most common guitar mud frequency is 300-500Hz. A narrow cut (Q=2-3, -3 to -5dB) here often makes a mix sound instantly clearer without audible tonal change.',
      'Presence / attack lives around 2-5kHz. A +2-3dB boost here makes single notes cut through dense mixes and gives pick attack definition.',
      'Air and sparkle above 10kHz: a gentle high shelf boost (+2-3dB at 10kHz) adds the "studio sheen" that expensive microphones provide. Cut here to warm up harsh digital tones.',
      'Tighten a loose or flabby low end with a high-pass filter at 80-100Hz. Almost no guitar fundamental energy exists below this range  -  you\'re only removing rumble and HVAC noise.',
      'Before an amp sim, use EQ to shape the input signal. Cutting 400Hz and boosting 2kHz going in to a British amp accentuates the mid-forward character. A bass boost going into a Fender sim warms up the clean tone.',
      'After the amp sim / IR, use EQ to fit the guitar into a full band mix. Mid cut (300-500Hz), high shelf boost (8kHz+), and HPF (100Hz) are almost always needed when playing with a full band.',
      'The "smiley face" EQ (bass and treble boosted, mids scooped) sounds great in isolation but disappears in a mix. Boost the mids when playing with a full band.',
      'Use a narrow notch cut (high Q, -6 to -12dB) to remove specific resonances or feedback frequencies. Sweep the frequency while playing until you identify the problem note, then cut precisely there.',
      'Parametric-8 placement matters: Pre-amp EQ shapes the drive character; post-amp EQ shapes the final tone for the mix. Both are equally important and serve different functions.',
    ],
    blocks: [
      { name: 'Parametric-3', type: '3-Band Parametric EQ',
        params: ['Low: Freq, Gain, Q / Filter Type', 'Mid: Freq, Gain, Q', 'High: Freq, Gain, Q / Filter Type', 'Level'],
        sound: 'A three-band parametric with independent frequency, gain, and Q for each band. Each band can be set to Peak, Hi Pass, Lo Pass, Hi Shelf, or Lo Shelf. Fast and efficient for basic tone shaping before or after an amp sim. Low band good for HPF + warmth; mid band for presence/mud adjustment; high band for air/brightness.' },
      { name: 'Parametric-8', type: '8-Band Parametric EQ',
        params: ['Bands 1-8: each with Freq, Gain, Q, Filter Type', 'Level'],
        sound: 'Full 8-band parametric. Surgical control over the full spectrum. Best used post-amp as a final "fit to mix" tool. Each band is fully independent. This is the tool for removing specific resonances, notching out feedback, and professionally shaping tone for recording.' },
      { name: 'Graphic-9', type: '9-Band Graphic EQ',
        params: ['100Hz', '200Hz', '400Hz', '800Hz', '1.6kHz', '3.2kHz', '6.4kHz', '12.8kHz', 'Level'],
        sound: 'Fixed-center-frequency bands with individual faders. Less flexible than parametric but extremely fast to dial in. Each fader boosts or cuts that frequency range by up to +/-15dB. The visual fader layout makes it easy to see your EQ curve at a glance.' },
      { name: 'Low-High Cut', type: 'Filter (HPF + LPF)',
        params: ['Low Cut Frequency', 'High Cut Frequency'],
        sound: 'Simple two-parameter tool  -  just a high-pass and low-pass filter. The fastest way to "bookend" your guitar signal within a defined frequency range. Essential utility block. Place early in the chain. Low cut at 80-100Hz; high cut at 8-10kHz is the starting point.' },
    ],
    freqGuide: [
      { range: '20-80 Hz',    name: 'Sub Bass',       tip: 'Guitar produces almost nothing useful here. Always high-pass this range. In full band, leaving it creates rumble and wastes headroom.' },
      { range: '80-200 Hz',   name: 'Bass / Body',    tip: 'Guitar low-end fundamentals live here. Too much = flabby and muddy. Too little = thin. Acoustic guitars thrive in this zone; electric guitars usually need light reduction here when mixing with a bassist.' },
      { range: '200-500 Hz',  name: 'Low Mids',       tip: 'The most common "mud zone." Boxy, honky, or muffled tones come from excessive energy here. A small cut (3-4dB) at 300-400Hz clears up nearly any mix. Never boost here unless the tone is too thin.' },
      { range: '500 Hz-2 kHz',name: 'Mids',           tip: 'Nasal character is around 800Hz-1kHz. The presence and "punch" of a guitar tone lives between 1-2kHz. Scooping this range makes metal rhythms feel more "open" but kills mix presence. Keep some mid energy for cutting through.' },
      { range: '2-5 kHz',     name: 'Presence / Attack', tip: 'Pick attack, articulation, and note definition live here. A 2-4dB boost at 3-4kHz makes notes more defined and gives the guitar presence in a band mix. Too much becomes harsh or "nasal."' },
      { range: '5-8 kHz',     name: 'Brilliance',     tip: 'String noise, pick click, and upper harmonic detail. Small boosts add edge and cut. Small cuts warm up fizzy or harsh high-gain tones.' },
      { range: '8-20 kHz',    name: 'Air / Sparkle',  tip: 'Sheen, openness, and "studio" quality. A gentle high shelf boost (1-2dB at 10kHz) adds professional-sounding air. Cut this range for warmth or to tame harsh digital IRs.' },
    ],
  },

  // -- FILTER / WAH -------------------------------------------------------------
  filter: {
    paramGuide: [
      { param: 'Frequency / Freq', desc: 'The cutoff frequency of the filter. In a wah pedal, this is swept by the pedal rocker. In static filters, it sets where the frequency response changes. In dynamic filters, it sets the maximum sweep range.' },
      { param: 'Resonance / Q', desc: 'Emphasizes frequencies at the filter cutoff, creating a "peak" or "honk" just before the rolloff. High resonance on a wah creates an exaggerated, vocal nasal quality. On a synth filter it can create self-oscillation.' },
      { param: 'Sensitivity / Envelope Amount', desc: 'How strongly the input signal\'s dynamics control the filter sweep. High sensitivity = filter opens wide on soft playing. Low sensitivity = only very loud notes trigger the full sweep. Adjust per pickup type.' },
      { param: 'Attack / Response', desc: 'How fast the envelope follower reacts to a note\'s attack. Fast attack catches the transient immediately; slow attack creates a blooming, rising filter sweep.' },
      { param: 'Release / Decay', desc: 'How quickly the filter returns to its resting position after the note level drops. Short release is funky and staccato; long release creates a wah that "holds" open after each note.' },
      { param: 'Direction (Up/Down)', desc: 'Whether the envelope drives the filter upward (bright, funky) or downward (dark, vowel-like "aww"). Up = classic funk wah; Down = envelope filter vowel sound.' },
      { param: 'Range', desc: 'The total span the filter sweeps across, from minimum to maximum position. Wider range is more dramatic; narrow range is more subtle.' },
    ],
    tips: [
      'Wah pedal Tone/Q setting matters enormously. A narrow Q (higher resonance) is more vocal and nasal  -  classic Hendrix cry. A wider Q is more "scooped" and vocal  -  closer to a vintage Clyde McCoy wah.',
      'Auto-wah / Envelope Filter: Always play with a consistent pick attack, or use a compressor before it. Inconsistent dynamics cause inconsistent filter movement.',
      'Envelope Direction Down: playing a soft note will "close" the filter (dark, muffled), then as the note sustains it opens up. This creates a reverse-wah vowel  -  very funky and unusual.',
      'Try placing an envelope filter after a light overdrive. The drive compresses the dynamics slightly and makes the trigger more consistent, while the harmonics from the drive give the filter more frequency content to react to.',
      'For Bootsy Collins/Stevie Wonder funk bass sounds, envelope filter with fast Attack, moderate Release, upward sweep, and high Q. Try volume control on guitar to vary the filter response in real time.',
    ],
    blocks: [
      { name: 'CryBaby', realDevice: 'Dunlop GCB95 CryBaby Wah',
        params: ['Pedal Position', 'Q / Tone', 'Level'],
        sound: 'The most iconic wah  -  mid-forward, vocal, with a pronounced resonant peak. The GCB95 has a narrower, more nasal Q than vintage wahs. Assign Pedal to an expression pedal or footswitch for use. Reference: Slash, Kirk Hammett.' },
      { name: 'Wah Engine', realDevice: 'Proprietary Wah Algorithm',
        params: ['Pedal Position', 'Frequency Range', 'Q', 'Level', 'Mix'],
        sound: 'Flexible wah model where you can adjust the frequency range and Q yourself. Allows you to dial in Hendrix-style vintage (low Q, wide range) or nasal modern metal wah (high Q, focused range).' },
      { name: 'Auto Wah', realDevice: 'Envelope-controlled Wah',
        params: ['Sensitivity', 'Attack', 'Release', 'Frequency', 'Q', 'Direction', 'Mix'],
        sound: 'Wah filter swept by the dynamics of your playing rather than a pedal. Classic funk and R&B effect. Peaks when you attack hard, returns when notes decay. Works best with clean or lightly driven tones and aggressive strumming.' },
      { name: 'Env. Filter', realDevice: 'Envelope Filter (Mu-Tron style)',
        params: ['Sensitivity', 'Attack', 'Release', 'Frequency Max', 'Q', 'Direction', 'Type (LP/BP/HP)', 'Mix'],
        sound: 'More flexible than Auto Wah  -  includes filter type selection (Low Pass, Band Pass, High Pass). LP is warm and funky. BP is nasal and vocal. HP is thin and synthetic. Reference: Stevie Wonder, Bootsy Collins, Grateful Dead.' },
      { name: 'Moog MF-101', realDevice: 'Moogerfooger MF-101 Lowpass Filter',
        params: ['Cutoff', 'Resonance', 'Envelope Amount', 'Attack', 'Release', 'Mix'],
        sound: 'The legendary Moog analog lowpass ladder filter. The most warm, organic, and musical filter available. Can sweep from fully open (bright) to fully closed (silence) with a characteristic "squelch." Self-oscillation at high resonance produces a pure sine tone at the cutoff frequency. Reference: Trey Anastasio, Nine Inch Nails.' },
    ],
  },

  // -- PITCH --------------------------------------------------------------------
  pitch: {
    paramGuide: [
      { param: 'Interval / Shift', desc: 'How many semitones the pitch is shifted. +12 = one octave up. -12 = one octave down. +7 = a perfect 5th up. +5 = a perfect 4th up. These are the most musical harmonies. Use -1 or +1 for subtle detune.' },
      { param: 'Mix / Voice Mix', desc: 'Balance between dry signal and pitch-shifted voice. For subtle harmonizing, keep around 50%. For octave doubling effects, 30-50% is usually enough without overpowering the dry signal.' },
      { param: 'Tracking', desc: 'How accurately the pitch detector follows your playing. High tracking catches every note but can introduce artifacts on fast passages. Lower tracking is smoother but may miss fast runs.' },
      { param: 'Key / Scale', desc: 'Found on intelligent harmonizers  -  sets the musical key and scale the harmony follows. A C Major scale harmony at +3rd will produce the correct diatonic third above each played note.' },
      { param: 'Glide / Portamento', desc: 'How smoothly the pitch shifter transitions between notes. Zero glide = instant, hard jumps. High glide = smooth slides between pitches.' },
      { param: 'Detune', desc: 'Fine pitch offset measured in cents (100 cents = 1 semitone). Small detune (-10 to +10 cents) creates a doubling or chorus-like thickening. Used by Nashville session players for the "Nashville tuning" sound.' },
    ],
    tips: [
      'Pitch shifting artifacts are minimized by playing cleanly with clear note separation. Legato, well-defined notes track better than fast alternate-picked runs.',
      'For the classic "12-string" effect: shift +12 semitones (octave up), mix at 40-50%. Works best with a clean amp and single-note lines or arpeggios rather than full chords.',
      'A -1 octave pitch shifter in front of an amp can act as a bass guitar. Use a clean amp with high low-end response for the most convincing effect.',
      'The Wham/DigiTech Whammy style: assign the pitch shift interval to an expression pedal. Sweep between unison and +12 for the Rage Against the Machine Tom Morello style.',
      'Use intelligent harmonizer (scale-aware) for harmonized leads. Set to your key, choose +3rd interval, and every note you play will have a correct diatonic harmony above it.',
      'Stacking a +5th pitch shift with a reverb and delay creates orchestral, Sigur Ros style pads when played slowly with lots of sustain.',
    ],
    blocks: [
      { name: 'Pitch Shifter', realDevice: 'Chromatic Pitch Shifter',
        params: ['Interval (semitones)', 'Fine Tune (cents)', 'Mix', 'Tracking'],
        sound: 'Chromatic (non-scale-aware) pitch shifter. Shifts the pitch by a fixed interval regardless of key. Use for octave doublings, de-tune effects, or any scenario where you want exact, predictable intervals.' },
      { name: 'Poly Octaver', realDevice: 'Polyphonic Octave Generator',
        params: ['Oct Down Mix', 'Oct Up Mix', 'Dry Mix'],
        sound: 'Polyphonic  -  works on chords as well as single notes. Adds one octave down and/or one octave up simultaneously with the dry signal. The octave-up is synthetic and organ-like; octave-down is deep and wide. EHX POG-style effect. Great for bass-like tones or organ sounds.' },
      { name: 'Minivoicer', realDevice: 'Intelligent Harmonizer',
        params: ['Key', 'Scale', 'Interval', 'Mix', 'Tracking'],
        sound: 'Scale-aware pitch shifter. Set the musical key and scale (major, minor, blues, etc.), and the harmonized voice follows the scale of the key for each note played. Perfect for harmonized guitar leads in the style of Iron Maiden or country double-stop harmony.' },
      { name: 'Wham', realDevice: 'DigiTech Whammy style',
        params: ['Mode', 'Pedal Position', 'Tracking'],
        sound: 'Expression-pedal-controlled pitch shifter. Multiple modes: +1 oct, +2 oct, -1 oct, +5th, +4th, +2nd, Harmony modes. Assign to expression pedal for continuous sweep. Tom Morello\'s signature sound. Jack White, Jack Johnson, many alternative and experimental players.' },
      { name: 'Harmony', realDevice: 'Diatonic Harmonizer',
        params: ['Key', 'Scale', 'Voice 1 Interval', 'Voice 2 Interval', 'Voice 1 Mix', 'Voice 2 Mix'],
        sound: 'Two-voice intelligent harmonizer. Adds up to two harmonized voices, each on a different diatonic interval. Use for two-part harmonies (unison + 3rd + 5th) or for complex polyphonic lead arrangements. Reference: Brian May\'s multi-tracked guitar harmonies.' },
    ],
  },

  // -- UTILITY / MISC -----------------------------------------------------------
  utility: {
    paramGuide: [
      { param: 'Threshold (Noise Gate)', desc: 'The level below which the gate closes and mutes the signal. Set just above your quietest hum/noise floor. Too high and the gate chops off notes; too low and it doesn\'t clean up the noise.' },
      { param: 'Range (Noise Gate)', desc: 'How much gain reduction is applied when the gate closes. Full range (-60dB or more) = complete silence when closed. Lower range (-20dB) = partial attenuation, which can sound more natural on reverberant or sustained tones.' },
      { param: 'Attack (Noise Gate)', desc: 'How quickly the gate opens when a signal appears. Very fast attack (near zero) is normal. Slightly slower attack (3-10ms) prevents the initial transient from sounding clicky.' },
      { param: 'Release (Noise Gate)', desc: 'How quickly the gate closes once the signal drops below threshold. Slow release lets notes die naturally. Fast release causes the gate to "chop" the tail of sustained notes  -  can sound unmusical.' },
      { param: 'Hold (Noise Gate)', desc: 'Minimum time the gate stays open after the signal drops below threshold. Prevents rapid chatter on the gate for tremolo picking or fast staccato playing.' },
      { param: 'Level / Gain', desc: 'Simple output volume block  -  no processing, just gain adjustment. Use between blocks to calibrate levels, or at the end of a chain to set preset output relative to other presets.' },
      { param: 'Mix (Parallel Block)', desc: 'In a split/parallel path, the Mix control determines how much of each path contributes to the blended output. 50/50 blends both paths equally.' },
    ],
    tips: [
      'Always set the noise gate Threshold while playing softly  -  that\'s the hardest moment to not trigger false closure. Gate should just barely open on soft notes.',
      'For metal/high-gain: put a noise gate first in the chain (before all drives) to kill pickup hum, then optionally another gate after all drives to kill amplified hiss.',
      'Gate Release is the setting players most often get wrong. Set it long enough that naturally decaying notes aren\'t cut short. Listen to chords ring out while adjusting.',
      'Use the Gain block between signal chain segments to calibrate levels  -  especially between a clean channel and a high-gain channel where the output volume difference is large.',
      'Parallel signal paths: send your dry signal down one path and a fully wet (100% reverb or delay) down another. Blend them with a Mixer block. This "parallel FX" approach keeps the dry signal perfectly intact.',
      'The Tuner block is essential live  -  assign it to a footswitch that mutes output. Never use your guitar\'s volume knob for tuning; it creates inconsistent reference pitch.',
    ],
    blocks: [
      { name: 'Noise Gate', realDevice: 'Signal Gate',
        params: ['Threshold', 'Range', 'Attack', 'Hold', 'Release'],
        sound: 'Mutes the signal when it drops below a set level. Essential for high-gain tones where hum, hiss, and 60Hz interference accumulate through drive blocks. Place one before all drives and optionally another at the very end of the chain.' },
      { name: 'Output Gain', realDevice: 'Volume / Level Control',
        params: ['Gain (dB)', 'Pan'],
        sound: 'Simple, transparent volume block with no processing. Use to match output levels between presets, compensate for differences between clean and high-gain presets, or create master volume adjustments. Pan control places the signal in the stereo field.' },
      { name: 'Split', realDevice: 'Signal Splitter',
        params: ['Balance / Crossover', 'Mode (Y / A-B)'],
        sound: 'Divides the signal into two separate paths on the grid. Y-split sends the same signal to both paths. A-B split routes to one or the other based on a condition. Essential for parallel effects routing, wet-dry-wet rigs, and running two amp simulations simultaneously.' },
      { name: 'Mixer', realDevice: 'Signal Blender',
        params: ['Path A Level', 'Path B Level', 'Pan A', 'Pan B'],
        sound: 'Recombines two parallel signal paths. Adjust the level of each path independently. Essential for parallel compression, wet-dry blending, or combining two different amp simulations.' },
      { name: 'Tuner', realDevice: 'Chromatic Tuner',
        params: ['Reference Pitch', 'Display Mode'],
        sound: 'Mutes signal output while displaying the input pitch. Set reference pitch (typically 440Hz, but drop to 432Hz or custom for alternative tuning references). Assign to a footswitch  -  stomping it on mutes output for silent tuning between songs.' },
      { name: 'Looper', realDevice: '60-Second Looper',
        params: ['Record / Play / Overdub / Stop / Clear'],
        sound: 'Records and plays back loops up to approximately 60 seconds. Press once to Record, again to begin Playback, again to Overdub (layer over the existing loop). Assign to footswitches for hands-free loop management. Great for practice, songwriting, and ambient texture building.' },
      { name: 'Volume Pedal', realDevice: 'Expression Volume',
        params: ['Pedal Position (expression)'],
        sound: 'Transparent volume control assigned to an expression pedal or footswitch. Place before drives for a "violin swell" effect (soft attack, kill pick transient). Place after drives and amp for a master volume swell without changing drive character.' },
    ],
  },

  // -- WAH ----------------------------------------------------------------------
  wah: {
    paramGuide: [
      { param: 'Frequency / Sweep', desc: 'The center frequency of the wah filter. Controlled by an expression pedal — heel down = low (dark/thick), toe down = high (bright/nasal). The sweep range defines the min and max of this travel.' },
      { param: 'Q / Resonance', desc: 'How sharp and pronounced the peak is. Higher Q = more "quacky" and vocal. Lower Q = broader, warmer sweep. Classic Cry Baby is fairly high Q; optical wahs tend to be lower.' },
      { param: 'Gain / Level', desc: 'Output volume after the wah stage. Some wah models have a slight volume boost inherent to the circuit — compensate here.' },
      { param: 'Sens (Auto Wah)', desc: 'On envelope-controlled wahs, Sensitivity sets how hard you have to play to trigger the filter. Low sens = only hard attack opens the wah. High sens = even soft notes trigger it fully.' },
      { param: 'Attack / Release (Auto Wah)', desc: 'How fast the filter opens (attack) and closes (release) in response to your playing dynamics. Faster attack = more "pop." Slower release = smoother, longer vowel shape.' },
    ],
    tips: [
      'Place the wah before drives for a more dramatic, vocal sweep. After drives gives a subtler, smoother tone — useful for funk rhythm.',
      'For funk rhythm guitar (Nile Rodgers style), keep the wah in a narrow mid-heel position and barely rock it — the "almost closed" sweet spot is where the cut lives.',
      'Auto wah (envelope filter) sensitivity is hugely pick-attack dependent. Dial it in with the guitar you\'ll actually be using and at the volume you\'ll be playing.',
      'High Q settings on a wah cut through a dense mix but can sound thin soloed. Reduce Q slightly if the wah sounds too harsh in a band context.',
      'Cory Wong Wah (plugin license) is voiced specifically for clean/funk tones — much more refined and less aggressive than a standard Cry Baby sweep.',
    ],
    blocks: [
      { name: 'Crying Wah', realDevice: 'Dunlop Cry Baby GCB-95', params: ['Freq', 'Q', 'Level'],
        sound: 'The quintessential rock wah. Aggressive, nasal high-Q sweep. Immortalised by Hendrix, Clapton, Page. Works across all gain levels but shines hardest with crunch and lead tones.' },
      { name: 'Crying Clyde', realDevice: 'Clyde McCoy Wah', params: ['Freq', 'Q', 'Level'],
        sound: 'The original wah pedal. Slightly warmer and more vocal than a modern Cry Baby. Lower resonance peak gives it a smoother, more musical quality. Classic blues and vintage rock character.' },
      { name: 'Crying Wah From Hell', realDevice: 'Dunlop 535Q Multi-Wah', params: ['Freq', 'Q', 'Range', 'Level'],
        sound: 'Extended range, adjustable Q wah. Can go from subtle vintage warmth to extreme nasal aggression. The variable Q control makes it one of the most versatile wah models on the platform.' },
      { name: 'Bubba Wah', realDevice: 'Fulltone Clyde Deluxe Wah', params: ['Freq', 'Q', 'Boost', 'Level'],
        sound: 'Boutique wah with three voicing modes — Vintage, Wacked, and Shaft. Each dramatically changes the tonal character. The Boost switch adds output gain for solo use.' },
      { name: 'Bad Horse', realDevice: 'Budda Bud-Wah', params: ['Freq', 'Q', 'Level'],
        sound: 'Organic, touch-sensitive wah with a warm, mid-focused character. Less aggressive than a Cry Baby. Responds well to picking dynamics — dig in and it opens brighter, play soft and it stays dark.' },
      { name: 'Bass Wah', realDevice: 'Dunlop 105Q Bass Wah', params: ['Freq', 'Q', 'Volume'],
        sound: 'Designed for bass but excellent on guitar for a thick, low-mid-focused sweep. The frequency range sits lower than guitar wahs, which prevents thinning out on the low strings.' },
      { name: 'McWah', realDevice: 'Maestro Boomerang', params: ['Freq', 'Level'],
        sound: 'Vintage 1960s pedal — arguably the first commercially produced wah. Smoother and more restrained sweep than modern wahs. Great for classic R&B and early psychedelic rock tones.' },
      { name: 'Auto Wah', realDevice: 'Mu-Tron III Envelope Filter', params: ['Sens', 'Attack', 'Mode', 'Level'],
        sound: 'Envelope-controlled filter triggered by pick attack. The harder you play, the further the filter sweeps. The Mu-Tron III is the definitive funk filter — made famous by Bootsy Collins and used extensively by Parliament-Funkadelic.' },
      { name: 'Cory Wong Wah', realDevice: 'Archetype: Cory Wong (Plugin)', params: ['Freq', 'Q', 'Sens', 'Level'],
        sound: 'Part of the Cory Wong plugin license. Custom-voiced for clean funk tones — more refined and transparent than a standard Cry Baby. Optimised for single-coil pickups and clean/edge-of-breakup amp settings.' },
    ],
  },

  // -- MORPH / SPECIAL ----------------------------------------------------------
  morph: {
    paramGuide: [
      { param: 'Bits (Bit-Crusher)', desc: 'Bit depth reduction. 16-bit sounds nearly clean. 8-bit starts sounding lo-fi digital. 4-bit and below gives extreme retro video-game distortion. Reducing bits adds harmonic aliasing.' },
      { param: 'Rate / Sample Rate (Bit-Crusher)', desc: 'Downsamples the audio — reduces how often the signal is captured per second. Low values create a stepped, glitchy texture. Combine with low Bits for full lo-fi destruction.' },
      { param: 'Freeze Decay', desc: 'How long the frozen audio layer sustains. Shorter decay gives a quick shimmer pad; longer creates an infinite drone beneath your playing.' },
      { param: 'Mix', desc: 'Blend of processed vs dry signal. On Freeze, keeping some dry signal lets you play melodically over the frozen pad. On Bit-Crusher, a parallel dry blend keeps low-end punch.' },
      { param: 'Feedback (Phase-Locked Loop)', desc: 'Amount of signal fed back into the PLL tracking circuit. High feedback creates unstable, pitch-glitching artifacts — very experimental.' },
    ],
    tips: [
      'Bit-Crusher before a drive can create interesting harmonic saturation — the aliasing distortion blends with the drive\'s clipping for aggressive, industrial tones.',
      'Freeze works best with a slow attack on notes — let the note bloom before activating Freeze to capture a full, lush texture rather than a sharp transient.',
      'Phase-Locked Loop (PLL) is an oscillator that tries to track your pitch — it\'s intentionally glitchy. Use it for noise, drone, and experimental textures rather than musical notes.',
      'Low bit-rate (4-bit, low sample rate) on a clean tone is a signature lo-fi indie/bedroom pop sound. Stack it lightly on an already-compressed clean signal.',
    ],
    blocks: [
      { name: 'Bit-Crusher', realDevice: 'Bitcrusher / Sample Rate Reducer', params: ['Bits', 'Rate', 'Mix', 'Level'],
        sound: 'Reduces bit depth and sample rate to create digital aliasing and lo-fi degradation. From subtle texture grit to full 8-bit video-game destruction. Excellent on synth-style guitar tones or for industrial/electronic guitar textures.' },
      { name: 'Freeze', realDevice: 'Electro-Harmonix Freeze / Infinite Reverb', params: ['Decay', 'Mix', 'Level'],
        sound: 'Captures a sustained slice of your signal and holds it as an infinite pad beneath your playing. Play a note, engage Freeze, and the note sustains indefinitely while you continue playing over it. Ambient and post-rock essential.' },
      { name: 'Phase-Locked Loop', realDevice: 'Experimental PLL Circuit', params: ['Feedback', 'Tracking', 'Mix', 'Level'],
        sound: 'Experimental oscillator that attempts to lock to your input pitch but intentionally introduces instability, artifacts, and glitches. Creates drone-like sub-tones and pitch-smearing effects. Think Thom Yorke / Radiohead glitch guitar territory.' },
    ],
  },

  // -- SYNTH --------------------------------------------------------------------
  synth: {
    paramGuide: [
      { param: 'Octave', desc: 'Shifts the synth voice up or down in octave increments. Sub-octave (-1) for bass-like weight; +1 or +2 for lead synth lines in upper registers.' },
      { param: 'Wave / Tone', desc: 'Selects the oscillator waveform — Sawtooth (bright, buzzy), Square (hollow, woody), Sine (pure, smooth), Triangle (soft warmth). Defines the fundamental character of the synth sound.' },
      { param: 'Filter Cutoff / Freq', desc: 'Sets the brightness of the synth voice. Low cutoff = dark, muffled. High cutoff = bright, full harmonic content. Sweep with an expression pedal for synth-filter effects.' },
      { param: 'Resonance', desc: 'Boosts the frequency at the filter cutoff, creating a "wah-like" peak. High resonance on a sweeping cutoff is a classic synth lead technique.' },
      { param: 'Attack / Decay', desc: 'Controls how the synth voice fades in (attack) and fades out (decay) after a note is played. Slow attack creates a string-pad effect. Instant attack with fast decay gives a synth bass pluck.' },
      { param: 'Mix', desc: 'Blend between synth voice and dry guitar signal. 100% synth gives a full synth tone. Partial mix blends the natural guitar attack with the synthesised sustain for hybrid textures.' },
    ],
    tips: [
      'Mono Synth tracks pitch from your guitar — it performs best with single notes, not chords. Polyphonic tracking is limited; strum carefully or use single-note lines.',
      'Slow Attack setting creates a swells-into-synth pad effect — dig into a note and the synth voice blooms underneath. Pair with reverb for ambient textures.',
      'Running the Mono Synth after a subtle compressor improves tracking accuracy by providing a more consistent input level to the pitch detection circuit.',
      'For bass-register synth tones, drop the Octave to -1 and use a square or sawtooth wave. Roll back Tone for a Moog-style fat sub-bass lead.',
      'Mix in some dry signal (around 30-40%) to retain the natural attack transient — this prevents the synth from sounding disconnected from your playing dynamics.',
    ],
    blocks: [
      { name: 'Mono Synth', realDevice: 'Monophonic Guitar Synthesizer', params: ['Wave', 'Octave', 'Cutoff', 'Resonance', 'Attack', 'Decay', 'Mix', 'Level'],
        sound: 'Monophonic synthesizer voice driven by your guitar pitch. Tracks single notes and converts them to a synth oscillator. Capable of sawtooth leads, square-wave bass, sine pads, and filter-swept textures. Latency-sensitive — track cleanly for best results.' },
    ],
  },

  // -- PLUGINS ------------------------------------------------------------------
  plugins: {
    paramGuide: [
      { param: 'Plugin License', desc: 'Plugin blocks (Archetype series) require a separate license purchased from Neural DSP. They are installed on the device but inactive until licensed. Check coreos.com for your device\'s license status.' },
      { param: 'Capture vs Model', desc: 'Plugin blocks behave like any other block — they can be placed anywhere in the signal chain. Many Archetype plugins include custom amps, cabs, and effects specifically voiced for the artist.' },
      { param: 'Mix', desc: 'On plugin effect blocks (reverbs, delays, modulation), Mix blends wet and dry. On amp/drive plugin blocks, it blends the plugin tone with the dry signal for parallel textures.' },
    ],
    tips: [
      'Archetype plugin blocks are fully licensable and usable without a computer — the entire plugin runs on the Quad Cortex DSP chip, not on a connected laptop.',
      'Cory Wong blocks are specifically voiced for clean, funk, and R&B tones. The compressor, wah, and amp blocks are tuned to single-coil pickup characteristics.',
      'You can mix plugin blocks with standard QC blocks freely — e.g. run a Cory Wong amp block into a standard QC reverb, or use a Cory Wong wah before a standard QC drive.',
      'The Cory Wong D.I. Funk Console amp block is a direct-inject signal path modelled after a studio DI setup — excellent for funk rhythm guitar that sits cleanly in a dense mix.',
    ],
    blocks: [
      { name: 'Cory Wong Wah', type: 'Wah', realDevice: 'Archetype: Cory Wong X', params: ['Freq', 'Q', 'Sens', 'Level'],
        sound: 'Custom wah voiced for clean funk tones. Smoother and less aggressive than a standard Cry Baby sweep. Optimised for single-coil pickups and clean/edge-of-breakup amp settings. Requires Cory Wong license.' },
      { name: 'Cory Wong The Postal Service', type: 'Filter', realDevice: 'Archetype: Cory Wong X', params: ['Sens', 'Attack', 'Decay', 'Mix', 'Level'],
        sound: 'Envelope filter / auto-wah voiced for funk rhythm. Highly responsive to pick attack dynamics. Pairs perfectly with the Cory Wong compressor block for classic Vulfpeck-style tone.' },
      { name: 'Cory Wong The 4th Position', type: 'Compressor', realDevice: 'Archetype: Cory Wong X', params: ['Threshold', 'Ratio', 'Attack', 'Release', 'Level'],
        sound: 'Optical-style compressor modelled after the studio compressor used in Cory Wong\'s recording setup. Low-ratio, program-dependent character — adds sustain and glue without over-squashing. Essential for clean funk rhythm.' },
      { name: 'Cory Wong The Tuber', type: 'Drive', realDevice: 'Archetype: Cory Wong X', params: ['Gain', 'Tone', 'Level'],
        sound: 'Mild tube-style overdrive with a clean, musical breakup. Designed for edge-of-breakup tones — just enough hair to add warmth without losing clarity. Works as a clean boost or subtle drive.' },
      { name: 'Cory Wong The Big Rig Overdrive', type: 'Drive', realDevice: 'Archetype: Cory Wong X', params: ['Gain', 'Bass', 'Treble', 'Level'],
        sound: 'Medium-gain overdrive inspired by Cory\'s live rig for adding crunch to otherwise clean setups. Not a high-gain pedal — think pushed-amp breakup rather than distortion. Excellent for funk-rock and neo-soul.' },
      { name: 'Cory Wong D.I. Funk Console', type: 'Amp', realDevice: 'Archetype: Cory Wong X', params: ['Level', 'Tone', 'Mix'],
        sound: 'Direct studio DI signal path — no amp colouration, pure clean signal optimised for sitting in a mix. Designed for funk and R&B rhythm guitar that needs to cut without dominating. Add compression and EQ blocks after.' },
      { name: 'Cory Wong The Clean Machine', type: 'Amp', realDevice: 'Archetype: Cory Wong X', params: ['Gain', 'Bass', 'Mid', 'Treble', 'Master', 'Level'],
        sound: 'Clean American amp model voiced after the Fender-style amp in Cory\'s touring rig. Bell-clear cleans with enhanced dynamic response. Pairs with the Cory Wong compressor and wah for the full signature tone.' },
      { name: 'Cory Wong The Amp Snob', type: 'Amp', realDevice: 'Archetype: Cory Wong X', params: ['Gain', 'Bass', 'Mid', 'Treble', 'Master', 'Presence', 'Level'],
        sound: 'Slightly pushed British-influenced amp for when the tone needs to bite. Tighter low-end than The Clean Machine, more midrange presence. Useful for lead work and funkier rhythm lines that need more aggression.' },
      { name: 'Cory Wong Cab 1 M', type: 'Cabinet', realDevice: 'Archetype: Cory Wong X', params: ['Mic', 'Position', 'Level'],
        sound: 'Mono IR cabinet capture 1 from Cory\'s rig. Pairs natively with The Clean Machine amp block. Mono output, standard mic placement.' },
      { name: 'Cory Wong Cab 2 M', type: 'Cabinet', realDevice: 'Archetype: Cory Wong X', params: ['Mic', 'Position', 'Level'],
        sound: 'Mono IR cabinet capture 2 — slightly different mic placement for an alternate tonal balance. Brighter and more open than Cab 1.' },
      { name: 'Cory Wong Cab 3 ST', type: 'Cabinet', realDevice: 'Archetype: Cory Wong X', params: ['Mic L', 'Mic R', 'Spread', 'Level'],
        sound: 'Stereo IR cabinet capture. Spreads the tone across the stereo field. Designed for stereo rigs and studio use where spatial width is important.' },
      { name: 'Cory Wong The 80s', type: 'Modulation', realDevice: 'Archetype: Cory Wong X', params: ['Rate', 'Depth', 'Mix', 'Level'],
        sound: 'Chorus / flanger hybrid tuned for 1980s pop and funk tones. The characteristic lush, detuned shimmer of that era. Subtle use adds width; higher depth gives full retro chorus textures.' },
      { name: 'Cory Wong Delay-y-y', type: 'Delay', realDevice: 'Archetype: Cory Wong X', params: ['Time', 'Feedback', 'Mix', 'Level'],
        sound: 'Warm digital delay with a slightly lo-fi repeat character. Designed for rhythmic dotted-eighth delay patterns typical of clean funk and neo-soul. The repeats have a natural rolloff that keeps them from cluttering the mix.' },
      { name: 'Cory Wong The Wash', type: 'Reverb', realDevice: 'Archetype: Cory Wong X', params: ['Decay', 'Pre-Delay', 'Mix', 'Level'],
        sound: 'Hall-style reverb with a smooth, non-washy tail. Designed to add air and space without smearing the attack — critical for rhythmically precise funk playing. Use lightly as ambience rather than a long wash.' },
      { name: 'Cory Wong The Wash Shimmer', type: 'Reverb', realDevice: 'Archetype: Cory Wong X', params: ['Decay', 'Shimmer', 'Pre-Delay', 'Mix', 'Level'],
        sound: 'The Wash reverb with added octave shimmer regeneration. Creates a celestial, pitch-shifting reverb tail. Best for ambient, slow-chord playing rather than rhythmic funk lines.' },
    ],
  },
};

// --- Main component -----------------------------------------------------------

export default function QuadCortexGuide() {
  const [activeTab, setActiveTab] = useState('amps');
  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', fontFamily: "'DM Sans', system-ui, sans-serif", color: '#111111' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:3px;background:#f5f5f5}
        ::-webkit-scrollbar-thumb{background:#999}
        .nt{font-family:'DM Mono','Courier New',monospace}
        .nb{font-family:'DM Sans',system-ui,sans-serif}

        /* Tab bar */
        .ntab{background:transparent;border:1px solid #bbb;color:#333;cursor:pointer;transition:all .15s;font-family:'DM Mono',monospace;letter-spacing:.07em;text-transform:uppercase;font-size:12px;padding:6px 13px;border-radius:2px;font-weight:700}
        .ntab:hover{border-color:#777;color:#111}
        .ntab-on{background:#1a1a1a!important;border-color:#1a1a1a!important;color:#f5f5f5!important}

        /* Cards */
        .ncard{background:#ffffff;border:1px solid #ddd;transition:border-color .12s;cursor:pointer}
        .ncard:hover{border-color:#888}
        .ncard-on{border-color:#2a7a5a!important;box-shadow:0 0 0 1px rgba(42,122,90,0.15)}

        /* Search */
        .nsearch{background:#fff;border:1px solid #ccc;color:#111111;outline:none;width:100%;font-family:'DM Sans',sans-serif;transition:border-color .15s;font-size:15px;font-weight:600}
        .nsearch:focus{border-color:#999}
        .nsearch::placeholder{color:#999}

        /* Filter pills */
        .npill{background:transparent;border:1px solid #bbb;color:#333;cursor:pointer;transition:all .12s;font-family:'DM Mono',monospace;letter-spacing:.05em;text-transform:uppercase;font-size:11px;padding:5px 12px;border-radius:2px}
        .npill:hover{border-color:#666;color:#111}
        .npill-on{background:#1a1a1a!important;border-color:#1a1a1a!important;color:#f5f5f5!important}

        /* Collapsible panels */
        .ncol{background:#ffffff;border:1px solid #ddd;overflow:hidden;margin-bottom:14px}
        .ncol-btn{background:transparent;border:none;cursor:pointer;width:100%;color:#111111;transition:background .12s;display:flex;align-items:center;justify-content:space-between;padding:15px 18px;text-align:left}
        .ncol-btn:hover{background:#f0f0f0}

        /* Param cards inside panels */
        .nparam{background:#f8f8f8;border:1px solid #e0e0e0;padding:14px}

        /* Colored type badges */
        .nbadge-amp{background:rgba(180,90,0,0.1);border:1px solid rgba(180,90,0,0.35);color:#8a4400;font-weight:700}
        .nbadge-cab{background:rgba(90,40,180,0.1);border:1px solid rgba(90,40,180,0.35);color:#4a1aa0;font-weight:700}
        .nbadge-drive{background:rgba(180,20,20,0.1);border:1px solid rgba(180,20,20,0.35);color:#991010;font-weight:700}
        .nbadge-comp{background:rgba(0,100,180,0.1);border:1px solid rgba(0,100,180,0.35);color:#004f8a;font-weight:700}
        .nbadge-mod{background:rgba(160,110,0,0.1);border:1px solid rgba(160,110,0,0.35);color:#7a5200;font-weight:700}
        .nbadge-reverb{background:rgba(0,120,100,0.1);border:1px solid rgba(0,120,100,0.35);color:#005a48;font-weight:700}
        .nbadge-delay{background:rgba(180,80,0,0.1);border:1px solid rgba(180,80,0,0.35);color:#8a3c00;font-weight:700}
        .nbadge-filter{background:rgba(80,140,0,0.1);border:1px solid rgba(80,140,0,0.35);color:#3a6600;font-weight:700}
        .nbadge-plugin{background:rgba(0,120,80,0.1);border:1px solid rgba(0,120,80,0.35);color:#005a38;font-weight:700}
        .nbadge-default{background:rgba(80,80,80,0.1);border:1px solid rgba(80,80,80,0.3);color:#444;font-weight:700}

        /* Accent & utility */
        .ntip-dot{width:5px;height:5px;background:#007850;border-radius:50%;flex-shrink:0;margin-top:7px}
        .npulse{animation:npulse 1.6s ease-in-out infinite}
        @keyframes npulse{0%,100%{opacity:.2}50%{opacity:.6}}
        .naccent{color:#005a38;font-weight:700}
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: '1px solid #ddd', padding: '28px 24px 22px' }}>
        <div style={{ maxWidth: 980, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 6 }}>
            <span className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.18em', textTransform: 'uppercase' }}>Neural Reference System</span>
            <span style={{ width: 32, height: 1, background: '#ccc', display: 'inline-block' }} />
            <span className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.12em' }}>CorOS 4.0</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <h1 className="nt" style={{ fontSize: 28, fontWeight: 700, color: '#0d0d0d', letterSpacing: '0.06em', margin: 0, textTransform: 'uppercase' }}>
              Quad Cortex
            </h1>
            <span className="nt" style={{ fontSize: 15, color: '#444', letterSpacing: '0.1em' }}>// Device Block Reference</span>
          </div>
          <p className="nb" style={{ color: '#444', fontSize: 12, marginTop: 8, letterSpacing: '0.03em', fontWeight: 600 }}>
            Amps · Cabs · Drives · Effects — parameters, signal chain notes &amp; pro tips
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 980, margin: '0 auto', padding: '0 24px 64px' }}>
        {/* Tab Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, padding: '20px 0 26px', borderBottom: '1px solid #ddd', marginBottom: 28 }}>
          {TAB_CONFIG.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className={`ntab${activeTab === t.id ? ' ntab-on' : ''}`}>
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "amps" ? <AmpView /> : activeTab === "cabs" ? <CabView /> : activeTab === "drives" ? <DriveView /> : <SectionView section={SECTIONS[activeTab]} tabId={activeTab} />}
      </div>
    </div>
  );
}

// --- Section view -------------------------------------------------------------

function SectionView({ section, tabId }) {
  const [paramOpen, setParamOpen] = useState(false);
  const [freqOpen, setFreqOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  return (
    <div>
      {/* Parameter Reference */}
      <div className="ncol">
        <button className="ncol-btn" onClick={() => setParamOpen(o => !o)}>
          <span className="nt" style={{ fontSize: 14, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444' }}>Parameter Reference</span>
          <span className="nt" style={{ fontSize: 14, color: '#444' }}>{paramOpen ? '▲' : '▼'}</span>
        </button>
        {paramOpen && (
          <div style={{ padding: '0 16px 16px', borderTop: '1px solid #e5e5e5' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 8, marginTop: 12 }}>
              {section.paramGuide.map((p, i) => (
                <div key={i} className="nparam">
                  <p className="nt" style={{ fontSize: 15, color: '#004d30', letterSpacing: '0.08em', margin: '0 0 5px', textTransform: 'uppercase' }}>{p.param}</p>
                  <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', margin: 0, lineHeight: 1.6 }}>{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* EQ Frequency Guide */}
      {tabId === 'eq' && section.freqGuide && (
        <div className="ncol">
          <button className="ncol-btn" onClick={() => setFreqOpen(o => !o)}>
            <span className="nt" style={{ fontSize: 14, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444' }}>Frequency Range Reference</span>
            <span className="nt" style={{ fontSize: 14, color: '#444' }}>{freqOpen ? '▲' : '▼'}</span>
          </button>
          {freqOpen && (
            <div style={{ padding: '0 16px 16px', borderTop: '1px solid #e5e5e5' }}>
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {section.freqGuide.map((f, i) => (
                  <div key={i} style={{ display: 'flex', gap: 16, background: '#f8f8f8', border: '1px solid #161616', padding: '10px 12px', alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 80 }}>
                      <p className="nt" style={{ fontSize: 15, color: '#004d30', margin: 0, letterSpacing: '0.06em' }}>{f.range}</p>
                      <p className="nt" style={{ fontSize: 15, color: '#444', margin: '2px 0 0', letterSpacing: '0.06em' }}>{f.name}</p>
                    </div>
                    <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', margin: 0, lineHeight: 1.6 }}>{f.tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pro Tips */}
      <div className="ncol">
        <button className="ncol-btn" onClick={() => setTipsOpen(o => !o)}>
          <span className="nt" style={{ fontSize: 14, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#444' }}>Pro Tips</span>
          <span className="nt" style={{ fontSize: 14, color: '#444' }}>{tipsOpen ? '▲' : '▼'}</span>
        </button>
        {tipsOpen && (
          <div style={{ padding: '0 16px 16px', borderTop: '1px solid #e5e5e5' }}>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {section.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div className="ntip-dot" />
                  <p className="nb" style={{ fontSize: 15, color: '#1a1a1a', margin: 0, lineHeight: 1.65 }}>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Effect Blocks */}
      <p className="nt" style={{ fontSize: 15, color: '#444', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 10 }}>Device Blocks</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {section.blocks.map((block, i) => (
          <BlockCard key={i} block={block} />
        ))}
      </div>
    </div>
  );
}

function BlockCard({ block }) {
  const [expanded, setExpanded] = useState(false);
  const [imgUrl, setImgUrl] = useState(undefined);
  const [imgLoading, setImgLoading] = useState(false);

  const handleClick = async () => {
    const next = !expanded;
    setExpanded(next);
    if (next && block.realDevice && imgUrl === undefined && !imgLoading) {
      setImgLoading(true);
      const url = await fetchGearImage(block.realDevice);
      setImgUrl(url);
      setImgLoading(false);
    }
  };

  const typeToBadge = t => {
    if (!t) return 'nbadge-default';
    const l = t.toLowerCase();
    if (l.includes('amp')) return 'nbadge-amp';
    if (l.includes('cab')) return 'nbadge-cab';
    if (l.includes('drive') || l.includes('overdrive') || l.includes('fuzz') || l.includes('dist')) return 'nbadge-drive';
    if (l.includes('comp')) return 'nbadge-comp';
    if (l.includes('reverb')) return 'nbadge-reverb';
    if (l.includes('delay')) return 'nbadge-delay';
    if (l.includes('mod') || l.includes('chorus') || l.includes('flange') || l.includes('phase')) return 'nbadge-mod';
    if (l.includes('filter') || l.includes('wah') || l.includes('eq')) return 'nbadge-filter';
    if (l.includes('plugin')) return 'nbadge-plugin';
    return 'nbadge-default';
  };

  return (
    <div className={`ncard${expanded ? ' ncard-on' : ''}`} onClick={handleClick} style={{ padding: '13px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
        <h3 className="nb" style={{ fontSize: 15, fontWeight: 800, color: '#0d0d0d', margin: 0, flex: 1 }}>{block.name}</h3>
        {block.type && <span className={`nt ${typeToBadge(block.type)}`} style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 8px' }}>{block.type}</span>}
      </div>
      {block.realDevice && <p className="nt" style={{ fontSize: 12, color: '#004d30', margin: '0 0 10px', letterSpacing: '0.04em', opacity: 0.75 }}>{block.realDevice}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {block.params.map((p, j) => (
          <span key={j} className="nt" style={{ fontSize: 11, color: '#444', background: '#f8f8f8', border: '1px solid #222', padding: '3px 8px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{p}</span>
        ))}
      </div>
      {expanded && (
        <div style={{ marginTop: 14, borderTop: '1px solid #e0e0e0', paddingTop: 14 }}>
          {imgLoading && <div className="npulse" style={{ width: '100%', height: 120, background: '#e8e8e8', marginBottom: 12 }} />}
          {!imgLoading && imgUrl && <img src={imgUrl} alt={block.realDevice} onClick={e => e.stopPropagation()} style={{ width: '100%', maxHeight: 180, objectFit: 'contain', background: '#f8f8f8', marginBottom: 12, display: 'block' }} />}
          <p className="nb" style={{ fontSize: 14, color: '#1a1a1a', margin: 0, lineHeight: 1.7 }}>{block.sound}</p>
        </div>
      )}
      <p className="nt" style={{ fontSize: 10, color: '#555', marginTop: 10, letterSpacing: '0.08em' }}>{expanded ? '// collapse' : '// expand'}</p>
    </div>
  );
}

// --- Amp and Drive views and components ---

function AmpView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGain, setFilterGain] = useState('all');
  const [filterGenre, setFilterGenre] = useState('all');

  const filtered = amps.filter(amp => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q ||
      amp.name.toLowerCase().includes(q) ||
      amp.realAmp.toLowerCase().includes(q) ||
      amp.sound.toLowerCase().includes(q) ||
      amp.lows.toLowerCase().includes(q) ||
      amp.mids.toLowerCase().includes(q) ||
      amp.highs.toLowerCase().includes(q);
    const matchesGain = filterGain === 'all' || amp.gain === filterGain;
    const matchesGenre = filterGenre === 'all' || amp.genres.includes(filterGenre);
    return matchesSearch && matchesGain && matchesGenre;
  });

  return (
    <>
      <ReferencePanel title="Amp Parameter Reference & Pro Tips" paramGuide={AMP_REFERENCE.paramGuide} tips={AMP_REFERENCE.tips} />
      <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search by QC name, real amp, sound, or EQ character..." />

      <FilterRow label="Genre" options={GENRE_CONFIG} active={filterGenre} onChange={setFilterGenre} />
      <FilterRow label="Gain" options={GAIN_CONFIG} active={filterGain} onChange={setFilterGain} />

      <p className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.1em', marginBottom: 12 }}>Showing {filtered.length} / {amps.length}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {filtered.map((amp, i) => (
          <ItemCard
            key={i}
            name={amp.name}
            subtitle={amp.realAmp}
            badgeKey={amp.gain}
            badgeConfig={GAIN_CONFIG}
            lows={amp.lows}
            mids={amp.mids}
            highs={amp.highs}
            sound={amp.sound}
            tags={amp.genres}
            tagConfig={GENRE_CONFIG}
            imageQuery={amp.realAmp}
          />
        ))}
      </div>

      {filtered.length === 0 && <EmptyState />}
    </>
  );
}

// ─── Drive view ───────────────────────────────────────────────────────────────

function DriveView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGain, setFilterGain] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const filtered = drives.filter(d => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = !q ||
      d.name.toLowerCase().includes(q) ||
      d.realPedal.toLowerCase().includes(q) ||
      d.sound.toLowerCase().includes(q) ||
      d.lows.toLowerCase().includes(q) ||
      d.mids.toLowerCase().includes(q) ||
      d.highs.toLowerCase().includes(q);
    const matchesGain = filterGain === 'all' || d.gain === filterGain;
    const matchesType = filterType === 'all' || d.type === filterType;
    return matchesSearch && matchesGain && matchesType;
  });

  return (
    <>
      <ReferencePanel title="Drive Pedal Parameter Reference & Pro Tips" paramGuide={DRIVE_REFERENCE.paramGuide} tips={DRIVE_REFERENCE.tips} />
      <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search by QC name, real pedal, sound, or EQ character..." />

      <FilterRow label="Type" options={TYPE_CONFIG} active={filterType} onChange={setFilterType} />
      <FilterRow label="Gain" options={GAIN_CONFIG} active={filterGain} onChange={setFilterGain} />

      <p className="nt" style={{ fontSize: 14, color: '#444', letterSpacing: '0.1em', marginBottom: 12 }}>Showing {filtered.length} / {drives.length}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {filtered.map((d, i) => (
          <ItemCard
            key={i}
            name={d.name}
            subtitle={d.realPedal}
            badgeKey={d.gain}
            badgeConfig={GAIN_CONFIG}
            lows={d.lows}
            mids={d.mids}
            highs={d.highs}
            sound={d.sound}
            tags={[d.type]}
            tagConfig={TYPE_CONFIG}
            imageQuery={d.realPedal}
          />
        ))}
      </div>

      {filtered.length === 0 && <EmptyState />}
    </>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div style={{ position: 'relative', marginBottom: 16 }}>
      <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#444', width: 14, height: 14 }} />
      <input type="text" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}
        className="nsearch" style={{ paddingLeft: 34, paddingRight: 14, paddingTop: 10, paddingBottom: 10, fontSize: 15 }} />
    </div>
  );
}

function FilterRow({ label, options, active, onChange }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <p className="nt" style={{ fontSize: 11, color: '#555', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 7 }}>{label}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        <button onClick={() => onChange('all')} className={`npill${active === 'all' ? ' npill-on' : ''}`}>All</button>
        {Object.entries(options).map(([key, cfg]) => (
          <button key={key} onClick={() => onChange(key)} className={`npill${active === key ? ' npill-on' : ''}`}>{cfg.label}</button>
        ))}
      </div>
    </div>
  );
}

function ItemCard({ name, subtitle, badgeKey, badgeConfig, lows, mids, highs, sound, tags, tagConfig, imageQuery }) {
  const [expanded, setExpanded] = useState(false);
  const [imgUrl, setImgUrl] = useState(undefined);
  const [imgLoading, setImgLoading] = useState(false);
  const badge = badgeConfig[badgeKey];

  const handleClick = async () => {
    const next = !expanded;
    setExpanded(next);
    if (next && imageQuery && imgUrl === undefined && !imgLoading) {
      setImgLoading(true);
      const url = await fetchGearImage(imageQuery);
      setImgUrl(url);
      setImgLoading(false);
    }
  };

  return (
    <div className={`ncard${expanded ? ' ncard-on' : ''}`} onClick={handleClick} style={{ padding: '13px 16px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 5 }}>
        <h3 className="nb" style={{ fontSize: 15, fontWeight: 800, color: '#0d0d0d', margin: 0 }}>{name}</h3>
        {badge && (
          <span className={`nt ${badge.badgeClass || 'nbadge-default'}`} style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', padding: '3px 8px' }}>
            {badge.label}
          </span>
        )}
      </div>
      <p className="nt" style={{ fontSize: 12, color: '#004d30', margin: '0 0 10px', letterSpacing: '0.04em', opacity: 0.75 }}>{subtitle}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, borderTop: '1px solid #e0e0e0', paddingTop: 9 }}>
        <EQBadge label="Lo" value={lows} />
        <EQBadge label="Mid" value={mids} />
        <EQBadge label="Hi" value={highs} />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginLeft: 'auto' }}>
          {tags.map(t => (
            <span key={t} className="nt" style={{ fontSize: 10, color: '#555', background: '#f8f8f8', border: '1px solid #222', padding: '3px 8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {tagConfig[t]?.label}
            </span>
          ))}
        </div>
      </div>
      {expanded && (
        <div style={{ marginTop: 14, borderTop: '1px solid #e0e0e0', paddingTop: 14 }}>
          {imgLoading && <div className="npulse" style={{ width: '100%', height: 120, background: '#e8e8e8', marginBottom: 12 }} />}
          {!imgLoading && imgUrl && <img src={imgUrl} alt={subtitle} onClick={e => e.stopPropagation()} style={{ width: '100%', maxHeight: 180, objectFit: 'contain', background: '#f8f8f8', marginBottom: 12, display: 'block' }} />}
          <p className="nb" style={{ fontSize: 14, color: '#1a1a1a', margin: 0, lineHeight: 1.7 }}>{sound}</p>
        </div>
      )}
      <p className="nt" style={{ fontSize: 10, color: '#555', marginTop: 10, letterSpacing: '0.08em' }}>{expanded ? '// collapse' : '// expand'}</p>
    </div>
  );
}

function EQBadge({ label, value }) {
  const colors = { Lo: '#64c8ff', Mid: '#ffc850', Hi: '#ff9060' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      <span className="nt" style={{ fontSize: 10, color: colors[label] || '#777', letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.7 }}>{label}</span>
      <span className="nb" style={{ fontSize: 13, color: '#555' }}>{value}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <p className="nt" style={{ color: '#444', fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase' }}>No results</p>
      <p className="nb" style={{ color: '#555', fontSize: 12, marginTop: 6 }}>Adjust search or filter selection</p>
    </div>
  );
}
