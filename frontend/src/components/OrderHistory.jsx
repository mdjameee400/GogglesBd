// OrderHistory.jsx – displays past orders for the logged‑in user
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function OrderHistory({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid)
    );

    getDocs(q)
      .then((snapshot) => {
        const fetched = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        
        // Sort in memory to avoid needing a composite index in Firestore
        fetched.sort((a, b) => {
          const timeA = a.createdAt?.seconds 
            ? a.createdAt.seconds * 1000 
            : new Date(a.createdAt || 0).getTime();
          const timeB = b.createdAt?.seconds 
            ? b.createdAt.seconds * 1000 
            : new Date(b.createdAt || 0).getTime();
          return timeB - timeA; // Descending order (newest first)
        });

        setOrders(fetched);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch order history:', err);
        setError('Unable to load order history. Please try again later.');
        setLoading(false);
      });
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow" />
        <span className="ml-2 text-gray-300">Loading order history…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400 font-space mb-2">{error}</p>
        <button 
          onClick={() => {
            // Trigger a re-fetch
            setLoading(true);
            const q = query(
              collection(db, 'orders'),
              where('userId', '==', user.uid)
            );
            getDocs(q)
              .then((snapshot) => {
                const fetched = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
                fetched.sort((a, b) => {
                  const timeA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : new Date(a.createdAt || 0).getTime();
                  const timeB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : new Date(b.createdAt || 0).getTime();
                  return timeB - timeA;
                });
                setOrders(fetched);
                setLoading(false);
                setError(null);
              })
              .catch((err) => {
                console.error('Retry failed:', err);
                setError('Unable to load order history. Please try again later.');
                setLoading(false);
              });
          }}
          className="text-brand-yellow hover:underline text-xs font-space"
        >
          RETRY
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">You have no past orders.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="font-sora text-2xl font-bold text-white mb-6">Order History</h2>
      {orders.map((order) => (
        <div key={order.id} className="bg-gray-800 rounded-lg p-4 mb-4 border border-gray-700">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-brand-yellow">{order.orderId}</span>
            <span className="text-sm text-gray-400">{formatDate(order.createdAt)}</span>
          </div>
          <ul className="space-y-1 mb-2">
            {order.items?.map((item, idx) => (
              <li key={idx} className="text-gray-300 text-sm">
                {item.name} × {item.qty} – ৳{(item.price * item.qty).toLocaleString()}
              </li>
            ))}
          </ul>
          <div className="text-right text-brand-yellow font-semibold">
            Total: ৳{(order.grandTotal ?? order.subtotal)?.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
