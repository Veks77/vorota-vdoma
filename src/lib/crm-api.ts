export type DealStage =
  | "new"
  | "qualification"
  | "measurement"
  | "estimate"
  | "contract"
  | "production"
  | "installation"
  | "completed";

export interface Deal {
  id: number;
  client_name: string;
  phone: string;
  location: string;
  address: string;
  product_type: string;
  deal_type: string;
  supplier: string;
  automation_brand: string;
  dimensions: string;
  source: string;
  budget: number;
  stage: DealStage;
  created_at: string;
  updated_at: string;
}

export interface DealNote {
  id: number;
  deal_id: number;
  author: string;
  note: string;
  created_at: string;
}

interface D1PreparedStatement {
  bind: (...values: unknown[]) => D1PreparedStatement;
  all: <T = unknown>() => Promise<{ results: T[] }>;
  first: <T = unknown>() => Promise<T | null>;
  run: () => Promise<{ meta?: { last_row_id?: number } }>;
}

interface D1Database {
  prepare: (query: string) => D1PreparedStatement;
}

export interface CrmEnv {
  DB?: D1Database;
  CRM_PASSWORD?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

// In-memory fallback, если D1 ещё не подключена
const memoryDeals: Deal[] = [
  {
    id: 1,
    client_name: "Олександр Коваленко",
    phone: "+380 67 123 45 67",
    location: "м. Кременчук",
    address: "вул. Київська, 45",
    product_type: "Автоматичні ворота",
    deal_type: "Покупка",
    supplier: "Alumix",
    automation_brand: "Came",
    dimensions: "4000 x 2000",
    source: "Лендінг",
    budget: 48000,
    stage: "new",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    client_name: "ОСББ «Затишок»",
    phone: "+380 99 765 43 21",
    location: "Полтавська область",
    address: "м. Горішні Плавні",
    product_type: "Шлагбауми",
    deal_type: "Покупка",
    supplier: "Gant",
    automation_brand: "Nice",
    dimensions: "4.5 м стріла",
    source: "Facebook",
    budget: 35000,
    stage: "qualification",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const memoryNotes: DealNote[] = [
  {
    id: 1,
    deal_id: 2,
    author: "Менеджер",
    note: "Узгоджуємо час виїзду інженера на об'єкт.",
    created_at: new Date().toISOString(),
  },
];

let nextMemoryDealId = 3;
let nextMemoryNoteId = 2;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function getExpectedPassword(env: CrmEnv): string {
  return env.CRM_PASSWORD || "vorota2026";
}

function isAuthorized(request: Request, env: CrmEnv): boolean {
  const token = request.headers.get("x-crm-password") ?? "";
  return token === getExpectedPassword(env);
}

async function notifyTelegram(env: CrmEnv, deal: Pick<Deal, "client_name" | "phone" | "location" | "product_type">): Promise<void> {
  const text = [
    "🔔 Нова заявка VOROTA!",
    `👤 Клієнт: ${deal.client_name}`,
    `📞 Телефон: ${deal.phone}`,
    `📍 Локація: ${deal.location}`,
    `🚪 Послуга: ${deal.product_type}`,
    "⏱ Передзвонити протягом 15 хвилин!",
  ].join("\n");

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    console.log("[Telegram Stub] Notification skipped (no token/chat_id):\n" + text);
    return;
  }

  try {
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
      }),
    });
  } catch (err) {
    console.error("Telegram notification error:", err);
  }
}

