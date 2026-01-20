import React, { useState } from 'react';
import { X, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';

interface OrderConfirmationProps {
  table: any;
  room: any;
  items: any[];
  onClose: () => void;
  onConfirm: (order: any) => void;
}

export function OrderConfirmation({ table, room, items, onClose, onConfirm }: OrderConfirmationProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getCourseColor = (courseType: string) => {
    switch (courseType) {
      case 'starter': return 'bg-green-100 text-green-700 border-green-300';
      case 'main': return 'bg-amber-100 text-amber-700 border-amber-300';
      case 'dessert': return 'bg-pink-100 text-pink-700 border-pink-300';
      case 'beverage': return 'bg-blue-100 text-blue-700 border-blue-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  // Group items by course type
  const itemsByCourse = items.reduce((acc: any, item) => {
    if (!acc[item.course_type]) {
      acc[item.course_type] = [];
    }
    acc[item.course_type].push(item);
    return acc;
  }, {});

  const courseOrder = ['beverage', 'starter', 'main', 'dessert'];

  // Calculate totals
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const taxRate = 0.05; // 5% tax
  const serviceChargeRate = 0.10; // 10% service charge
  const tax = subtotal * taxRate;
  const serviceCharge = subtotal * serviceChargeRate;
  const total = subtotal + tax + serviceCharge;

  const handleConfirm = async () => {
    setIsSubmitting(true);

    const order = {
      table_id: table?.id || null,
      room_id: room?.id || null,
      type: room ? 'room_service' : 'dine_in',
      items: items,
      staff_id: 'staff001', // In production, this would be the logged-in user
      subtotal: subtotal,
      tax: tax,
      service_charge: serviceCharge,
      total: total,
    };

    onConfirm(order);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-3xl max-h-[90vh] overflow-auto"
      >
        <Card className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold mb-1">Review Order</h2>
              <p className="text-muted-foreground">
                {table ? `Table ${table.number}` : room ? `Room ${room.number} - ${room.guest_name}` : 'Quick Order'}
              </p>
            </div>
            <Button onClick={onClose} variant="outline" size="icon">
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Course Flow Visualization */}
          <div className="bg-muted/50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Course Sequence
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              {courseOrder.map((course, idx) => {
                const hasCourse = itemsByCourse[course]?.length > 0;
                if (!hasCourse) return null;
                
                return (
                  <React.Fragment key={course}>
                    <div className={`px-4 py-2 rounded-lg border-2 font-medium capitalize ${getCourseColor(course)}`}>
                      {course}
                      {course === 'starter' || course === 'beverage' ? (
                        <span className="ml-2 text-xs">(Auto-fire)</span>
                      ) : course === 'main' ? (
                        <span className="ml-2 text-xs">(After starter)</span>
                      ) : (
                        <span className="ml-2 text-xs">(Manual)</span>
                      )}
                    </div>
                    {idx < courseOrder.length - 1 && itemsByCourse[courseOrder[idx + 1]]?.length > 0 && (
                      <ArrowRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Items by Course */}
          <div className="space-y-4 mb-6">
            {courseOrder.map((course) => {
              const courseItems = itemsByCourse[course];
              if (!courseItems || courseItems.length === 0) return null;

              return (
                <div key={course} className="bg-card border border-border rounded-lg p-4">
                  <h3 className="font-semibold capitalize mb-3 flex items-center gap-2">
                    <Badge className={getCourseColor(course)}>
                      {course}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {courseItems.length} {courseItems.length === 1 ? 'item' : 'items'}
                    </span>
                  </h3>

                  <div className="space-y-2">
                    {courseItems.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between py-2 border-b border-border last:border-0"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-accent w-10">{item.quantity}x</span>
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <span className="font-semibold">₹{item.quantity * item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bill Summary */}
          <div className="bg-muted/30 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Service Charge (10%)</span>
              <span className="font-medium">₹{serviceCharge.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Tax (5%)</span>
              <span className="font-medium">₹{tax.toFixed(2)}</span>
            </div>
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex items-center justify-between text-lg font-semibold">
                <span>Total Amount</span>
                <span className="text-accent">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Important Notes */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-sm mb-2 text-blue-900">Order Notes:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Starters and beverages will be sent to kitchen immediately</li>
              <li>• Main courses will be prepared after starters are served</li>
              <li>• Desserts can be fired manually when ready</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleConfirm}
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-accent-foreground mr-2"></div>
                  Placing Order...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  Confirm & Place Order
                </>
              )}
            </Button>
            <Button onClick={onClose} variant="outline" size="lg" disabled={isSubmitting}>
              Cancel
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
