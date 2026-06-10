import { PrismaClient } from "@prisma/client";

const globalForDb = globalThis as unknown as {
  db: PrismaClient | undefined;
};

function createDb() {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "info", "warn"]
        : ["error"],
  });
}

function isStalePrismaClient(client: PrismaClient): boolean {
  return (
    typeof client.workspaceState?.findUnique !== "function" ||
    typeof client.document?.findMany !== "function" ||
    typeof client.contextGenerationSnapshot?.upsert !== "function"
  );
}

function getDb(): PrismaClient {
  const cached = globalForDb.db;

  if (
    cached &&
    process.env.NODE_ENV === "development" &&
    isStalePrismaClient(cached)
  ) {
    void cached.$disconnect();
    globalForDb.db = undefined;
  }

  if (!globalForDb.db) {
    globalForDb.db = createDb();
  }

  return globalForDb.db;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = getDb();
    const value = Reflect.get(client, property, receiver);

    if (typeof value === "function") {
      return value.bind(client);
    }

    return value;
  },
});
