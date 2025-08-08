import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import QRPanel from "@/components/QRPanel";

export default async function Dashboard() {
  const session = await auth();
  if (!session) return <p>Unauthorized</p>;

  const today = new Date();
  today.setHours(0,0,0,0);

  let event = await prisma.event.findFirst({
    where: { name: `Test Event ${today.toISOString().slice(0,10)}` },
    include: { slots: true },
  });

  if (!event) {
    const mk = (h:number)=>({ start: new Date(new Date().setHours(h,0,0,0)), end: new Date(new Date().setHours(h+1,0,0,0)) });
    event = await prisma.event.create({
      data: {
        name: `Test Event ${today.toISOString().slice(0,10)}`,
        start: mk(9).start,
        end: mk(18).end,
        slots: { create: [
          { name: "10:00", ...mk(10) },
          { name: "14:00", ...mk(14) },
          { name: "16:00", ...mk(16) },
        ] },
      },
      include: { slots: true },
    });
  }

  const groups = await prisma.attendance.groupBy({
    by: ["slotId"],
    _count: { _all: true },
    where: { slotId: { in: event.slots.map(s=>s.id) } },
  });
  const counts = Object.fromEntries(groups.map(g=>[g.slotId, g._count._all]));

  return (
    <main className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {event.slots.map(slot => (
          <div key={slot.id} className="border rounded p-3">
            <h2 className="font-semibold">Slot {slot.name}</h2>
            <p className="text-sm">Attended: {counts[slot.id] ?? 0}</p>
            <QRPanel slotId={slot.id} />
          </div>
        ))}
      </div>
    </main>
  );
}
