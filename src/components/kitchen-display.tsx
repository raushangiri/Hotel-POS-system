import React, { useState, useEffect } from 'react';
import { Clock, PlayCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function KitchenDisplay() {
  const [station, setStation] = useState<string>('starter');
  const [items, setItems] = useState<any[]>([]);
  const [isDarkMode] = useState(true); // Kitchen displays typically use dark mode

  useEffect(() => {
    loadKDSItems();
    const interval = setInterval(loadKDSItems, 3000); // Refresh every 3 seconds
    return () => clearInterval(interval);
  }, [station]);

  const loadKDSItems = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/kds/${station}`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setItems(data.items || []);
      }
    } catch (error) {
      console.error('Error loading KDS items:', error);
    }
  };

  const updateItemStatus = async (orderId: string, itemId: string, newStatus: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/orders/${orderId}/items/${itemId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (response.ok) {
        loadKDSItems();
      }
    } catch (error) {
      console.error('Error updating item status:', error);
    }
  };

  const getTimeSinceCreated = (createdAt: string) => {
    const now = new Date().getTime();
    const created = new Date(createdAt).getTime();
    const diffMinutes = Math.floor((now - created) / 60000);
    return diffMinutes;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-600 text-white';
      case 'preparing': return 'bg-amber-600 text-white';
      case 'ready': return 'bg-green-600 text-white';
      case 'served': return 'bg-gray-600 text-white';
      case 'hold': return 'bg-gray-500 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  const getStationColor = (stationType: string) => {
    switch (stationType) {
      case 'starter': return 'bg-green-600';
      case 'main': return 'bg-amber-600';
      case 'dessert': return 'bg-pink-600';
      case 'bar': return 'bg-blue-600';
      default: return 'bg-gray-600';
    }
  };

  const ItemCard = ({ item }: { item: any }) => {
    const timeSinceCreated = getTimeSinceCreated(item.created_at);
    const isOverdue = timeSinceCreated > 15;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
      >
        <Card className={`p-6 ${isDarkMode ? 'dark bg-gray-800 border-gray-700' : ''} ${isOverdue && item.status !== 'served' ? 'border-red-500 border-2' : ''}`}>
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl font-bold text-accent">{item.quantity}x</span>
                <h3 className="text-xl font-semibold">{item.name}</h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {item.table_id && (
                  <Badge variant="outline" className="bg-accent/20 text-accent border-accent">
                    Table: {item.table_id.split(':')[1]?.replace('t', '')}
                  </Badge>
                )}
                {item.room_id && (
                  <Badge variant="outline" className="bg-accent/20 text-accent border-accent">
                    Room: {item.room_id.split(':')[1]?.replace('r', '')}
                  </Badge>
                )}
                <Badge className={getStatusColor(item.status)}>
                  {item.status}
                </Badge>
              </div>
            </div>
            <div className="text-right">
              <div className={`flex items-center gap-1 text-lg font-semibold ${isOverdue ? 'text-red-500' : ''}`}>
                <Clock className="h-5 w-5" />
                <span>{timeSinceCreated} min</span>
              </div>
              {isOverdue && item.status !== 'served' && (
                <div className="flex items-center gap-1 text-red-500 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>Overdue</span>
                </div>
              )}
            </div>
          </div>

          {/* Order Info */}
          <div className="mb-4 text-sm text-muted-foreground">
            Order ID: {item.order_id}
          </div>

          {/* Modifiers */}
          {item.modifiers && item.modifiers.length > 0 && (
            <div className="mb-4 bg-muted/50 rounded p-3">
              <p className="text-sm font-medium mb-1">Modifiers:</p>
              <ul className="text-sm space-y-1">
                {item.modifiers.map((mod: string, idx: number) => (
                  <li key={idx}>• {mod}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-3 gap-2">
            {item.status === 'new' && (
              <Button
                onClick={() => updateItemStatus(item.order_id, item.id, 'preparing')}
                className="col-span-3 bg-amber-600 hover:bg-amber-700 text-white"
                size="lg"
              >
                <PlayCircle className="h-5 w-5 mr-2" />
                Start Preparing
              </Button>
            )}

            {item.status === 'preparing' && (
              <Button
                onClick={() => updateItemStatus(item.order_id, item.id, 'ready')}
                className="col-span-3 bg-green-600 hover:bg-green-700 text-white"
                size="lg"
              >
                <CheckCircle2 className="h-5 w-5 mr-2" />
                Mark Ready
              </Button>
            )}

            {item.status === 'ready' && (
              <Button
                onClick={() => updateItemStatus(item.order_id, item.id, 'served')}
                className="col-span-3 bg-gray-600 hover:bg-gray-700 text-white"
                size="lg"
              >
                <CheckCircle2 className="h-5 w-5 mr-2" />
                Mark Served
              </Button>
            )}

            {item.status === 'hold' && (
              <div className="col-span-3 bg-gray-600/20 border border-gray-600 rounded-lg p-4 text-center">
                <p className="text-sm font-medium text-muted-foreground">On Hold - Waiting for previous course</p>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    );
  };

  const activeItems = items.filter(item => item.status !== 'served' && item.status !== 'hold');
  const holdItems = items.filter(item => item.status === 'hold');
  const servedItems = items.filter(item => item.status === 'served');

  return (
    <div className={`h-full flex flex-col ${isDarkMode ? 'dark bg-gray-900 text-white' : ''}`}>
      {/* Station Selector */}
      <div className="bg-card border-b border-border p-4">
        <Tabs value={station} onValueChange={setStation}>
          <TabsList className="grid w-full max-w-2xl grid-cols-4">
            <TabsTrigger value="starter" className="data-[state=active]:bg-green-600">
              Starters
            </TabsTrigger>
            <TabsTrigger value="main" className="data-[state=active]:bg-amber-600">
              Mains
            </TabsTrigger>
            <TabsTrigger value="dessert" className="data-[state=active]:bg-pink-600">
              Desserts
            </TabsTrigger>
            <TabsTrigger value="bar" className="data-[state=active]:bg-blue-600">
              Bar
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Stats */}
        <div className="flex gap-4 mt-4">
          <div className="bg-blue-600/20 border border-blue-600 rounded-lg px-4 py-2">
            <p className="text-sm text-muted-foreground">Active Orders</p>
            <p className="text-2xl font-bold text-blue-600">{activeItems.length}</p>
          </div>
          <div className="bg-gray-600/20 border border-gray-600 rounded-lg px-4 py-2">
            <p className="text-sm text-muted-foreground">On Hold</p>
            <p className="text-2xl font-bold text-gray-600">{holdItems.length}</p>
          </div>
          <div className="bg-green-600/20 border border-green-600 rounded-lg px-4 py-2">
            <p className="text-sm text-muted-foreground">Served Today</p>
            <p className="text-2xl font-bold text-green-600">{servedItems.length}</p>
          </div>
        </div>
      </div>

      {/* Items Grid */}
      <div className="flex-1 overflow-auto p-4">
        <AnimatePresence mode="popLayout">
          {activeItems.length === 0 && holdItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <div className={`h-24 w-24 rounded-full ${getStationColor(station)} flex items-center justify-center mb-4 opacity-20`}>
                <CheckCircle2 className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">All Clear!</h3>
              <p className="text-muted-foreground">No pending orders for this station</p>
            </motion.div>
          ) : (
            <>
              {/* Active Items */}
              {activeItems.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${getStationColor(station)}`}></div>
                    Active Orders ({activeItems.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {activeItems.map((item) => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}

              {/* Hold Items */}
              {holdItems.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                    <div className="h-3 w-3 rounded-full bg-gray-600"></div>
                    On Hold ({holdItems.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 opacity-60">
                    {holdItems.map((item) => (
                      <ItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
