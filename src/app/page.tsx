'use client';

import { useEffect, useState } from 'react';
import { useSession } from '@mapnests/gateway-web-sdk';
import { getUser, getProducts, getOrders } from '../api';

export default function Dashboard() {
  const { isInitialized, isLoading, error } = useSession();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (!isInitialized) return;
    (async () => {
      try {
        const [u, p, o] = await Promise.all([getUser(), getProducts(), getOrders()]);
        if (!u.ok) throw new Error('User failed');
        if (!o.ok) throw new Error('Orders failed');
        setData({ user: await u.json(), products: p.data, orders: await o.json() });
      } catch (e) {
        console.error(e);
        setData(null);
      }
    })();
  }, [isInitialized]);

  if (isLoading) return <p className="p-8 text-center">Loading session…</p>;
  if (error) return <p className="p-8 text-center text-red-600">Session error, limited mode.</p>;
  if (!data) return <p className="p-8 text-center">Loading data…</p>;

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Gateway Web SDK Test Dashboard</h1>
      
      <div className="space-y-8">
        <section className="border rounded-lg p-6 bg-white shadow">
          <h3 className="text-xl font-semibold mb-4 text-blue-600">User (Fetch Interceptor)</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.user, null, 2)}
          </pre>
        </section>

        <section className="border rounded-lg p-6 bg-white shadow">
          <h3 className="text-xl font-semibold mb-4 text-green-600">Products (Axios Interceptor)</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.products, null, 2)}
          </pre>
        </section>

        <section className="border rounded-lg p-6 bg-white shadow">
          <h3 className="text-xl font-semibold mb-4 text-purple-600">Orders (Manual Implementation)</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.orders, null, 2)}
          </pre>
        </section>
      </div>
    </div>
  );
}
