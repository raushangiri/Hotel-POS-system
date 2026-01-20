import React, { useState, useEffect } from 'react';
import { Plus, Mic, Home, CreditCard, List } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { TableMap } from './table-map';
import { MenuSelection } from './menu-selection';
import { VoiceOrderModal } from './voice-order-modal';
import { OrderConfirmation } from './order-confirmation';
import { Billing } from './billing';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function WaiterInterface() {
  const [activeTab, setActiveTab] = useState('tables');
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [showMenuSelection, setShowMenuSelection] = useState(false);
  const [showOrderConfirmation, setShowOrderConfirmation] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [activeOrders, setActiveOrders] = useState<any[]>([]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [tablesRes, roomsRes, ordersRes] = await Promise.all([
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/tables`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/rooms`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
        fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/orders?status=active`, {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }),
      ]);

      const tablesData = await tablesRes.json();
      const roomsData = await roomsRes.json();
      const ordersData = await ordersRes.json();

      setTables(tablesData.tables || []);
      setRooms(roomsData.rooms || []);
      setActiveOrders(ordersData.orders || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleTableSelect = (table: any) => {
    setSelectedTable(table);
    setSelectedRoom(null);
    setShowMenuSelection(true);
    setOrderItems([]);
  };

  const handleRoomSelect = (room: any) => {
    setSelectedRoom(room);
    setSelectedTable(null);
    setShowMenuSelection(true);
    setOrderItems([]);
  };

  const handleVoiceOrderComplete = (parsedOrder: any) => {
    if (parsedOrder.table_number) {
      const table = tables.find(t => t.number === parsedOrder.table_number);
      if (table) {
        setSelectedTable(table);
      }
    }
    if (parsedOrder.room_number) {
      const room = rooms.find(r => r.number === parsedOrder.room_number);
      if (room) {
        setSelectedRoom(room);
      }
    }
    setOrderItems(parsedOrder.items || []);
    setShowVoiceModal(false);
    setShowOrderConfirmation(true);
  };

  const handleMenuItemsSelected = (items: any[]) => {
    setOrderItems(items);
    setShowMenuSelection(false);
    setShowOrderConfirmation(true);
  };

  const handleOrderConfirmed = async (order: any) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/orders`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(order),
        }
      );

      if (response.ok) {
        const result = await response.json();
        setCurrentOrder(result.order);
        setShowOrderConfirmation(false);
        setSelectedTable(null);
        setSelectedRoom(null);
        setOrderItems([]);
        loadData();
        
        // Show success message
        alert('Order placed successfully!');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order');
    }
  };

  const handleViewOrderForBilling = (order: any) => {
    setCurrentOrder(order);
    setShowBilling(true);
  };

  const handleBillingComplete = () => {
    setShowBilling(false);
    setCurrentOrder(null);
    loadData();
  };

  return (
    <>
      <div className="h-full flex flex-col">
        {/* Action Buttons */}
        <div className="bg-card border-b border-border p-4">
          <div className="flex gap-3 flex-wrap">
            <Button
              onClick={() => setShowVoiceModal(true)}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
              size="lg"
            >
              <Mic className="h-5 w-5 mr-2" />
              Voice Order
            </Button>
            <Button
              onClick={() => {
                setSelectedTable(null);
                setSelectedRoom(null);
                setShowMenuSelection(true);
                setOrderItems([]);
              }}
              variant="outline"
              size="lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Quick Order
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <div className="bg-card border-b border-border px-4">
              <TabsList className="grid w-full max-w-md grid-cols-3">
                <TabsTrigger value="tables">
                  <Home className="h-4 w-4 mr-2" />
                  Tables
                </TabsTrigger>
                <TabsTrigger value="rooms">
                  <Home className="h-4 w-4 mr-2" />
                  Rooms
                </TabsTrigger>
                <TabsTrigger value="orders">
                  <List className="h-4 w-4 mr-2" />
                  Active Orders
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-auto">
              <TabsContent value="tables" className="mt-0 h-full">
                <TableMap
                  tables={tables}
                  onTableSelect={handleTableSelect}
                  activeOrders={activeOrders}
                />
              </TabsContent>

              <TabsContent value="rooms" className="mt-0 p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl">
                  {rooms.map((room) => {
                    const hasOrder = activeOrders.some(o => o.room_id === room.id);
                    return (
                      <Card
                        key={room.id}
                        className={`p-6 cursor-pointer hover:shadow-lg transition-all ${
                          hasOrder ? 'border-accent' : ''
                        }`}
                        onClick={() => handleRoomSelect(room)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xl font-semibold">Room {room.number}</h3>
                          <span
                            className={`text-xs px-3 py-1 rounded-full ${
                              room.status === 'occupied'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {room.status}
                          </span>
                        </div>
                        {room.guest_name && (
                          <p className="text-sm text-muted-foreground">{room.guest_name}</p>
                        )}
                        {hasOrder && (
                          <div className="mt-3 pt-3 border-t border-border">
                            <p className="text-xs text-accent font-medium">Active Order</p>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </TabsContent>

              <TabsContent value="orders" className="mt-0 p-4">
                <div className="max-w-6xl space-y-4">
                  {activeOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <List className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No active orders</p>
                    </div>
                  ) : (
                    activeOrders.map((order) => (
                      <Card key={order.id} className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold mb-1">Order #{order.id}</h3>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              {order.table_id && (
                                <span>Table: {tables.find(t => t.id === order.table_id)?.number}</span>
                              )}
                              {order.room_id && (
                                <span>Room: {rooms.find(r => r.id === order.room_id)?.number}</span>
                              )}
                              <span>{new Date(order.created_at).toLocaleTimeString()}</span>
                            </div>
                          </div>
                          <Button
                            onClick={() => handleViewOrderForBilling(order)}
                            className="bg-accent hover:bg-accent/90 text-accent-foreground"
                          >
                            <CreditCard className="h-4 w-4 mr-2" />
                            Bill
                          </Button>
                        </div>

                        <div className="space-y-2">
                          {order.items.map((item: any) => (
                            <div key={item.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium w-8">{item.quantity}x</span>
                                <div>
                                  <p className="font-medium">{item.name}</p>
                                  <div className="flex gap-2 mt-1">
                                    <span
                                      className={`text-xs px-2 py-0.5 rounded-full ${
                                        item.course_type === 'starter'
                                          ? 'bg-green-100 text-green-700'
                                          : item.course_type === 'main'
                                          ? 'bg-amber-100 text-amber-700'
                                          : item.course_type === 'dessert'
                                          ? 'bg-pink-100 text-pink-700'
                                          : 'bg-blue-100 text-blue-700'
                                      }`}
                                    >
                                      {item.course_type}
                                    </span>
                                    <span
                                      className={`text-xs px-2 py-0.5 rounded-full ${
                                        item.status === 'new'
                                          ? 'bg-blue-100 text-blue-700'
                                          : item.status === 'preparing'
                                          ? 'bg-amber-100 text-amber-700'
                                          : item.status === 'ready'
                                          ? 'bg-green-100 text-green-700'
                                          : item.status === 'served'
                                          ? 'bg-gray-100 text-gray-700'
                                          : 'bg-gray-100 text-gray-500'
                                      }`}
                                    >
                                      {item.status}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <span className="font-semibold">₹{item.price}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 pt-4 border-t border-border">
                          <div className="flex justify-between text-lg font-semibold">
                            <span>Total</span>
                            <span>₹{order.total}</span>
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Modals */}
      {showVoiceModal && (
        <VoiceOrderModal
          onClose={() => setShowVoiceModal(false)}
          onOrderProcessed={handleVoiceOrderComplete}
        />
      )}

      {showMenuSelection && (
        <MenuSelection
          table={selectedTable}
          room={selectedRoom}
          initialItems={orderItems}
          onClose={() => {
            setShowMenuSelection(false);
            setSelectedTable(null);
            setSelectedRoom(null);
            setOrderItems([]);
          }}
          onItemsSelected={handleMenuItemsSelected}
        />
      )}

      {showOrderConfirmation && (
        <OrderConfirmation
          table={selectedTable}
          room={selectedRoom}
          items={orderItems}
          onClose={() => {
            setShowOrderConfirmation(false);
            setSelectedTable(null);
            setSelectedRoom(null);
            setOrderItems([]);
          }}
          onConfirm={handleOrderConfirmed}
        />
      )}

      {showBilling && currentOrder && (
        <Billing
          order={currentOrder}
          onClose={() => {
            setShowBilling(false);
            setCurrentOrder(null);
          }}
          onComplete={handleBillingComplete}
        />
      )}
    </>
  );
}
