import React, { useMemo, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import {
  Users, ShieldCheck, Wallet, TrendingUp, TrendingDown, BadgeCheck,
  AlertTriangle, Clock, CreditCard, MapPin, Award, UserCheck
} from "lucide-react";

/* ---------------------------------------------------------
   DESIGN TOKENS — "The Ledger" — a policy-book / registrar
   aesthetic for a life-insurance executive dashboard.
--------------------------------------------------------- */
const C = {
  ink: "#0A2540",       // deep navy — primary text / brand
  ink2: "#114B5F",      // slate teal — secondary
  paper: "#F5F6F3",     // cool paper background
  paperCard: "#FFFFFF",
  line: "#DFE3E0",      // hairline rule
  gold: "#B8912F",      // brass accent — the "seal"
  goldSoft: "#F1E7CB",
  muted: "#5B6B79",
  good: "#2E7D5B",
  goodSoft: "#E3F1E9",
  bad: "#B5453B",
  badSoft: "#F6E4E2",
  warn: "#B8802F",
  warnSoft: "#F3E9D6",
  navySoft: "#E7ECF1",
};

const REGIONS = ["North", "South", "East", "West", "Central"];
const POLICY_TYPES = ["Term Life", "Whole Life", "Universal Life", "Variable Life"];
const STATUSES = ["Active", "Matured", "Cancelled", "Pending", "Lapsed"];
const PAY_METHODS = ["Bank Transfer", "Auto-Debit", "Credit Card", "Check"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STATUS_COLOR = { Active: C.good, Matured: C.ink2, Cancelled: C.bad, Pending: C.warn, Lapsed: C.muted };

/* Simple deterministic PRNG so the dataset is stable across renders */
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2026);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
const FIRST = ["James","Maria","Wei","Fatima","Liam","Sofia","Arjun","Emma","Kwame","Yuki","Noah","Priya","Lucas","Aisha","Mateo","Chloe","Ravi","Ines","Omar","Grace"];
const LAST = ["Bennett","Nakamura","Silva","Khan","Andersson","Okafor","Rossi","Kowalski","Nair","Dubois","Larsen","Hassan","Costa","Meyer","Patel","Wallace","Ito","Adeyemi","Fischer","Reyes"];
const name = () => `${pick(FIRST)} ${pick(LAST)}`;

function buildData() {
  const agents = Array.from({ length: 14 }, (_, i) => ({
    agent_id: i + 1,
    name: name(),
    region: pick(REGIONS),
    hire_year: int(2016, 2025),
  }));

  const customers = Array.from({ length: 180 }, (_, i) => ({
    customer_id: i + 1,
    name: name(),
    gender: pick(["Male", "Female"]),
    smoker: rand() < 0.22,
    age: int(24, 72),
    region: pick(REGIONS),
    created_month: int(0, 11),
  }));

  const policies = Array.from({ length: 230 }, (_, i) => {
    const customer = pick(customers);
    const agent = pick(agents);
    const type = pick(POLICY_TYPES);
    const statusRoll = rand();
    const status =
      statusRoll < 0.62 ? "Active" :
      statusRoll < 0.74 ? "Matured" :
      statusRoll < 0.85 ? "Pending" :
      statusRoll < 0.94 ? "Lapsed" : "Cancelled";
    const face = int(50, 800) * 1000;
    const premium = Math.round((face / 1000) * (type === "Term Life" ? 0.7 : type === "Whole Life" ? 1.9 : type === "Universal Life" ? 1.5 : 1.7) * (customers[customer.customer_id-1].smoker ? 1.35 : 1) / 10) * 10;
    return {
      policy_id: i + 1,
      policy_number: `PL-${100000 + i}`,
      customer_id: customer.customer_id,
      agent_id: agent.agent_id,
      region: agent.region,
      policy_type: type,
      face_amount: face,
      monthly_premium: premium,
      status,
      issue_month: int(0, 11),
      term_years: pick([10, 15, 20, 30]),
    };
  });

  const payments = [];
  let pid = 1;
  policies.forEach((p) => {
    if (p.status === "Cancelled") return;
    const monthsActive = p.status === "Pending" ? int(0, 1) : int(3, 12);
    for (let m = 0; m < monthsActive; m++) {
      const roll = rand();
      const status = roll < 0.9 ? "Successful" : roll < 0.97 ? "Pending" : "Failed";
      payments.push({
        payment_id: pid++,
        policy_id: p.policy_id,
        month: m,
        amount: p.monthly_premium,
        method: pick(PAY_METHODS),
        status,
      });
    }
  });

  return { agents, customers, policies, payments };
}

const DATA = buildData();

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */
const fmtUSD = (n) => n >= 1_000_000 ? `$${(n/1_000_000).toFixed(2)}M` : n >= 1000 ? `$${(n/1000).toFixed(1)}K` : `$${Math.round(n)}`;
const fmtNum = (n) => n.toLocaleString("en-US");

function Seal({ children }) {
  return (
    <div style={{
      width: 40, height: 40, borderRadius: 999, border: `1.5px solid ${C.gold}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: C.goldSoft, color: C.gold, flexShrink: 0,
    }}>
      {children}
    </div>
  );
}

function KpiCard({ icon, label, value, sub, subTone = "muted" }) {
  const toneColor = subTone === "good" ? C.good : subTone === "bad" ? C.bad : C.muted;
  return (
    <div className="p-5 rounded-lg" style={{ background: C.paperCard, border: `1px solid ${C.line}` }}>
      <div className="flex items-start justify-between mb-4">
        <Seal>{icon}</Seal>
      </div>
      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 26, color: C.ink, letterSpacing: "-0.02em" }}>{value}</div>
      <div style={{ fontSize: 12.5, color: C.muted, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      {sub && <div style={{ fontSize: 12, color: toneColor, marginTop: 8 }}>{sub}</div>}
    </div>
  );
}

function Panel({ title, eyebrow, children, right }) {
  return (
    <div className="rounded-lg p-5" style={{ background: C.paperCard, border: `1px solid ${C.line}` }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          {eyebrow && <div style={{ fontSize: 11, letterSpacing: "0.08em", color: C.gold, textTransform: "uppercase", fontWeight: 600 }}>{eyebrow}</div>}
          <div style={{ fontFamily: "'Fraunces', serif", fontSize: 17, color: C.ink, marginTop: 2 }}>{title}</div>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

const RTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{ background: C.ink, color: "#fff", padding: "8px 12px", borderRadius: 6, fontSize: 12.5 }}>
      <div style={{ opacity: 0.7, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          {p.name}: {typeof p.value === "number" && p.value > 999 ? fmtUSD(p.value) : p.value}
        </div>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------
   MAIN DASHBOARD
--------------------------------------------------------- */
export default function Dashboard() {
  const [region, setRegion] = useState("All");
  const [ptype, setPtype] = useState("All");

  const policies = useMemo(() => DATA.policies.filter(
    (p) => (region === "All" || p.region === region) && (ptype === "All" || p.policy_type === ptype)
  ), [region, ptype]);

  const policyIds = useMemo(() => new Set(policies.map(p => p.policy_id)), [policies]);
  const payments = useMemo(() => DATA.payments.filter(p => policyIds.has(p.policy_id)), [policyIds]);
  const customerIds = useMemo(() => new Set(policies.map(p => p.customer_id)), [policies]);
  const customers = useMemo(() => DATA.customers.filter(c => customerIds.has(c.customer_id)), [customerIds]);
  const agentIds = useMemo(() => new Set(policies.map(p => p.agent_id)), [policies]);

  const successfulPayments = payments.filter(p => p.status === "Successful");
  const totalCollected = successfulPayments.reduce((s, p) => s + p.amount, 0);
  const totalPolicies = policies.length;
  const activePolicies = policies.filter(p => p.status === "Active").length;
  const lapsedPolicies = policies.filter(p => p.status === "Lapsed").length;
  const collectionRate = payments.length ? Math.round((successfulPayments.length / payments.length) * 100) : 0;
  const avgPremium = policies.length ? Math.round(policies.reduce((s,p)=>s+p.monthly_premium,0)/policies.length) : 0;

  // Monthly premium trend
  const monthlyTrend = MONTHS.map((m, i) => {
    const amt = successfulPayments.filter(p => p.month === i).reduce((s, p) => s + p.amount, 0);
    return { month: m, revenue: amt };
  });

  // Policy status distribution
  const statusDist = STATUSES.map(s => ({ name: s, value: policies.filter(p => p.status === s).length }));

  // Policy type distribution
  const typeDist = POLICY_TYPES.map(t => ({
    name: t,
    policies: policies.filter(p => p.policy_type === t).length,
    faceAmount: policies.filter(p => p.policy_type === t).reduce((s,p)=>s+p.face_amount,0),
  }));

  // Agent leaderboard
  const agentStats = DATA.agents.filter(a => agentIds.has(a.agent_id)).map(a => {
    const aPolicies = policies.filter(p => p.agent_id === a.agent_id);
    const revenue = successfulPayments.filter(p => aPolicies.some(ap => ap.policy_id === p.policy_id)).reduce((s,p)=>s+p.amount,0);
    return { name: a.name, region: a.region, policies: aPolicies.length, revenue };
  }).sort((a,b)=>b.revenue-a.revenue).slice(0,8);

  // Revenue by region
  const revenueByRegion = REGIONS.map(r => {
    const rPolicyIds = new Set(policies.filter(p => p.region === r).map(p => p.policy_id));
    const revenue = successfulPayments.filter(p => rPolicyIds.has(p.policy_id)).reduce((s,p)=>s+p.amount,0);
    return { name: r, revenue };
  }).sort((a,b)=>b.revenue-a.revenue);

  // Gender / smoker
  const genderDist = [
    { name: "Male", value: customers.filter(c=>c.gender==="Male").length },
    { name: "Female", value: customers.filter(c=>c.gender==="Female").length },
  ];
  const smokerDist = [
    { name: "Non-Smoker", value: customers.filter(c=>!c.smoker).length },
    { name: "Smoker", value: customers.filter(c=>c.smoker).length },
  ];

  // Age buckets
  const ageBuckets = [[24,34],[35,44],[45,54],[55,64],[65,75]];
  const ageDist = ageBuckets.map(([lo,hi]) => ({
    name: `${lo}-${hi}`,
    count: customers.filter(c => c.age >= lo && c.age <= hi).length,
  }));

  // Payment method distribution
  const methodDist = PAY_METHODS.map(m => ({ name: m, value: successfulPayments.filter(p=>p.method===m).length }));

  const PIE_COLORS = [C.ink, C.gold, C.ink2, C.good, C.bad, C.warn];

  const topRegion = revenueByRegion[0];
  const lowRegion = revenueByRegion[revenueByRegion.length - 1];
  const topAgent = agentStats[0];
  const topMonth = [...monthlyTrend].sort((a,b)=>b.revenue-a.revenue)[0];

  return (
    <div style={{ background: C.paper, minHeight: "100%", fontFamily: "'Inter', sans-serif" }} className="p-6 md:p-8">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
      `}</style>

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-7 pb-5" style={{ borderBottom: `1.5px solid ${C.ink}` }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: "0.14em", color: C.gold, textTransform: "uppercase", fontWeight: 600 }}>Policy Ledger · Executive View</div>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: 32, color: C.ink, marginTop: 4 }}>Meridian Life Assurance</h1>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Portfolio performance across sales, agents, customers &amp; premium collection</div>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
          <select value={region} onChange={e=>setRegion(e.target.value)} className="px-3 py-2 rounded" style={{ border: `1px solid ${C.line}`, background: "#fff", color: C.ink, fontSize: 13 }}>
            <option value="All">All Regions</option>
            {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <select value={ptype} onChange={e=>setPtype(e.target.value)} className="px-3 py-2 rounded" style={{ border: `1px solid ${C.line}`, background: "#fff", color: C.ink, fontSize: 13 }}>
            <option value="All">All Policy Types</option>
            {POLICY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* KPI ROW */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <KpiCard icon={<Users size={18}/>} label="Total Customers" value={fmtNum(customers.length)} />
        <KpiCard icon={<ShieldCheck size={18}/>} label="Total Policies" value={fmtNum(totalPolicies)} sub={`${activePolicies} active`} subTone="good" />
        <KpiCard icon={<UserCheck size={18}/>} label="Total Agents" value={fmtNum(agentIds.size)} />
        <KpiCard icon={<Wallet size={18}/>} label="Premium Collected" value={fmtUSD(totalCollected)} />
        <KpiCard icon={<BadgeCheck size={18}/>} label="Collection Rate" value={`${collectionRate}%`} sub={collectionRate >= 85 ? "Healthy" : "Needs attention"} subTone={collectionRate >= 85 ? "good" : "bad"} />
        <KpiCard icon={<AlertTriangle size={18}/>} label="Lapsed Policies" value={fmtNum(lapsedPolicies)} sub={`${Math.round((lapsedPolicies/(totalPolicies||1))*100)}% of portfolio`} subTone="bad" />
      </div>

      {/* ROW 2: Revenue trend + status distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2">
          <Panel eyebrow="Sales &amp; Revenue" title="Monthly Premium Collection Trend">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={C.ink} stopOpacity={0.35}/>
                    <stop offset="100%" stopColor={C.ink} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={C.line} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: C.muted }} axisLine={{ stroke: C.line }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: C.muted }} axisLine={false} tickLine={false} tickFormatter={fmtUSD} width={55} />
                <Tooltip content={<RTooltip/>} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke={C.ink} fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Panel>
        </div>
        <Panel eyebrow="Policy Book" title="Policy Status Distribution">
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={statusDist} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                {statusDist.map((s,i) => <Cell key={i} fill={STATUS_COLOR[s.name]} />)}
              </Pie>
              <Tooltip content={<RTooltip/>} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-1 justify-center">
            {statusDist.map(s => (
              <div key={s.name} className="flex items-center gap-1.5" style={{ fontSize: 11.5, color: C.muted }}>
                <span style={{ width: 8, height: 8, borderRadius: 999, background: STATUS_COLOR[s.name] }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* ROW 3: Policy type + Agent leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <Panel eyebrow="Product Mix" title="Face Amount by Policy Type">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={typeDist} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid stroke={C.line} horizontal={false} />
              <XAxis type="number" tickFormatter={fmtUSD} tick={{ fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.line }} tickLine={false} />
              <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: C.ink }} axisLine={false} tickLine={false} />
              <Tooltip content={<RTooltip/>} />
              <Bar dataKey="faceAmount" name="Face Amount" fill={C.gold} radius={[0,4,4,0]} barSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel eyebrow="Distribution Team" title="Top Agents by Revenue">
          <div className="space-y-2.5 mt-1">
            {agentStats.slice(0,6).map((a, i) => {
              const max = agentStats[0]?.revenue || 1;
              return (
                <div key={a.name}>
                  <div className="flex justify-between items-baseline mb-1">
                    <div style={{ fontSize: 13, color: C.ink, fontWeight: 500 }}>
                      <span style={{ color: C.gold, fontFamily: "'IBM Plex Mono', monospace", marginRight: 6 }}>{String(i+1).padStart(2,"0")}</span>
                      {a.name} <span style={{ color: C.muted, fontWeight: 400 }}>— {a.region}</span>
                    </div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, color: C.ink }}>{fmtUSD(a.revenue)}</div>
                  </div>
                  <div style={{ height: 5, background: C.navySoft, borderRadius: 999 }}>
                    <div style={{ height: 5, width: `${(a.revenue/max)*100}%`, background: C.ink, borderRadius: 999 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* ROW 4: Region + Payment method + Demographics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <Panel eyebrow="Geography" title="Revenue by Region">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={revenueByRegion}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: C.muted }} axisLine={{ stroke: C.line }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} tickFormatter={fmtUSD} width={50} />
              <Tooltip content={<RTooltip/>} />
              <Bar dataKey="revenue" name="Revenue" fill={C.ink2} radius={[4,4,0,0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel eyebrow="Collections" title="Payment Method Mix">
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={methodDist} dataKey="value" nameKey="name" innerRadius={45} outerRadius={78} paddingAngle={2}>
                {methodDist.map((s,i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<RTooltip/>} />
              <Legend wrapperStyle={{ fontSize: 11.5 }} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
        <Panel eyebrow="Policyholders" title="Age Distribution">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={ageDist}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: C.muted }} axisLine={{ stroke: C.line }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} width={30} />
              <Tooltip content={<RTooltip/>} />
              <Bar dataKey="count" name="Customers" fill={C.gold} radius={[4,4,0,0]} barSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      {/* ROW 5: Gender / Smoker + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel eyebrow="Demographics" title="Gender &amp; Smoker Status">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={genderDist} dataKey="value" nameKey="name" innerRadius={35} outerRadius={60}>
                    <Cell fill={C.ink} /><Cell fill={C.gold} />
                  </Pie>
                  <Tooltip content={<RTooltip/>} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>Gender</div>
            </div>
            <div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={smokerDist} dataKey="value" nameKey="name" innerRadius={35} outerRadius={60}>
                    <Cell fill={C.good} /><Cell fill={C.bad} />
                  </Pie>
                  <Tooltip content={<RTooltip/>} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>Smoker Status</div>
            </div>
          </div>
        </Panel>

        <div className="lg:col-span-2">
          <Panel eyebrow="Automated Read" title="Business Insights">
            <div className="grid sm:grid-cols-2 gap-3 mt-1">
              {[
                { icon: <Award size={15}/>, text: <>Best performing region is <b>{topRegion?.name}</b> with {fmtUSD(topRegion?.revenue||0)} in collected premium.</> },
                { icon: <TrendingDown size={15}/>, text: <><b>{lowRegion?.name}</b> lags the portfolio at {fmtUSD(lowRegion?.revenue||0)} — worth a regional review.</> },
                { icon: <TrendingUp size={15}/>, text: <>Peak collection month was <b>{topMonth?.month}</b> at {fmtUSD(topMonth?.revenue||0)}.</> },
                { icon: <UserCheck size={15}/>, text: <>Top agent <b>{topAgent?.name}</b> drove {fmtUSD(topAgent?.revenue||0)} across {topAgent?.policies} policies.</> },
                { icon: <CreditCard size={15}/>, text: <>Collection rate stands at <b>{collectionRate}%</b> of billed premium payments.</> },
                { icon: <Clock size={15}/>, text: <>Average monthly premium per policy is <b>{fmtUSD(avgPremium)}</b>.</> },
              ].map((row, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
                  <div style={{ color: C.gold, marginTop: 1 }}>{row.icon}</div>
                  <div style={{ fontSize: 13, color: C.ink, lineHeight: 1.45 }}>{row.text}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      <div className="text-center mt-6" style={{ fontSize: 11, color: C.muted }}>
        Sample dataset generated for demonstration · {DATA.policies.length} policies · {DATA.customers.length} customers · {DATA.agents.length} agents
      </div>
    </div>
  );
}
