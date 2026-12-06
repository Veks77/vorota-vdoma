import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Phone, MapPin, Lock, LogOut, X, MessageSquareText, Send, Trash2, Download } from "lucide-react";
import type { Deal, DealNote, DealStage } from "@/lib/crm-api";

export const Route = createFileRoute("/crm")({
  component: CrmPage,
});

const STAGES: { id: DealStage; label: string }[] = [
  { id: "new", label: "Нова заявка" },
  { id: "qualification", label: "Додзвін / Кваліфікація" },
  { id: "measurement", label: "Призначено замір" },
  { id: "estimate", label: "Прорахунок / Кошторис" },
  { id: "contract", label: "Договір та передоплата" },
  { id: "production", label: "У виробництві" },
  { id: "installation", label: "Монтаж" },
  { id: "completed", label: "Завершено / Сервіс" },
];

const PRODUCT_TYPES = [
  "Автоматичні ворота",
  "Гаражні ворота",
  "Захисні ролети",
  "Решітки",
  "Шлагбауми",
  "Огорожі",
  "Алюмінієві конструкції",
  "Інше",
];

const DEAL_TYPES = ["Покупка", "Ремонт"];
const SUPPLIERS = ["Alutech", "DoorHan", "Gant", "Інше"];
const AUTOMATION_BRANDS = [
  "Came",
  "Nice",
  "FAAC",
  "BFT",
  "Roger",
  "Miller Technics",
  "Steelon",
  "Yougate",
  "Alutech",
  "DoorHan",
  "Без автоматики",
];

function getScriptForProduct(productType: string, clientName: string): { title: string; steps: string[] } {
  const lower = productType.toLowerCase();
  if (lower.includes("ролет") || lower.includes("решіт")) {
    return {
      title: "Скрипт: Захисні ролети / Решітки (RC2–RC3)",
      steps: [
        `«Добрий день, ${clientName}! Компанія VOROTA. Ви залишали заявку щодо захисних ролет/решіток.»`,
        "Уточнити: це приватний будинок чи комерційний об'єкт (магазин, офіс, склад)? Скільки вікон/дверей потрібно закрити?",
        "Запропонувати клас захисту RC2–RC3 (Alumix / Gant), керування ручне чи автоматика з пульта/клавіші.",
        "Узгодити виїзд майстра на замір (Кременчук/область) або фото отворів у Viber/Telegram для дистанційного прорахунку.",
      ],
    };
  }
  if (lower.includes("шлагбаум")) {
    return {
      title: "Скрипт: Шлагбауми (ОСББ, бізнес, парковки)",
      steps: [
        `«Добрий день, ${clientName}! Компанія VOROTA. Ви зверталися щодо встановлення шлагбаума.»`,
        "Уточнити: яка ширина проїзду (3–6 м) та інтенсивність руху (ОСББ, склад, бізнес-центр)?",
        "Запропонувати надійні швидкісні шлагбауми Came / Nice / FAAC / Bft + керування з пультів, GSM-модуля або міток.",
        "Домовитись про виїзд інженера на об'єкт для оцінки підведення живлення та бетонування тумби.",
      ],
    };
  }
  return {
    title: "Скрипт: Ворота (відкатні / розпашні / гаражні)",
    steps: [
      `«Добрий день, ${clientName}! Компанія VOROTA. Ви залишили заявку на сайті щодо воріт. Зручно зараз пару хвилин поговорити?»`,
      "Уточнити локацію (Кременчук / область / інший регіон) та приблизні розміри отвору (ширина × висота).",
      "Наголосити на акції: знижка 15% на італійську автоматику Came та Nice + прискорений монтаж за 24 години, гарантія від 1 року.",
      "Кременчук/область — узгодити зручний час виїзду майстра на замір. Інша область — попросити фото отвору у Viber/Telegram.",
    ],
  };
}

