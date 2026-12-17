import type { ReviewPreset } from "@/types/review";

export const CODE_PRESETS: ReviewPreset[] = [
  {
    id: "python-sqli",
    label: "SQL Injection (Python)",
    subtitle: "Unsafe query interpolation & plaintext auth",
    language: "python",
    fileName: "auth_service.py",
    code: `import sqlite3

def authenticate_user(db_path, username, password):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Check user credentials
    query = f"SELECT id, password_hash, role FROM users WHERE username = '{username}'"
    cursor.execute(query)
    row = cursor.fetchone()

    if row != None and row[1] == password:
        return {"id": row[0], "role": row[2]}

    return None

def get_user_orders(db_path, user_ids):
    conn = sqlite3.connect(db_path)
    orders = []
    for uid in user_ids:
        cur = conn.cursor()
        cur.execute("SELECT * FROM orders WHERE user_id = " + str(uid))
        orders.extend(cur.fetchall())
    return orders`,
  },
  {
    id: "cpp-memory",
    label: "Memory & Bounds Bug (C++)",
    subtitle: "Use-after-free, off-by-one write & leak",
    language: "cpp",
    fileName: "buffer_pool.cpp",
    code: `#include <iostream>
#include <cstring>

class PacketBuffer {
public:
    char* data;
    size_t size;

    PacketBuffer(size_t n) {
        size = n;
        data = new char[n];
    }

    void fillPattern(char ch) {
        for (size_t i = 0; i <= size; ++i) {
            data[i] = ch;
        }
    }

    void releaseAndLog() {
        delete[] data;
        std::cout << "Released buffer starting with: " << data[0] << std::endl;
    }
};

int processPacket(const char* input) {
    PacketBuffer* buf = new PacketBuffer(16);
    if (!input) {
        return -1;
    }
    std::strcpy(buf->data, input);
    buf->fillPattern('A');
    buf->releaseAndLog();
    delete buf;
    return 0;
}`,
  },
  {
    id: "js-race",
    label: "Async Race Condition (JS)",
    subtitle: "TOCTOU balance update & unhandled errors",
    language: "javascript",
    fileName: "wallet_service.js",
    code: `const balances = new Map([["user_1", 100]]);

async function fetchRemoteFee(amount) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(amount * 0.02), 50);
  });
}

async function withdraw(userId, amount) {
  const current = balances.get(userId);
  if (current == undefined || current < amount) {
    throw new Error("Insufficient funds");
  }

  const fee = await fetchRemoteFee(amount);
  const nextBalance = current - amount - fee;
  balances.set(userId, nextBalance);
  return nextBalance;
}

// Concurrent withdrawals trigger a race condition
Promise.all([withdraw("user_1", 60), withdraw("user_1", 60)]).then((res) => {
  console.log("Final balances:", res);
});`,
  },
];
