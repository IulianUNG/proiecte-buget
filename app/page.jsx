"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus, X, Calendar, Users, Receipt, ChevronRight, ChevronDown,
  Trash2, Edit3, Check, AlertTriangle, Clock, Wallet, ArrowLeft,
  CalendarClock, ListChecks, Search
} from "lucide-react";

// ---------- Helpers ----------

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const fmtBani = (n) => {
  const v = Number(n) || 0;
  return v.toLocaleString("ro-RO", { maximumFractionDigits: 0 }) + " €";
};

const fmtData = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return "—";
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric" });
};

const zilePanaLa = (iso) => {
  if (!iso) return null;
  const azi = new Date(); azi.setHours(0,0,0,0);
  const d = new Date(iso + "T00:00:00");
  return Math.round((d - azi) / 86400000);
};

const sumaFacturata = (proiect) =>
  (proiect.facturi || []).reduce((s, f) => s + (Number(f.suma) || 0), 0);

const progresPct = (proiect) => {
  const buget = Number(proiect.buget) || 0;
  if (buget <= 0) return 0;
  return Math.min(100, Math.round((sumaFacturata(proiect) / buget) * 100));
};

const statusCuloare = (pct) => {
  if (pct >= 95) return "var(--rosu)";
  if (pct >= 75) return "var(--portocaliu)";
  return "var(--verde)";
};

const deadlineUrgenta = (iso) => {
  const z = zilePanaLa(iso);
  if (z === null) return "neutru";
  if (z < 0) return "trecut";
  if (z <= 7) return "urgent";
  if (z <= 21) return "atentie";
  return "ok";
};

// ---------- Date inițiale: Plan Revenue (Backlog Axa 2) ----------

