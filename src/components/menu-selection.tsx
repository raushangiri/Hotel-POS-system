import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingCart, Search } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface MenuSelectionProps {
  table: any;
  room: any;
  initialItems: any[];
  onClose: () => void;
  onItemsSelected: (items: any[]) => void;
}

export function MenuSelection({ table, room, initialItems, onClose, onItemsSelected }: MenuSelectionProps) {
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<any[]>(initialItems || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    loadMenu();
  }, []);

  const loadMenu = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/menu`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMenuItems(data.items || []);
      }
    } catch (error) {
      console.error('Error loading menu:', error);
    }
  };

  const handleAddItem = (menuItem: any) => {
    const existingIndex = selectedItems.findIndex(item => item.menu_id === menuItem.id);
    
    if (existingIndex >= 0) {
      const updated = [...selectedItems];
      updated[existingIndex].quantity += 1;
      setSelectedItems(updated);
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          menu_id: menuItem.id,
          name: menuItem.name,
          quantity: 1,
          price: menuItem.price,
          course_type: menuItem.course_type,
          modifiers: [],
        },
      ]);
    }
  };

  const handleRemoveItem = (menuItem: any) => {
    const existingIndex = selectedItems.findIndex(item => item.menu_id === menuItem.id);
    
    if (existingIndex >= 0) {
      const updated = [...selectedItems];
      if (updated[existingIndex].quantity > 1) {
        updated[existingIndex].quantity -= 1;
      } else {
        updated.splice(existingIndex, 1);
      }
      setSelectedItems(updated);
    }
  };

  const getItemQuantity = (menuItemId: string) => {
    const item = selectedItems.find(item => item.menu_id === menuItemId);
    return item ? item.quantity : 0;
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || item.course_type === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const totalItems = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = selectedItems.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const handleContinue = () => {
    onItemsSelected(selectedItems);
  };

  const getCourseColor = (courseType: string) => {
    switch (courseType) {
      case 'starter': return 'bg-green-100 text-green-700';
      case 'main': return 'bg-amber-100 text-amber-700';
      case 'dessert': return 'bg-pink-100 text-pink-700';
      case 'beverage': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-semibold">Select Items</h2>
            <p className="text-muted-foreground text-sm mt-1">
              {table ? `Table ${table.number}` : room ? `Room ${room.number}` : 'Quick Order'}
            </p>
          </div>
          <Button onClick={onClose} variant="outline" size="icon">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        {/* Menu Items */}
        <div className="flex-1 overflow-auto">
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="h-full flex flex-col">
            <div className="bg-card border-b border-border px-4">
              <TabsList className="grid w-full max-w-2xl grid-cols-5">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="starter">Starters</TabsTrigger>
                <TabsTrigger value="main">Mains</TabsTrigger>
                <TabsTrigger value="dessert">Desserts</TabsTrigger>
                <TabsTrigger value="beverage">Beverages</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredItems.map((item) => {
                  const quantity = getItemQuantity(item.id);
                  return (
                    <motion.div
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card className="p-4 h-full flex flex-col">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-lg">{item.name}</h3>
                            <Badge className={getCourseColor(item.course_type)}>
                              {item.course_type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-1">{item.category}</p>
                          <p className="text-lg font-semibold text-accent">₹{item.price}</p>
                          <p className="text-xs text-muted-foreground mt-1">Prep: {item.prep_time} min</p>
                        </div>

                        <div className="mt-4">
                          {quantity === 0 ? (
                            <Button
                              onClick={() => handleAddItem(item)}
                              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              Add
                            </Button>
                          ) : (
                            <div className="flex items-center justify-between bg-accent/10 rounded-lg p-2">
                              <Button
                                onClick={() => handleRemoveItem(item)}
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="font-semibold text-lg">{quantity}</span>
                              <Button
                                onClick={() => handleAddItem(item)}
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Tabs>
        </div>

        {/* Cart Summary */}
        <div className="md:w-96 bg-card border-l border-border flex flex-col">
          <div className="p-4 border-b border-border">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Cart ({totalItems} items)
            </h3>
          </div>

          <div className="flex-1 overflow-auto p-4 space-y-2">
            {selectedItems.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>No items added yet</p>
              </div>
            ) : (
              selectedItems.map((item, idx) => (
                <Card key={idx} className="p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <Badge className={`${getCourseColor(item.course_type)} text-xs mt-1`}>
                        {item.course_type}
                      </Badge>
                    </div>
                    <Button
                      onClick={() => {
                        const updated = selectedItems.filter((_, i) => i !== idx);
                        setSelectedItems(updated);
                      }}
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-muted rounded p-1">
                      <Button
                        onClick={() => handleRemoveItem({ id: item.menu_id })}
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                      <Button
                        onClick={() => handleAddItem({ id: item.menu_id })}
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <span className="font-semibold">₹{item.quantity * item.price}</span>
                  </div>
                </Card>
              ))
            )}
          </div>

          <div className="p-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="text-accent">₹{totalAmount}</span>
            </div>
            <Button
              onClick={handleContinue}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              size="lg"
              disabled={selectedItems.length === 0}
            >
              Continue to Review
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
