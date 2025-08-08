'use client';
import { useEffect, useState } from 'react';

export default function QRPanel({ slotId }: { slotId: string }) {
  const [token, setToken] = useState<string>("");
  const [exp, setExp] = useState<number>(0);

  async function refresh() {
    const res = await fetch(`/api/slot/${slotId}/qr`, { cache: 'no-store' });
    const j = await res.json();
    setToken(j.token); setExp(j.exp);
  }

  useEffect(() => {
    refresh();
    const i = setInterval(refresh, 60_000); // rotate every 60s
    return () => clearInterval(i);
  }, [slotId]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const url = `${origin}/check-in?token=${encodeURIComponent(token)}`;

  return (
    <div className="space-y-2">
      <p>Expires: {exp ? new Date(exp * 1000).toLocaleTimeString() : '-'}</p>
      <img alt="qr" src={`https://chart.googleapis.com/chart?chs=240x240&cht=qr&chl=${encodeURIComponent(url)}`} />
      <code className="block p-2 bg-gray-100 rounded break-all">{url}</code>
    </div>
  );
}