const seedData = () => {
  const azi = new Date();
  const plusZile = (n) => {
    const d = new Date(azi); d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  // Helper: construiește un proiect din datele tabelului "Proiecte Prioritizate după Urgența Facturării"
  const proiect = ({ nume, pm, buget, deFacturat, actiune, activitate, deadline }) => ({
    id: uid(),
    nume,
    client: nume.replace(/^ERP_/, "").replace(/_/g, " "),
    buget,
    deadline: deadline || undefined,
    echipa: pm.split("+").map(s => s.trim()),
    facturi: [],
    deFacturat: deFacturat > 0 ? [{ id: uid(), suma: deFacturat, descriere: actiune }] : [],
    activitati: activitate ? [{ id: uid(), tip: "task", titlu: activitate, data: deadline || undefined }] : [],
  });

  return [
    proiect({
      nume: "ERP_ANNA_PROD", pm: "Alex Nastase",
      buget: 96073, deFacturat: 70401,
      actiune: "Resurse stabilite pentru a termina în timp util",
      activitate: "Menținem ritmul de livrare",
    }),
    proiect({
      nume: "ERP_NANO_CORE", pm: "Marius Oprescu",
      buget: 75715, deFacturat: 67893,
      actiune: "Facturare 29.500 EUR în iulie, după acceptanța fazei de analiză",
      activitate: "Acceptanță fază analiză", deadline: plusZile(20),
    }),
    proiect({
      nume: "ERP_ARKA_PROD", pm: "Alex Nastase+Daniel Toma",
      buget: 61625, deFacturat: 51840,
      actiune: "Escaladare management la client — așteptăm răspuns pentru reluare",
      activitate: "Redeschidere discuții — reluare proiect sep-oct",
    }),
    proiect({
      nume: "ERP_MICROSIN_CORE", pm: "Marius Oprescu+Alexandra Brad",
      buget: 60275, deFacturat: 56509,
      actiune: "Facturare iunie-iulie 15k la transmiterea specificației",
      activitate: "Validare specificații, terminăm luna iunie", deadline: plusZile(12),
    }),
    proiect({
      nume: "ERP_MICROSIN_PROD", pm: "Marius Oprescu+Gheorghita Mazareanu",
      buget: 38776, deFacturat: 87053,
      actiune: "Facturare iunie-iulie 15k la transmiterea specificației",
      activitate: "Specificație WMS — terminăm luna iunie", deadline: plusZile(12),
    }),
    proiect({
      nume: "ERP_DIVERSINST_CORE", pm: "Marius Oprescu+Alexandra B",
      buget: 23993, deFacturat: 43674,
      actiune: "GoLive 01.07 → PV → factură 22k, de obținut PV",
      activitate: "Go Live conform grafic", deadline: plusZile(13),
    }),
    proiect({
      nume: "ERP_RADIX_UPG_PROD", pm: "Ghe.Mazareanu+Dinu+Stefan",
      buget: 20892, deFacturat: 18921,
      actiune: "Proiect în faza de instalare",
      activitate: "Menținem ritmul de instalare",
    }),
    proiect({
      nume: "ERP_BOGARTST_ARMAOR", pm: "Marius Oprescu",
      buget: 17760, deFacturat: 0,
      actiune: "",
      activitate: "După terminarea upgrade-urilor, continuăm discuțiile pentru începerea proiectului",
    }),
    proiect({
      nume: "ERP_SEGULA_CORE", pm: "Marius Oprescu",
      buget: 12316, deFacturat: 14314,
      actiune: "Push pentru a intra Live cu Contabilitatea pe 01.07",
      activitate: "Go Live Contabilitate", deadline: plusZile(13),
    }),
    proiect({
      nume: "ERP_SEGULA_PROD", pm: "Marius Oprescu+Ghe Mazareanu",
      buget: 12016, deFacturat: 26770,
      actiune: "Proiect legat de Core — după Live se închide codul",
      activitate: "Închidere cod după Live Core",
    }),
    proiect({
      nume: "ERP_CRESCENDO_POSTC", pm: "Alex Nastase+Marius O",
      buget: 11735, deFacturat: 445,
      actiune: "Finalizat, pentru audit — activități la cerere din bugetul rămas",
      activitate: "Audit final",
    }),
    proiect({
      nume: "ERP_WINE_CR", pm: "Daniel Toma",
      buget: 10892, deFacturat: 15050,
      actiune: "Proiect de CR-uri, facturare 50% la început și 50% la sfârșit",
      activitate: "Facturare a doua tranșă (50%)",
    }),
    proiect({
      nume: "ERP_BOGARTBM_FIELD", pm: "Marius Oprescu",
      buget: 9914, deFacturat: 4976,
      actiune: "Proiect în derulare, în grafic — facem configurări",
      activitate: "Configurări în curs",
    }),
    proiect({
      nume: "ERP_INVICTUS_CORE", pm: "Alex N+Daniel Toma",
      buget: 5502, deFacturat: 15996,
      actiune: "Push pentru a intra în Go Live la 01.07",
      activitate: "Go Live", deadline: plusZile(13),
    }),
    proiect({
      nume: "ERP_POPECI_AUDIT", pm: "Marius Oprescu",
      buget: 5000, deFacturat: 7800,
      actiune: "Facem specificația",
      activitate: "Finalizare specificație",
    }),
    proiect({
      nume: "ERP_INVICTUS_PROD", pm: "Alex N+Stefan Ungureanu",
      buget: 4788, deFacturat: 12163,
      actiune: "Push pentru a intra în Go Live la 01.07",
      activitate: "Go Live", deadline: plusZile(13),
    }),
    proiect({
      nume: "ERP_POLIMED_UPG", pm: "Alexandra Brad+Marius O",
      buget: 4502, deFacturat: 19618,
      actiune: "Proiect finalizat pe 11.06, PV trimis",
      activitate: "Așteptare semnare PV",
    }),
    proiect({
      nume: "ERP_POLIMED_CALITATE", pm: "Alexandra B+Mazareanu Ghe",
      buget: 3540, deFacturat: 0,
      actiune: "",
      activitate: "Marim ritmul — facem upgrade/hotfix",
    }),
    proiect({
      nume: "ERP_OMNIAPLAS_LIVE23", pm: "Alex N+Daniel Toma",
      buget: 2039, deFacturat: 3421,
      actiune: "Cerințe între 1-3k lunar",
      activitate: "Cerințe lunare client",
    }),
    proiect({
      nume: "ERP_VERTATEL_CORE", pm: "Marius O+Alexandra B",
      buget: 1976, deFacturat: 17825,
      actiune: "Încercăm să obținem PV final — s-a trimis contract ST",
      activitate: "Obținere PV final",
    }),
    proiect({
      nume: "ERP_INVICTUS_CR", pm: "Alex N+Daniel Toma",
      buget: 568, deFacturat: 29815,
      actiune: "AA cu CR-uri, se facturează la Go Live",
      activitate: "Go Live → facturare",
    }),
    proiect({
      nume: "ERP_ANNA_UPG", pm: "Catalin Roman+Claudia Tataru",
      buget: 48833, deFacturat: 39627,
      actiune: "Sprint 40h/lună → acceptanță Aug → factură 39,627 EUR. Legat de CUW și Crescendo",
      activitate: "Acceptanță client", deadline: plusZile(50),
    }),
    proiect({
      nume: "ST ERP_RADIC_UPG", pm: "Catalin+Claudia",
      buget: 34940, deFacturat: 0,
      actiune: "",
      activitate: "Proiect în derulare",
    }),
    proiect({
      nume: "ERP_DAWBENTA_UPG", pm: "Sorin Dumitrascu",
      buget: 23900, deFacturat: 18200,
      actiune: "Accelerare — finalizare iulie → factură 18,200 EUR",
      activitate: "UAT client", deadline: plusZile(13),
    }),
  ];
};

// ---------- Storage hook (API propriu -> Supabase) ----------

function useProiecte() {
  const [proiecte, setProiecte] = useState(null);
  const [eroare, setEroare] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/proiecte");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Eroare la încărcare");
        const data = (json.proiecte && json.proiecte.length > 0) ? json.proiecte : seedData();
        setProiecte(data);
        // Dacă baza era goală, populăm cu datele inițiale ca să nu pară vidă
        if (!json.proiecte || json.proiecte.length === 0) {
          fetch("/api/proiecte", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ proiecte: data }),
          }).catch(() => {});
        }
      } catch (e) {
        setEroare("Nu m-am putut conecta la baza de date. Verifică cheile Supabase din .env.");
        setProiecte(seedData());
      }
    })();
  }, []);

  const salveaza = useCallback(async (next) => {
    setProiecte(next);
    try {
      const res = await fetch("/api/proiecte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proiecte: next }),
      });
      if (!res.ok) throw new Error();
      setEroare(null);
    } catch (e) {
      setEroare("Nu am putut salva — verifică conexiunea.");
    }
  }, []);

  return { proiecte, salveaza, eroare, setEroare };
}