function CrmPage() {
  const [password, setPassword] = useState("");
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState("");
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [notes, setNotes] = useState<DealNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [showNewModal, setShowNewModal] = useState(false);
  const [newDealForm, setNewDealForm] = useState({
    client_name: "",
    phone: "",
    location: "м. Кременчук",
    product_type: PRODUCT_TYPES[0],
    deal_type: "Покупка",
    supplier: "Alutech",
    automation_brand: "Came",
    budget: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem("vorota_crm_token");
    if (saved) {
      setAuthToken(saved);
    }
  }, []);

  useEffect(() => {
    if (authToken) {
      fetchDeals(authToken);
    }
  }, [authToken]);

  async function fetchDeals(token: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/crm/deals", {
        headers: { "x-crm-password": token },
      });
      if (res.status === 401) {
        localStorage.removeItem("vorota_crm_token");
        setAuthToken(null);
        return;
      }
      const data = (await res.json()) as { deals?: Deal[] };
      setDeals(data.deals ?? []);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/crm/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthError("Невірний пароль");
      return;
    }
    localStorage.setItem("vorota_crm_token", password);
    setAuthToken(password);
  }

  async function openDeal(deal: Deal) {
    setSelectedDeal(deal);
    if (!authToken) return;
    const res = await fetch(`/api/crm/deals/${deal.id}/notes`, {
      headers: { "x-crm-password": authToken },
    });
    if (res.ok) {
      const data = (await res.json()) as { notes?: DealNote[] };
      setNotes(data.notes ?? []);
    }
  }

  async function updateDeal(dealId: number, patch: Partial<Deal>) {
    if (!authToken) return;
    const res = await fetch(`/api/crm/deals/${dealId}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        "x-crm-password": authToken,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { deal: Deal };
      setDeals((prev) => prev.map((d) => (d.id === dealId ? data.deal : d)));
      if (selectedDeal?.id === dealId) {
        setSelectedDeal(data.deal);
      }
    }
  }

  async function deleteDeal(dealId: number) {
    if (!authToken) return;
    if (!window.confirm("Видалити цю угоду назавжди?")) return;
    const res = await fetch(`/api/crm/deals/${dealId}`, {
      method: "DELETE",
      headers: { "x-crm-password": authToken },
    });
    if (res.ok) {
      setDeals((prev) => prev.filter((d) => d.id !== dealId));
      if (selectedDeal?.id === dealId) {
        setSelectedDeal(null);
      }
    }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDeal || !authToken || !newNote.trim()) return;
    const res = await fetch(`/api/crm/deals/${selectedDeal.id}/notes`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-crm-password": authToken,
      },
      body: JSON.stringify({ note: newNote }),
    });
    if (res.ok) {
      const data = (await res.json()) as { note: DealNote };
      setNotes((prev) => [data.note, ...prev]);
      setNewNote("");
    }
  }

  async function createDeal(e: React.FormEvent) {
    e.preventDefault();
    if (!authToken) return;
    const res = await fetch("/api/crm/deals", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-crm-password": authToken,
      },
      body: JSON.stringify({
        ...newDealForm,
        budget: Number(newDealForm.budget) || 0,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { deal: Deal };
      setDeals((prev) => [data.deal, ...prev]);
      setShowNewModal(false);
      setNewDealForm({
        client_name: "",
        phone: "",
        location: "м. Кременчук",
        product_type: PRODUCT_TYPES[0],
        supplier: "Alumix",
        automation_brand: "Came",
        budget: "",
      });
    }
  }

  function exportToExcel() {
    const stageLabels = Object.fromEntries(STAGES.map((s) => [s.id, s.label]));
    const headers = [
      "ID",
      "Ім'я клієнта",
      "Телефон",
      "Локація",
      "Адреса",
      "Тип конструкції",
      "Тип звернення",
      "Бренд",
      "Автоматика",
      "Розміри",
      "Джерело",
      "Бюджет (грн)",
      "Етап",
      "Дата створення",
    ];
    const escapeCsv = (val: unknown) => {
      const str = String(val ?? "").replace(/"/g, '""');
      return `"${str}"`;
    };
    const rows = deals.map((d) =>
      [
        d.id,
        d.client_name,
        `="${String(d.phone ?? "").replace(/"/g, '""')}"`,
        d.location,
        d.address,
        d.product_type,
        d.deal_type || "Покупка",
        d.supplier,
        d.automation_brand,
        d.dimensions,
        d.source,
        d.budget || 0,
        stageLabels[d.stage] ?? d.stage,
        new Date(d.created_at).toLocaleString("uk-UA"),
      ]
        .map(escapeCsv)
        .join(";"),
    );
    const csvContent = "\uFEFF" + [headers.map(escapeCsv).join(";"), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vorota-clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!authToken) {
    return (
      <div className="min-h-screen bg-graphite text-white flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-ember/20 text-ember grid place-items-center">
              <Lock className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">VOROTA CRM</h1>
              <p className="text-xs text-white/60">Вхід для менеджерів</p>
            </div>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль доступу"
            className="w-full h-11 px-4 rounded-xl bg-white/10 border border-white/15 text-white outline-none focus:border-ember"
            required
          />
          {authError && <p className="text-red-400 text-sm">{authError}</p>}
          <button
            type="submit"
            className="w-full h-11 gradient-ember text-graphite font-semibold rounded-xl"
          >
            Увійти
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between bg-graphite">
        <div>
          <h1 className="text-xl font-bold tracking-tight">VOROTA CRM</h1>
          <p className="text-xs text-white/60">Канбан-воронка угод та скрипти розмов</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportToExcel}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-sm"
            title="Завантажити всіх клієнтів для Excel"
          >
            <Download className="size-4" /> Експорт в Excel
          </button>
          <button
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl gradient-ember text-graphite font-semibold text-sm"
          >
            <Plus className="size-4" /> Нова угода
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("vorota_crm_token");
              setAuthToken(null);
            }}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70"
            title="Вийти"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-x-auto p-6">
        {loading && deals.length === 0 ? (
          <div className="text-white/60 text-sm">Завантаження угод...</div>
        ) : (
          <div className="flex gap-4 min-w-max">
            {STAGES.map((stage) => {
              const stageDeals = deals.filter((d) => d.stage === stage.id);
              return (
                <div
                  key={stage.id}
                  className="w-72 bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col max-h-[calc(100vh-140px)]"
                >
                  <div className="flex items-center justify-between px-2 py-1.5 mb-3">
                    <span className="font-semibold text-sm text-white/90">{stage.label}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="space-y-2.5 overflow-y-auto pr-1">
                    {stageDeals.map((deal) => (
                      <button
                        key={deal.id}
                        onClick={() => openDeal(deal)}
                        className="w-full text-left bg-slate-900/90 hover:bg-slate-800 border border-white/10 rounded-xl p-3.5 transition space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-semibold text-sm text-white">{deal.client_name}</div>
                          {deal.deal_type === "Ремонт" && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-medium">
                              Ремонт
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-ember font-medium">{deal.product_type}</div>
                        <div className="flex items-center gap-1.5 text-xs text-white/60">
                          <Phone className="size-3" /> {deal.phone}
                        </div>
                        <div className="flex items-center justify-between text-xs text-white/50 pt-1 border-t border-white/5">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3" /> {deal.location}
                          </span>
                          {deal.budget > 0 && (
                            <span className="text-white/80 font-medium">
                              {deal.budget.toLocaleString("uk-UA")} ₴
                            </span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {selectedDeal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex justify-end">
          <div className="w-full max-w-2xl bg-slate-900 border-l border-white/10 h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold">{selectedDeal.client_name}</h2>
                <p className="text-sm text-white/60">
                  {selectedDeal.phone} • {selectedDeal.source}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => deleteDeal(selectedDeal.id)}
                  className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400"
                  title="Видалити угоду"
                >
                  <Trash2 className="size-5" />
                </button>
                <button
                  onClick={() => setSelectedDeal(null)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Встроенный скрипт разговора */}
            {(() => {
              const script = getScriptForProduct(selectedDeal.product_type, selectedDeal.client_name);
              return (
                <div className="bg-ember/10 border border-ember/30 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-ember font-semibold text-sm">
                    <MessageSquareText className="size-4" />
                    {script.title}
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-white/85">
                    {script.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              );
            })()}

            {/* Поля сделки */}
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="text-xs text-white/50 block mb-1">Етап воронки</label>
                <select
                  value={selectedDeal.stage}
                  onChange={(e) => updateDeal(selectedDeal.id, { stage: e.target.value as DealStage })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id} className="bg-slate-900">
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 block mb-1">Тип конструкції</label>
                <select
                  value={selectedDeal.product_type}
                  onChange={(e) => updateDeal(selectedDeal.id, { product_type: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                >
                  {PRODUCT_TYPES.map((p) => (
                    <option key={p} value={p} className="bg-slate-900">
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 block mb-1">Тип звернення</label>
                <select
                  value={selectedDeal.deal_type || "Покупка"}
                  onChange={(e) => updateDeal(selectedDeal.id, { deal_type: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                >
                  {DEAL_TYPES.map((dt) => (
                    <option key={dt} value={dt} className="bg-slate-900">
                      {dt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 block mb-1">Бренд</label>
                <select
                  value={selectedDeal.supplier || "Інше"}
                  onChange={(e) => updateDeal(selectedDeal.id, { supplier: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                >
                  {SUPPLIERS.map((sup) => (
                    <option key={sup} value={sup} className="bg-slate-900">
                      {sup}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 block mb-1">Автоматика</label>
                <select
                  value={selectedDeal.automation_brand || ""}
                  onChange={(e) => updateDeal(selectedDeal.id, { automation_brand: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                >
                  <option value="" className="bg-slate-900">Не обрано</option>
                  {AUTOMATION_BRANDS.map((b) => (
                    <option key={b} value={b} className="bg-slate-900">
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 block mb-1">Розміри (Ш × В)</label>
                <input
                  type="text"
                  defaultValue={selectedDeal.dimensions}
                  onBlur={(e) => updateDeal(selectedDeal.id, { dimensions: e.target.value })}
                  placeholder="Напр. 4000 × 2000"
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                />
              </div>
              <div>
                <label className="text-xs text-white/50 block mb-1">Бюджет (грн)</label>
                <input
                  type="number"
                  defaultValue={selectedDeal.budget || ""}
                  onBlur={(e) => updateDeal(selectedDeal.id, { budget: Number(e.target.value) || 0 })}
                  placeholder="0"
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-white/50 block mb-1">Адреса об'єкта</label>
                <input
                  type="text"
                  defaultValue={selectedDeal.address}
                  onBlur={(e) => updateDeal(selectedDeal.id, { address: e.target.value })}
                  placeholder="Вулиця, будинок..."
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15"
                />
              </div>
            </div>

            {/* Нотатки */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <h3 className="font-semibold text-sm">Нотатки по угоді</h3>
              <form onSubmit={addNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Додати коментар після дзвінка..."
                  className="flex-1 h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 h-10 rounded-xl gradient-ember text-graphite font-semibold text-sm inline-flex items-center gap-1.5"
                >
                  <Send className="size-4" />
                </button>
              </form>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {notes.map((n) => (
                  <div key={n.id} className="bg-white/5 rounded-xl p-3 text-sm">
                    <div className="text-white/90">{n.note}</div>
                    <div className="text-xs text-white/40 mt-1">
                      {new Date(n.created_at).toLocaleString("uk-UA")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={createDeal}
            className="w-full max-w-md bg-slate-900 border border-white/15 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Нова угода</h3>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X className="size-5 text-white/60" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Ім'я клієнта"
              value={newDealForm.client_name}
              onChange={(e) => setNewDealForm({ ...newDealForm, client_name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Телефон"
              value={newDealForm.phone}
              onChange={(e) => setNewDealForm({ ...newDealForm, phone: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
            />
            <select
              value={newDealForm.product_type}
              onChange={(e) => setNewDealForm({ ...newDealForm, product_type: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
            >
              {PRODUCT_TYPES.map((p) => (
                <option key={p} value={p} className="bg-slate-900">{p}</option>
              ))}
            </select>
            <select
              value={newDealForm.deal_type}
              onChange={(e) => setNewDealForm({ ...newDealForm, deal_type: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
            >
              {DEAL_TYPES.map((dt) => (
                <option key={dt} value={dt} className="bg-slate-900">{dt}</option>
              ))}
            </select>
            <select
              value={newDealForm.supplier}
              onChange={(e) => setNewDealForm({ ...newDealForm, supplier: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
            >
              {SUPPLIERS.map((s) => (
                <option key={s} value={s} className="bg-slate-900">{s}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Орієнтовний бюджет (грн)"
              value={newDealForm.budget}
              onChange={(e) => setNewDealForm({ ...newDealForm, budget: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 text-sm"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-xl gradient-ember text-graphite font-semibold text-sm"
            >
              Створити угоду
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
