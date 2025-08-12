import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ordersAPI } from '../services/api';
import { Package, Calendar, DollarSign } from 'lucide-react';

const Orders = () => {
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersAPI.getOrders().then(res => res.data)
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0074e4]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-[#ff6b35]">Error loading orders</p>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="h-24 w-24 text-[#666666] mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-[#cccccc] mb-4">No orders yet</h2>
        <p className="text-[#666666]">Your order history will appear here</p>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-[#00d4aa] text-white';
      case 'pending':
        return 'bg-[#ff6b35] text-white';
      case 'cancelled':
        return 'bg-[#ff6b35] text-white';
      default:
        return 'bg-[#666666] text-white';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-white">Order History</h1>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order._id} className="bg-[#1a1a1a] p-6 rounded-lg border border-[#333333] shadow-lg">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Order #{order._id.slice(-8)}</h3>
                <div className="flex items-center space-x-4 text-[#cccccc] mt-2">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <DollarSign className="h-4 w-4" />
                    <span className="text-[#0074e4] font-semibold">${order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(order.status)}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>

            <div className="border-t border-[#333333] pt-4">
              <h4 className="font-medium mb-3 text-white">Items:</h4>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.gameId} className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <img
                        src={item.image || '/api/placeholder/60/60'}
                        alt={item.gameName}
                        className="w-12 h-12 object-cover rounded"
                        onError={(e) => {
                          e.target.src = '/api/placeholder/60/60';
                        }}
                      />
                      <span className="text-[#cccccc]">{item.gameName}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[#cccccc]">Qty: {item.quantity}</p>
                      <p className="font-medium text-[#0074e4]">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;