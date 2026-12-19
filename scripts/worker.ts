import { PgBoss } from "pg-boss";
import { tx } from "../db";
import { tick } from "../core";
const boss = new PgBoss(process.env.DATABASE_URL!);
boss.on("error", () => console.error("Không thể xử lý hàng đợi"));
await boss.start();
await boss.createQueue("reminders");
await boss.work("reminders", async () => {
  await tx(tick);
});
const run = () =>
  boss.send("reminders", {}, { singletonKey: "NT", singletonSeconds: 10 });
await run();
setInterval(
  () => void run().catch(() => console.error("Kiểm tra PostgreSQL")),
  10000,
);
