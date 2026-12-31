// Coach Toolista kopioidun tekstin lukeminen treeneiksi ja harjoitteiksi.
// Muoto: treeni alkaa rivillä "Harjoitussisältö"; harjoite = KATEGORIA isoilla kirjaimilla, "30 min", nimi ja ohje.

function onKategoria(r) {
  return r.length >= 4 && r.length <= 40 && r === r.toUpperCase() && /^[A-ZÅÄÖ][A-ZÅÄÖ /-]+$/.test(r);
}

function lueOhjelma(teksti) {
  const rivit = teksti.replace(/\r\n?|[\u2028\u2029]/g, "\n").replace(/[\u200b\u200c\u200d\ufeff\ufffc]/g, "")
    .replace(/\u00a0/g, " ").split("\n").map(r => r.trim());
  const seuraava = i => { do i++; while (i < rivit.length && !rivit[i]); return i; };
  const minuutit = r => { const m = /^(\d{1,3})\s*min$/i.exec(r || ""); return m ? +m[1] : null; };
  const treenit = [];
  let treeni = null, osio = null;
  const uusiTreeni = () => { treeni = { osiot: [] }; treenit.push(treeni); osio = null; };
  for (let i = 0; i < rivit.length; i++) {
    const r = rivit[i];
    if (/^harjoitussisältö$/i.test(r.normalize("NFC"))) { uusiTreeni(); continue; }
    const j = seuraava(i), min = minuutit(rivit[j]);
    const tuttu = /(LÄMMITTELY|HARJOITTELU|VERRYTTELY|PALAUTTELU)$/.test(r.normalize("NFC"));
    if (onKategoria(r.normalize("NFC")) && (min !== null || tuttu)) {
      // Toinen alkulämmittely ilman otsikkoa väliin tarkoittaa, että teksti sisältää seuraavan treenin.
      if (!treeni || (treeni.osiot.length && /^ALKULÄMMITTELY/.test(r.normalize("NFC")))) uusiTreeni();
      osio = { kategoria: r.normalize("NFC"), min, rivit: [] };
      treeni.osiot.push(osio);
      if (min !== null) i = j;
      continue;
    }
    if (osio) osio.rivit.push(r);
  }
  return treenit.filter(t => t.osiot.length).map(t => {
    const osiot = t.osiot.map(o => {
      const k = o.rivit.findIndex(Boolean);
      return {
        kategoria: o.kategoria, min: o.min,
        nimi: k < 0 ? o.kategoria.charAt(0) + o.kategoria.slice(1).toLowerCase() : o.rivit[k].replace(/:$/, ""),
        ohje: k < 0 ? "" : o.rivit.slice(k + 1).join("\n").replace(/\n{3,}/g, "\n\n").trim(),
      };
    });
    return { nimi: treeninNimi(osiot), osiot };
  });
}

// Treeni nimetään kahden ensimmäisen laji- tai fysiikkaharjoitteen mukaan, koska järjestys vaihtelee.
function treeninNimi(osiot) {
  const paa = osiot.filter(o => /^(LAJI|FYSIIKKA)/.test(o.kategoria));
  return (paa.length ? paa : osiot).slice(0, 2).map(o => o.nimi).join(" + ");
}

// Vihje siitä, mitä harjoitteesta kannattaa sanella.
function saneluvihje(o) {
  const s = (o.nimi + " " + o.ohje).toLowerCase();
  if (/LÄMMITTELY/.test(o.kategoria)) return "Halutessasi: mitä teit ja miltä tuntui";
  if (/^FYSIIKKA/.test(o.kategoria)) return "Esim. ”kolme kertaa kahdeksan, lisäpaino kymmenen kiloa, viimeinen sarja raskas”";
  if (/^LAJI/.test(o.kategoria)) {
    if (/repeater/i.test(o.nimi)) return "Esim. ”neljä sarjaa, puolikrimppi, kakskyt milliä, lisäpaino viisi kiloa, tauot kolme minuuttia, viimeinen sarja jäi neljään”";
    if (/lenkki|kestävyys|anaerob|aerob/.test(o.nimi.toLowerCase())) return "Kesto ja rasitus riittävät. Halutessasi: miltä tuntui";
    if (/reit|projekt|boulder|voima/.test(s)) return "Esim. ”kutosbee plus, kolme yritystä, meni läpi. Kutosseen projekti, viisi yritystä, ei mennyt”";
  }
  return "Esim. tehdyt liikkeet, toistot ja pitojen kestot";
}