export async function handleCrmApi(request: Request, env: CrmEnv): Promise<Response | null> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (!pathname.startsWith("/api/")) {
    return null;
  }

  // Публичный приём заявок с лендинга
  if (pathname === "/api/leads" && request.method === "POST") {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const client_name = String(body.name ?? body.client_name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const product_type = String(body.interest ?? body.product_type ?? "Автоматичні ворота").trim();
    const deal_type = product_type.toLowerCase().includes("ремонт") ? "Ремонт" : "Покупка";
    const location = String(body.location ?? "м. Кременчук").trim();

    if (!client_name || !phone) {
      return json({ error: "Ім'я та телефон обов'язкові" }, 400);
    }

    if (env.DB) {
      const res = await env.DB.prepare(
        `INSERT INTO deals (client_name, phone, location, product_type, deal_type, source, stage)
         VALUES (?, ?, ?, ?, ?, 'Лендінг', 'new')`,
      )
        .bind(client_name, phone, location, product_type, deal_type)
        .run();

      await notifyTelegram(env, { client_name, phone, location, product_type });
      return json({ ok: true, id: res.meta?.last_row_id ?? null }, 201);
    }

    const now = new Date().toISOString();
    const created: Deal = {
      id: nextMemoryDealId++,
      client_name,
      phone,
      location,
      address: "",
      product_type,
      deal_type,
      supplier: "Інше",
      automation_brand: "",
      dimensions: "",
      source: "Лендінг",
      budget: 0,
      stage: "new",
      created_at: now,
      updated_at: now,
    };
    memoryDeals.unshift(created);
    await notifyTelegram(env, created);
    return json({ ok: true, id: created.id, storage: "memory" }, 201);
  }

  // Вход в CRM
  if (pathname === "/api/crm/login" && request.method === "POST") {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const password = String(body.password ?? "");
    if (password !== getExpectedPassword(env)) {
      return json({ ok: false, error: "Невірний пароль" }, 401);
    }
    return json({ ok: true });
  }

  // Все остальные /api/crm/* требуют авторизации
  if (pathname.startsWith("/api/crm/")) {
    if (!isAuthorized(request, env)) {
      return json({ error: "Unauthorized" }, 401);
    }

    if (pathname === "/api/crm/deals" && request.method === "GET") {
      if (env.DB) {
        const { results } = await env.DB.prepare(
          "SELECT * FROM deals ORDER BY updated_at DESC, id DESC",
        ).all<Deal>();
        return json({ deals: results });
      }
      return json({ deals: memoryDeals });
    }

    if (pathname === "/api/crm/deals" && request.method === "POST") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const client_name = String(body.client_name ?? "").trim();
      const phone = String(body.phone ?? "").trim();
      if (!client_name || !phone) {
        return json({ error: "Ім'я та телефон обов'язкові" }, 400);
      }

      const location = String(body.location ?? "м. Кременчук");
      const address = String(body.address ?? "");
      const product_type = String(body.product_type ?? "Автоматичні ворота");
      const deal_type = String(body.deal_type ?? "Покупка");
      const supplier = String(body.supplier ?? "Інше");
      const automation_brand = String(body.automation_brand ?? "");
      const dimensions = String(body.dimensions ?? "");
      const source = String(body.source ?? "Дзвінок");
      const budget = Number(body.budget ?? 0) || 0;
      const stage = (String(body.stage ?? "new") as DealStage) || "new";

      if (env.DB) {
        const res = await env.DB.prepare(
          `INSERT INTO deals (client_name, phone, location, address, product_type, deal_type, supplier, automation_brand, dimensions, source, budget, stage)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
          .bind(client_name, phone, location, address, product_type, deal_type, supplier, automation_brand, dimensions, source, budget, stage)
          .run();
        const created = await env.DB.prepare("SELECT * FROM deals WHERE id = ?")
          .bind(res.meta?.last_row_id)
          .first<Deal>();
        return json({ deal: created }, 201);
      }

      const now = new Date().toISOString();
      const deal: Deal = {
        id: nextMemoryDealId++,
        client_name,
        phone,
        location,
        address,
        product_type,
        supplier,
        automation_brand,
        dimensions,
        source,
        budget,
        stage,
        created_at: now,
        updated_at: now,
      };
      memoryDeals.unshift(deal);
      return json({ deal }, 201);
    }

    const dealNotesMatch = pathname.match(/^\/api\/crm\/deals\/(\d+)\/notes$/);
    if (dealNotesMatch) {
      const dealId = Number(dealNotesMatch[1]);
      if (request.method === "GET") {
        if (env.DB) {
          const { results } = await env.DB.prepare(
            "SELECT * FROM deal_notes WHERE deal_id = ? ORDER BY id DESC",
          )
            .bind(dealId)
            .all<DealNote>();
          return json({ notes: results });
        }
        return json({ notes: memoryNotes.filter((n) => n.deal_id === dealId) });
      }

      if (request.method === "POST") {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const note = String(body.note ?? "").trim();
        if (!note) return json({ error: "Текст нотатки порожній" }, 400);

        if (env.DB) {
          const res = await env.DB.prepare(
            "INSERT INTO deal_notes (deal_id, note) VALUES (?, ?)",
          )
            .bind(dealId, note)
            .run();
          const created = await env.DB.prepare("SELECT * FROM deal_notes WHERE id = ?")
            .bind(res.meta?.last_row_id)
            .first<DealNote>();
          return json({ note: created }, 201);
        }

        const created: DealNote = {
          id: nextMemoryNoteId++,
          deal_id: dealId,
          author: "Менеджер",
          note,
          created_at: new Date().toISOString(),
        };
        memoryNotes.unshift(created);
        return json({ note: created }, 201);
      }
    }

    const dealMatch = pathname.match(/^\/api\/crm\/deals\/(\d+)$/);
    if (dealMatch && request.method === "DELETE") {
      const dealId = Number(dealMatch[1]);
      if (env.DB) {
        await env.DB.prepare("DELETE FROM deals WHERE id = ?").bind(dealId).run();
        return json({ ok: true });
      }
      const idx = memoryDeals.findIndex((d) => d.id === dealId);
      if (idx !== -1) memoryDeals.splice(idx, 1);
      return json({ ok: true });
    }

    if (dealMatch && request.method === "PATCH") {
      const dealId = Number(dealMatch[1]);
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const allowedFields = [
        "client_name",
        "phone",
        "location",
        "address",
        "product_type",
        "deal_type",
        "supplier",
        "automation_brand",
        "dimensions",
        "source",
        "budget",
        "stage",
      ] as const;

      if (env.DB) {
        const updates: string[] = [];
        const values: unknown[] = [];
        for (const field of allowedFields) {
          if (body[field] !== undefined) {
            updates.push(`${field} = ?`);
            values.push(field === "budget" ? Number(body[field]) || 0 : String(body[field]));
          }
        }
        if (updates.length > 0) {
          updates.push("updated_at = CURRENT_TIMESTAMP");
          values.push(dealId);
          await env.DB.prepare(`UPDATE deals SET ${updates.join(", ")} WHERE id = ?`)
            .bind(...values)
            .run();
        }
        const updated = await env.DB.prepare("SELECT * FROM deals WHERE id = ?")
          .bind(dealId)
          .first<Deal>();
        return json({ deal: updated });
      }

      const target = memoryDeals.find((d) => d.id === dealId);
      if (!target) return json({ error: "Not found" }, 404);
      for (const field of allowedFields) {
        if (body[field] !== undefined) {
          (target as unknown as Record<string, unknown>)[field] =
            field === "budget" ? Number(body[field]) || 0 : String(body[field]);
        }
      }
      target.updated_at = new Date().toISOString();
      return json({ deal: target });
    }
  }

  return json({ error: "Not found" }, 404);
}
