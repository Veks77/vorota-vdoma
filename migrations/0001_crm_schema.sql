-- Схема базы данных CRM для проекта VOROTA (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS deals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  location TEXT NOT NULL,            -- м. Кременчук / Полтавська область / Інша область України
  address TEXT DEFAULT '',
  product_type TEXT NOT NULL,        -- Автоматичні ворота / Гаражні ворота / Захисні ролети / Шлагбауми / ...
  supplier TEXT DEFAULT 'Інше',      -- Alumix / Gant / Інше
  automation_brand TEXT DEFAULT '',  -- Came / Nice / FAAC / Bft / Roger / Без автоматики
  dimensions TEXT DEFAULT '',        -- Ширина x Висота
  source TEXT DEFAULT 'Лендінг',     -- Лендінг / Facebook / Instagram / Google / Дзвінок
  budget INTEGER DEFAULT 0,          -- Орієнтовний бюджет (грн)
  stage TEXT NOT NULL DEFAULT 'new', -- new | qualification | measurement | estimate | contract | production | installation | completed
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS deal_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  deal_id INTEGER NOT NULL,
  author TEXT DEFAULT 'Менеджер',
  note TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_deal_notes_deal_id ON deal_notes(deal_id);