// ---------- UI bits ----------

function BaraProgres({ pct, culoare }) {
  return (
    <div className="bara-progres">
      <div className="bara-progres-fill" style={{ width: `${pct}%`, background: culoare }} />
    </div>
  );
}

function Pastila({ children, ton = "neutru" }) {
  return <span className={`pastila pastila-${ton}`}>{children}</span>;
}

function tonDinUrgenta(u) {
  if (u === "trecut") return "rosu";
  if (u === "urgent") return "rosu";
  if (u === "atentie") return "portocaliu";
  return "verde";
}

function textDeadline(iso) {
  const z = zilePanaLa(iso);
  if (z === null) return "Fără termen";
  if (z < 0) return `Întârziat ${Math.abs(z)} zile`;
  if (z === 0) return "Astăzi";
  if (z === 1) return "Mâine";
  return `În ${z} zile`;
}

// ---------- Dashboard ----------

function Dashboard({ proiecte, onOpen }) {
  const [cautare, setCautare] = useState("");

  const bugetTotal = proiecte.reduce((s, p) => s + (Number(p.buget) || 0), 0);
  const facturatTotal = proiecte.reduce((s, p) => s + sumaFacturata(p), 0);
  const deFacturatTotal = proiecte.reduce(
    (s, p) => s + (p.deFacturat || []).reduce((a, f) => a + (Number(f.suma) || 0), 0), 0
  );
  const pctGlobal = bugetTotal > 0 ? Math.round((facturatTotal / bugetTotal) * 100) : 0;

  const deadlineApropiate = [...proiecte]
    .filter(p => p.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5);

  const activitatiViitoare = proiecte
    .flatMap(p => (p.activitati || []).map(a => ({ ...a, proiect: p.nume, proiectId: p.id })))
    .filter(a => a.data && zilePanaLa(a.data) >= -1)
    .sort((a, b) => new Date(a.data) - new Date(b.data))
    .slice(0, 6);

  const termen = cautare.trim().toLowerCase();
  const proiecteFiltrate = termen
    ? proiecte.filter(p => {
        const inNume = (p.nume || "").toLowerCase().includes(termen);
        const inClient = (p.client || "").toLowerCase().includes(termen);
        const inEchipa = (p.echipa || []).some(m => m.toLowerCase().includes(termen));
        return inNume || inClient || inEchipa;
      })
    : proiecte;

  return (
    <div className="dashboard">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Buget total proiecte</span>
          <span className="kpi-value">{fmtBani(bugetTotal)}</span>
        </div>
        <div className="kpi-card kpi-verde">
          <span className="kpi-label">Facturat până acum</span>
          <span className="kpi-value">{fmtBani(facturatTotal)}</span>
          <span className="kpi-sub">{pctGlobal}% din buget</span>
        </div>
        <div className="kpi-card kpi-portocaliu">
          <span className="kpi-label">De facturat</span>
          <span className="kpi-value">{fmtBani(deFacturatTotal)}</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Proiecte active</span>
          <span className="kpi-value">{proiecte.length}</span>
        </div>
      </div>

      <div className="dashboard-cols">
        <div className="dashboard-col">
          <h3 className="sectiune-titlu"><CalendarClock size={16} /> Deadline-uri apropiate</h3>
          {deadlineApropiate.length === 0 && <p className="text-muted">Niciun deadline setat.</p>}
          <div className="lista-mini">
            {deadlineApropiate.map(p => {
              const u = deadlineUrgenta(p.deadline);
              return (
                <button key={p.id} className="mini-rand" onClick={() => onOpen(p.id)}>
                  <span className="mini-rand-nume">{p.nume}</span>
                  <Pastila ton={tonDinUrgenta(u)}>{textDeadline(p.deadline)}</Pastila>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dashboard-col">
          <h3 className="sectiune-titlu"><ListChecks size={16} /> Ce urmează</h3>
          {activitatiViitoare.length === 0 && <p className="text-muted">Nimic programat.</p>}
          <div className="lista-mini">
            {activitatiViitoare.map(a => (
              <button key={a.id} className="mini-rand" onClick={() => onOpen(a.proiectId)}>
                <div className="mini-rand-text">
                  <span className="mini-rand-nume">{a.titlu}</span>
                  <span className="mini-rand-sub">{a.proiect}</span>
                </div>
                <Pastila ton="neutru">{fmtData(a.data)}</Pastila>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="proiecte-head-row">
        <h3 className="sectiune-titlu" style={{ margin: 0 }}>Toate proiectele</h3>
        <div className="search-box">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Caută după proiect, client sau persoană..."
            value={cautare}
            onChange={e => setCautare(e.target.value)}
          />
          {cautare && (
            <button className="search-clear" onClick={() => setCautare("")} aria-label="Șterge căutarea">
              <X size={14} />
            </button>
          )}
        </div>
      </div>
      {termen && (
        <p className="text-muted-sm" style={{ margin: "0 0 10px" }}>
          {proiecteFiltrate.length} {proiecteFiltrate.length === 1 ? "rezultat" : "rezultate"} pentru „{cautare}"
        </p>
      )}
      <div className="proiecte-grid">
        {proiecteFiltrate.map(p => {
          const pct = progresPct(p);
          const culoare = statusCuloare(pct);
          const u = deadlineUrgenta(p.deadline);
          return (
            <button key={p.id} className="proiect-card" onClick={() => onOpen(p.id)}>
              <div className="proiect-card-head">
                <span className="proiect-card-nume">{p.nume}</span>
                <ChevronRight size={16} className="chev" />
              </div>
              <span className="proiect-card-client">{p.client}</span>
              <BaraProgres pct={pct} culoare={culoare} />
              <div className="proiect-card-row">
                <span className="cifre-mono">{fmtBani(sumaFacturata(p))}</span>
                <span className="text-muted-sm">din {fmtBani(p.buget)}</span>
              </div>
              <div className="proiect-card-foot">
                <Pastila ton={tonDinUrgenta(u)}>{textDeadline(p.deadline)}</Pastila>
                <span className="echipa-mini"><Users size={13} /> {(p.echipa || []).length}</span>
              </div>
            </button>
          );
        })}
        {termen && proiecteFiltrate.length === 0 && (
          <p className="text-muted">Niciun proiect nu corespunde căutării „{cautare}".</p>
        )}
      </div>
    </div>
  );
}

// ---------- Listă editabilă generică (facturi / de facturat / activități / echipă) ----------

function SectiuneFacturi({ titlu, icon, items, onAdd, onRemove, placeholderDescriere }) {
  const [descriere, setDescriere] = useState("");
  const [suma, setSuma] = useState("");
  const [data, setData] = useState("");

  const adauga = () => {
    if (!descriere.trim()) return;
    onAdd({ id: uid(), descriere: descriere.trim(), suma: Number(suma) || 0, data: data || undefined });
    setDescriere(""); setSuma(""); setData("");
  };

  const total = items.reduce((s, i) => s + (Number(i.suma) || 0), 0);

  return (
    <div className="panou">
      <div className="panou-head">
        <h3 className="sectiune-titlu">{icon} {titlu}</h3>
        <span className="cifre-mono panou-total">{fmtBani(total)}</span>
      </div>
      <div className="lista-itemi">
        {items.map(it => (
          <div key={it.id} className="item-rand">
            <div className="item-rand-text">
              <span>{it.descriere}</span>
              {it.data && <span className="text-muted-sm">{fmtData(it.data)}</span>}
            </div>
            <span className="cifre-mono">{fmtBani(it.suma)}</span>
            <button className="btn-icon-mic" onClick={() => onRemove(it.id)} aria-label="Șterge">
              <X size={14} />
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-muted">Nimic adăugat încă.</p>}
      </div>
      <div className="form-rapid">
        <input
          placeholder={placeholderDescriere}
          value={descriere}
          onChange={e => setDescriere(e.target.value)}
          className="input"
        />
        <input
          placeholder="Sumă (EUR)"
          type="number"
          value={suma}
          onChange={e => setSuma(e.target.value)}
          className="input input-suma"
        />
        <input
          type="date"
          value={data}
          onChange={e => setData(e.target.value)}
          className="input input-data"
        />
        <button className="btn-mic" onClick={adauga}><Plus size={15} /></button>
      </div>
    </div>
  );
}

function SectiuneActivitati({ activitati, onAdd, onRemove }) {
  const [titlu, setTitlu] = useState("");
  const [tip, setTip] = useState("meeting");
  const [data, setData] = useState("");

  const adauga = () => {
    if (!titlu.trim()) return;
    onAdd({ id: uid(), titlu: titlu.trim(), tip, data: data || undefined });
    setTitlu(""); setData("");
  };

  const tipLabel = { meeting: "Întâlnire", task: "Sarcină", deadline: "Termen" };

  const sortate = [...activitati].sort((a, b) => {
    if (!a.data) return 1;
    if (!b.data) return -1;
    return new Date(a.data) - new Date(b.data);
  });

  return (
    <div className="panou">
      <h3 className="sectiune-titlu"><ListChecks size={16} /> Ce urmează să se facă</h3>
      <div className="lista-itemi">
        {sortate.map(a => {
          const u = deadlineUrgenta(a.data);
          return (
            <div key={a.id} className="item-rand">
              <Pastila ton="neutru">{tipLabel[a.tip] || a.tip}</Pastila>
              <div className="item-rand-text">
                <span>{a.titlu}</span>
              </div>
              {a.data && <Pastila ton={tonDinUrgenta(u)}>{fmtData(a.data)}</Pastila>}
              <button className="btn-icon-mic" onClick={() => onRemove(a.id)} aria-label="Șterge">
                <X size={14} />
              </button>
            </div>
          );
        })}
        {activitati.length === 0 && <p className="text-muted">Nimic programat încă.</p>}
      </div>
      <div className="form-rapid">
        <select value={tip} onChange={e => setTip(e.target.value)} className="input input-select">
          <option value="meeting">Întâlnire</option>
          <option value="task">Sarcină</option>
          <option value="deadline">Termen</option>
        </select>
        <input
          placeholder="Ce trebuie făcut..."
          value={titlu}
          onChange={e => setTitlu(e.target.value)}
          className="input"
        />
        <input type="date" value={data} onChange={e => setData(e.target.value)} className="input input-data" />
        <button className="btn-mic" onClick={adauga}><Plus size={15} /></button>
      </div>
    </div>
  );
}

function SectiuneEchipa({ echipa, onAdd, onRemove }) {
  const [nume, setNume] = useState("");
  const adauga = () => {
    if (!nume.trim()) return;
    onAdd(nume.trim());
    setNume("");
  };
  return (
    <div className="panou">
      <h3 className="sectiune-titlu"><Users size={16} /> Echipă</h3>
      <div className="echipa-lista">
        {echipa.map((persoana, i) => (
          <span key={i} className="echipa-tag">
            {persoana}
            <button onClick={() => onRemove(i)} aria-label="Scoate din echipă"><X size={12} /></button>
          </span>
        ))}
        {echipa.length === 0 && <p className="text-muted">Niciun membru adăugat.</p>}
      </div>
      <div className="form-rapid">
        <input
          placeholder="Nume persoană..."
          value={nume}
          onChange={e => setNume(e.target.value)}
          onKeyDown={e => e.key === "Enter" && adauga()}
          className="input"
        />
        <button className="btn-mic" onClick={adauga}><Plus size={15} /></button>
      </div>
    </div>
  );
}

// ---------- Vedere proiect ----------

function VedereProiect({ proiect, onBack, onUpdate, onDelete }) {
  const [editNume, setEditNume] = useState(false);
  const [nume, setNume] = useState(proiect.nume);
  const [client, setClient] = useState(proiect.client);
  const [buget, setBuget] = useState(proiect.buget);
  const [deadline, setDeadline] = useState(proiect.deadline || "");
  const [confirmStergere, setConfirmStergere] = useState(false);

  useEffect(() => {
    setNume(proiect.nume); setClient(proiect.client);
    setBuget(proiect.buget); setDeadline(proiect.deadline || "");
  }, [proiect.id]);

  const patch = (fields) => onUpdate({ ...proiect, ...fields });

  const pct = progresPct(proiect);
  const culoare = statusCuloare(pct);
  const u = deadlineUrgenta(proiect.deadline);

  return (
    <div className="vedere-proiect">
      <button className="btn-link" onClick={onBack}><ArrowLeft size={15} /> Înapoi la toate proiectele</button>

      <div className="proiect-header">
        <div className="proiect-header-titlu">
          {editNume ? (
            <input
              className="input input-titlu"
              value={nume}
              autoFocus
              onChange={e => setNume(e.target.value)}
              onBlur={() => { patch({ nume }); setEditNume(false); }}
              onKeyDown={e => e.key === "Enter" && e.currentTarget.blur()}
            />
          ) : (
            <h2 onClick={() => setEditNume(true)} className="proiect-titlu" title="Click pentru a edita">
              {proiect.nume} <Edit3 size={14} className="icon-edit" />
            </h2>
          )}
          <input
            className="input input-client"
            value={client}
            placeholder="Nume client"
            onChange={e => setClient(e.target.value)}
            onBlur={() => patch({ client })}
          />
        </div>
        <button className="btn-danger-ghost" onClick={() => setConfirmStergere(true)}>
          <Trash2 size={15} /> Șterge proiect
        </button>
      </div>

      {confirmStergere && (
        <div className="confirm-box">
          <AlertTriangle size={16} />
          <span>Sigur ștergi proiectul „{proiect.nume}"? Acțiunea nu poate fi anulată.</span>
          <button className="btn-mic btn-danger" onClick={() => onDelete(proiect.id)}>Șterge definitiv</button>
          <button className="btn-mic btn-ghost" onClick={() => setConfirmStergere(false)}>Anulează</button>
        </div>
      )}

      <div className="proiect-stat-bar">
        <div className="stat-bloc">
          <label>Buget total</label>
          <div className="stat-bloc-input">
            <input
              type="number"
              className="input cifre-mono"
              value={buget}
              onChange={e => setBuget(e.target.value)}
              onBlur={() => patch({ buget: Number(buget) || 0 })}
            />
            <span className="unitate">EUR</span>
          </div>
        </div>
        <div className="stat-bloc">
          <label>Termen proiect</label>
          <input
            type="date"
            className="input"
            value={deadline}
            onChange={e => { setDeadline(e.target.value); patch({ deadline: e.target.value }); }}
          />
        </div>
        <div className="stat-bloc stat-bloc-progres">
          <label>Progres facturare — {pct}%</label>
          <BaraProgres pct={pct} culoare={culoare} />
          <div className="stat-bloc-cifre">
            <span className="cifre-mono">{fmtBani(sumaFacturata(proiect))}</span>
            <span className="text-muted-sm">facturat din {fmtBani(proiect.buget)}</span>
          </div>
        </div>
      </div>

      <div className="panouri-grid">
        <SectiuneFacturi
          titlu="Facturat — ce s-a facturat"
          icon={<Receipt size={16} />}
          items={proiect.facturi || []}
          placeholderDescriere="Pentru ce a fost factura..."
          onAdd={(item) => patch({ facturi: [...(proiect.facturi || []), item] })}
          onRemove={(id) => patch({ facturi: (proiect.facturi || []).filter(f => f.id !== id) })}
        />
        <SectiuneFacturi
          titlu="Urmează să se factureze"
          icon={<Wallet size={16} />}
          items={proiect.deFacturat || []}
          placeholderDescriere="Ce urmează să fie facturat..."
          onAdd={(item) => patch({ deFacturat: [...(proiect.deFacturat || []), item] })}
          onRemove={(id) => patch({ deFacturat: (proiect.deFacturat || []).filter(f => f.id !== id) })}
        />
        <SectiuneActivitati
          activitati={proiect.activitati || []}
          onAdd={(item) => patch({ activitati: [...(proiect.activitati || []), item] })}
          onRemove={(id) => patch({ activitati: (proiect.activitati || []).filter(a => a.id !== id) })}
        />
        <SectiuneEchipa
          echipa={proiect.echipa || []}
          onAdd={(nume) => patch({ echipa: [...(proiect.echipa || []), nume] })}
          onRemove={(i) => patch({ echipa: (proiect.echipa || []).filter((_, idx) => idx !== i) })}
        />
      </div>
    </div>
  );
}

// ---------- Form proiect nou ----------

function ProiectNouModal({ onClose, onCreate }) {
  const [nume, setNume] = useState("");
  const [client, setClient] = useState("");
  const [buget, setBuget] = useState("");
  const [deadline, setDeadline] = useState("");

  const creeaza = () => {
    if (!nume.trim()) return;
    onCreate({
      id: uid(),
      nume: nume.trim(),
      client: client.trim(),
      buget: Number(buget) || 0,
      deadline: deadline || undefined,
      echipa: [],
      facturi: [],
      deFacturat: [],
      activitati: [],
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Proiect nou</h3>
          <button className="btn-icon-mic" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-form">
          <label>Nume proiect</label>
          <input className="input" autoFocus value={nume} onChange={e => setNume(e.target.value)} placeholder="ex: Rebranding companie" />
          <label>Client</label>
          <input className="input" value={client} onChange={e => setClient(e.target.value)} placeholder="ex: Compania SRL" />
          <label>Buget (EUR)</label>
          <input className="input" type="number" value={buget} onChange={e => setBuget(e.target.value)} placeholder="0" />
          <label>Termen (deadline)</label>
          <input className="input" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
        </div>
        <div className="modal-foot">
          <button className="btn-ghost" onClick={onClose}>Anulează</button>
          <button className="btn-primar" onClick={creeaza}><Plus size={15} /> Creează proiect</button>
        </div>
      </div>
    </div>
  );
}

// ---------- App ----------

export default function App() {
  const { proiecte, salveaza, eroare } = useProiecte();
  const [vedere, setVedere] = useState("dashboard");
  const [proiectActivId, setProiectActivId] = useState(null);
  const [modalNou, setModalNou] = useState(false);

  if (proiecte === null) {
    return <div className="app-shell loading-shell"><div className="spinner" /></div>;
  }

  const proiectActiv = proiecte.find(p => p.id === proiectActivId);

  const openProiect = (id) => { setProiectActivId(id); setVedere("proiect"); };
  const backDashboard = () => { setVedere("dashboard"); setProiectActivId(null); };

  const updateProiect = (next) => {
    salveaza(proiecte.map(p => p.id === next.id ? next : p));
  };
  const deleteProiect = (id) => {
    salveaza(proiecte.filter(p => p.id !== id));
    backDashboard();
  };
  const createProiect = (nou) => {
    salveaza([nou, ...proiecte]);
    setModalNou(false);
    openProiect(nou.id);
  };

  return (
    <div className="app-shell">
      <style>{CSS}</style>
      <header className="topbar">
        <div className="topbar-brand">
          <span className="brand-mark">P/B</span>
          <span className="brand-text">Proiecte &amp; Buget</span>
        </div>
        <button className="btn-primar" onClick={() => setModalNou(true)}>
          <Plus size={15} /> Proiect nou
        </button>
      </header>

      {eroare && <div className="banner-eroare">{eroare}</div>}

      <main className="continut">
        {vedere === "dashboard" && (
          <Dashboard proiecte={proiecte} onOpen={openProiect} />
        )}
        {vedere === "proiect" && proiectActiv && (
          <VedereProiect
            proiect={proiectActiv}
            onBack={backDashboard}
            onUpdate={updateProiect}
            onDelete={deleteProiect}
          />
        )}
      </main>

      {modalNou && (
        <ProiectNouModal onClose={() => setModalNou(false)} onCreate={createProiect} />
      )}
    </div>
  );
}

// ---------- CSS ----------

const CSS = `
:root {
  --hartie: #F6F3EC;
  --hartie-card: #FFFFFF;
  --tinta: #1F2D28;
  --verde: #2E6B57;
  --verde-deep: #1F4D3E;
  --portocaliu: #C9712A;
  --rosu: #B23B2E;
  --linie: #E3DDCB;
  --text-slab: #6B6456;
  --mono: 'IBM Plex Mono', 'SF Mono', Menlo, monospace;
  --sans: 'IBM Plex Sans', 'Inter', -apple-system, sans-serif;
}

* { box-sizing: border-box; }

.app-shell {
  font-family: var(--sans);
  background: var(--hartie);
  color: var(--tinta);
  min-height: 100vh;
  width: 100%;
}

.loading-shell { display:flex; align-items:center; justify-content:center; }
.spinner { width:28px; height:28px; border:3px solid var(--linie); border-top-color: var(--verde); border-radius:50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.topbar {
  display:flex; align-items:center; justify-content:space-between;
  padding: 18px 28px;
  border-bottom: 1px solid var(--linie);
  background: var(--hartie);
}
.topbar-brand { display:flex; align-items:center; gap:10px; }
.brand-mark {
  font-family: var(--mono); font-weight:600; font-size: 13px;
  background: var(--verde-deep); color: #fff;
  padding: 5px 8px; border-radius: 5px; letter-spacing: 0.5px;
}
.brand-text { font-weight: 600; font-size: 16px; letter-spacing: -0.2px; }

.continut { padding: 28px; max-width: 1180px; margin: 0 auto; }

.banner-eroare { background: #FBE4DF; color: var(--rosu); padding: 10px 28px; font-size: 13px; }

/* KPI */
.kpi-grid { display:grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 28px; }
.kpi-card {
  background: var(--hartie-card); border: 1px solid var(--linie); border-radius: 10px;
  padding: 16px 18px; display:flex; flex-direction:column; gap: 4px;
}
.kpi-label { font-size: 12px; color: var(--text-slab); }
.kpi-value { font-family: var(--mono); font-size: 24px; font-weight: 600; letter-spacing: -0.5px; }
.kpi-sub { font-size: 12px; color: var(--verde-deep); font-weight: 600; }
.kpi-verde .kpi-value { color: var(--verde-deep); }
.kpi-portocaliu .kpi-value { color: var(--portocaliu); }

.dashboard-cols { display:grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.dashboard-col { background: var(--hartie-card); border:1px solid var(--linie); border-radius: 10px; padding: 16px 18px; }

.sectiune-titlu { display:flex; align-items:center; gap:7px; font-size: 13px; font-weight:600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-slab); margin: 0 0 12px; }

.lista-mini { display:flex; flex-direction:column; gap: 6px; }
.mini-rand {
  display:flex; align-items:center; justify-content:space-between; gap: 10px;
  background: transparent; border: none; border-radius: 7px; padding: 8px 8px;
  cursor: pointer; text-align:left; width:100%; font-family: var(--sans);
}
.mini-rand:hover { background: var(--hartie); }
.mini-rand-nume { font-size: 13.5px; font-weight: 500; }
.mini-rand-text { display:flex; flex-direction:column; gap:1px; }
.mini-rand-sub { font-size: 11.5px; color: var(--text-slab); }
.text-muted { color: var(--text-slab); font-size: 13px; }
.text-muted-sm { color: var(--text-slab); font-size: 11.5px; }

.proiecte-grid { display:grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 10px; }

.proiecte-head-row { display:flex; align-items:center; justify-content:space-between; gap: 16px; margin-top: 28px; margin-bottom: 4px; flex-wrap: wrap; }
.search-box { position: relative; display:flex; align-items:center; min-width: 260px; }
.search-icon { position: absolute; left: 10px; color: var(--text-slab); pointer-events:none; }
.search-input {
  width: 100%; font-family: var(--sans); font-size: 13px;
  border: 1px solid var(--linie); border-radius: 8px;
  padding: 8px 32px 8px 32px; background: var(--hartie-card); color: var(--tinta);
}
.search-input:focus { outline: none; border-color: var(--verde); }
.search-clear {
  position: absolute; right: 6px; display:flex; align-items:center; justify-content:center;
  background:none; border:none; color: var(--text-slab); cursor:pointer; padding: 4px; border-radius: 5px;
}
.search-clear:hover { background: var(--linie); color: var(--rosu); }

.proiect-card {
  background: var(--hartie-card); border: 1px solid var(--linie); border-radius: 12px;
  padding: 16px; text-align:left; cursor: pointer; display:flex; flex-direction:column; gap: 10px;
  font-family: var(--sans); transition: border-color 0.15s, transform 0.1s;
}
.proiect-card:hover { border-color: var(--verde); }
.proiect-card:active { transform: scale(0.99); }
.proiect-card-head { display:flex; align-items:center; justify-content:space-between; }
.proiect-card-nume { font-weight: 600; font-size: 14.5px; }
.chev { color: var(--text-slab); flex-shrink:0; }
.proiect-card-client { font-size: 12.5px; color: var(--text-slab); margin-top:-8px; }
.proiect-card-row { display:flex; align-items:baseline; gap: 6px; }
.proiect-card-foot { display:flex; align-items:center; justify-content:space-between; margin-top: 2px; }
.echipa-mini { display:flex; align-items:center; gap: 4px; font-size: 12px; color: var(--text-slab); }

.cifre-mono { font-family: var(--mono); font-weight: 600; }

.bara-progres { height: 7px; background: var(--linie); border-radius: 4px; overflow:hidden; }
.bara-progres-fill { height: 100%; border-radius: 4px; transition: width 0.3s ease; }

.pastila { font-size: 11.5px; font-weight: 600; padding: 3px 8px; border-radius: 99px; white-space:nowrap; }
.pastila-neutru { background: #EFEAD9; color: var(--text-slab); }
.pastila-verde { background: #E2EFE9; color: var(--verde-deep); }
.pastila-portocaliu { background: #F8E7D6; color: #8A4A18; }
.pastila-rosu { background: #F7E0DC; color: var(--rosu); }

/* Vedere proiect */
.btn-link { display:flex; align-items:center; gap:6px; background:none; border:none; color: var(--text-slab); font-size: 13px; cursor:pointer; padding: 4px 0; margin-bottom: 14px; font-family: var(--sans); }
.btn-link:hover { color: var(--tinta); }

.proiect-header { display:flex; align-items:flex-start; justify-content:space-between; gap: 16px; margin-bottom: 18px; }
.proiect-header-titlu { display:flex; flex-direction:column; gap: 6px; flex:1; }
.proiect-titlu { font-size: 22px; margin:0; cursor:pointer; display:flex; align-items:center; gap:8px; }
.icon-edit { color: var(--text-slab); opacity: 0.6; }
.input-titlu { font-size: 22px; font-weight: 600; padding: 4px 8px; }
.input-client { font-size: 13.5px; color: var(--text-slab); border:none; background:none; padding: 0 8px; max-width: 260px; }
.input-client:focus { outline: none; border-bottom: 1px solid var(--linie); }

.btn-danger-ghost { display:flex; align-items:center; gap:6px; background:none; border: 1px solid var(--linie); color: var(--rosu); font-size: 13px; padding: 7px 12px; border-radius: 7px; cursor:pointer; font-family: var(--sans); flex-shrink:0; }
.btn-danger-ghost:hover { background: #FBE4DF; }

.confirm-box { display:flex; align-items:center; gap: 10px; background: #FBE4DF; color: var(--rosu); padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 16px; }

.proiect-stat-bar { display:grid; grid-template-columns: 1fr 1fr 2fr; gap: 14px; background: var(--hartie-card); border:1px solid var(--linie); border-radius: 10px; padding: 16px 18px; margin-bottom: 22px; }
.stat-bloc { display:flex; flex-direction:column; gap: 6px; }
.stat-bloc label { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-slab); font-weight:600; }
.stat-bloc-input { display:flex; align-items:center; gap: 6px; }
.unitate { font-size: 12px; color: var(--text-slab); }
.stat-bloc-progres { gap: 8px; }
.stat-bloc-cifre { display:flex; align-items:baseline; gap: 6px; }

.panouri-grid { display:grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.panou { background: var(--hartie-card); border:1px solid var(--linie); border-radius: 10px; padding: 16px 18px; }
.panou-head { display:flex; align-items:center; justify-content:space-between; }
.panou-total { font-size: 14px; }

.lista-itemi { display:flex; flex-direction:column; gap: 6px; margin-bottom: 12px; max-height: 220px; overflow-y:auto; }
.item-rand { display:flex; align-items:center; gap: 10px; padding: 7px 4px; border-bottom: 1px solid var(--linie); font-size: 13px; }
.item-rand:last-child { border-bottom: none; }
.item-rand-text { flex:1; display:flex; flex-direction:column; gap: 1px; }

.form-rapid { display:flex; gap: 6px; flex-wrap: wrap; }
.input { font-family: var(--sans); font-size: 13px; border: 1px solid var(--linie); border-radius: 7px; padding: 8px 10px; background: #fff; color: var(--tinta); flex: 1; min-width: 120px; }
.input:focus { outline: none; border-color: var(--verde); }
.input-suma { max-width: 110px; }
.input-data { max-width: 130px; flex: 0; }
.input-select { max-width: 130px; flex:0; }

.btn-mic { display:flex; align-items:center; justify-content:center; background: var(--verde-deep); color:#fff; border:none; border-radius: 7px; width: 36px; cursor:pointer; }
.btn-mic:hover { background: var(--verde); }
.btn-icon-mic { display:flex; align-items:center; justify-content:center; background:none; border:none; color: var(--text-slab); cursor:pointer; padding: 4px; border-radius: 5px; }
.btn-icon-mic:hover { background: var(--linie); color: var(--rosu); }

.echipa-lista { display:flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.echipa-tag { display:flex; align-items:center; gap: 6px; background: var(--hartie); border: 1px solid var(--linie); border-radius: 99px; padding: 6px 6px 6px 12px; font-size: 13px; }
.echipa-tag button { background:none; border:none; cursor:pointer; color: var(--text-slab); display:flex; padding: 3px; border-radius: 50%; }
.echipa-tag button:hover { background: var(--linie); color: var(--rosu); }

.btn-primar { display:flex; align-items:center; gap: 6px; background: var(--verde-deep); color:#fff; border:none; border-radius: 8px; padding: 9px 14px; font-size: 13.5px; font-weight: 600; cursor:pointer; font-family: var(--sans); }
.btn-primar:hover { background: var(--verde); }
.btn-ghost { background:none; border: 1px solid var(--linie); color: var(--tinta); border-radius: 8px; padding: 9px 14px; font-size: 13.5px; cursor:pointer; font-family: var(--sans); }
.btn-danger { background: var(--rosu); color:#fff; }

/* Modal */
.modal-overlay { position: fixed; inset:0; background: rgba(31,45,40,0.35); display:flex; align-items:center; justify-content:center; z-index: 50; padding: 20px; }
.modal { background: var(--hartie-card); border-radius: 12px; width: 100%; max-width: 420px; padding: 20px 22px; }
.modal-head { display:flex; align-items:center; justify-content:space-between; margin-bottom: 14px; }
.modal-head h3 { margin:0; font-size: 17px; }
.modal-form { display:flex; flex-direction:column; gap: 4px; }
.modal-form label { font-size: 12px; color: var(--text-slab); margin-top: 8px; font-weight:600; }
.modal-foot { display:flex; justify-content:flex-end; gap: 8px; margin-top: 18px; }

@media (max-width: 860px) {
  .kpi-grid { grid-template-columns: repeat(2,1fr); }
  .dashboard-cols { grid-template-columns: 1fr; }
  .proiecte-grid { grid-template-columns: 1fr; }
  .panouri-grid { grid-template-columns: 1fr; }
  .proiect-stat-bar { grid-template-columns: 1fr; }
  .continut { padding: 16px; }
  .topbar { padding: 14px 16px; }
}
`;
