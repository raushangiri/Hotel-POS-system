import React, { useState } from 'react';
import { X, CreditCard, Banknote, Smartphone, Home, CheckCircle2, Printer } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { motion } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BillingProps {
  order: any;
  onClose: () => void;
  onComplete: () => void;
}

export function Billing({ order, onClose, onComplete }: BillingProps) {
  const [paymentMethod, setPaymentMethod] = useState<string>('cash');
  const [splitCount, setSplitCount] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/transactions`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            order_id: order.id,
            amount: order.total / splitCount,
            payment_method: paymentMethod,
            room_posted: paymentMethod === 'room_charge',
          }),
        }
      );

      if (response.ok) {
        setPaymentComplete(true);
        setTimeout(() => {
          onComplete();
        }, 2000);
      } else {
        alert('Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const splitAmount = order.total / splitCount;

  if (paymentComplete) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md"
        >
          <Card className="p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="h-10 w-10 text-green-600" />
              </div>
            </motion.div>
            <h2 className="text-2xl font-semibold mb-2">Payment Successful!</h2>
            <p className="text-muted-foreground mb-4">
              Order #{order.id} has been paid
            </p>
            <p className="text-3xl font-bold text-accent mb-6">₹{order.total.toFixed(2)}</p>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-4xl max-h-[90vh] overflow-auto"
      >
        <Card className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold mb-1">Bill Payment</h2>
              <p className="text-muted-foreground">Order #{order.id}</p>
            </div>
            <Button onClick={onClose} variant="outline" size="icon">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Order Summary */}
            <div>
              <h3 className="font-semibold mb-4">Order Summary</h3>
              
              {/* Items */}
              <div className="bg-muted/30 rounded-lg p-4 mb-4 max-h-64 overflow-auto">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-accent w-8">{item.quantity}x</span>
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <Badge className="text-xs mt-1">
                          {item.course_type}
                        </Badge>
                      </div>
                    </div>
                    <span className="font-semibold text-sm">₹{(item.quantity * item.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Bill Details */}
              <div className="bg-card border border-border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Service Charge</span>
                  <span className="font-medium">₹{order.service_charge.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">₹{order.tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-border pt-2 mt-2">
                  <div className="flex items-center justify-between text-xl font-semibold">
                    <span>Total</span>
                    <span className="text-accent">₹{order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Payment Options */}
            <div>
              <h3 className="font-semibold mb-4">Payment Method</h3>

              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3 mb-6">
                <Card
                  className={`p-4 cursor-pointer transition-all ${
                    paymentMethod === 'cash' ? 'border-accent border-2' : ''
                  }`}
                  onClick={() => setPaymentMethod('cash')}
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="cash" id="cash" />
                    <Label htmlFor="cash" className="flex items-center gap-3 cursor-pointer flex-1">
                      <Banknote className="h-5 w-5 text-accent" />
                      <div>
                        <p className="font-medium">Cash</p>
                        <p className="text-xs text-muted-foreground">Pay with cash</p>
                      </div>
                    </Label>
                  </div>
                </Card>

                <Card
                  className={`p-4 cursor-pointer transition-all ${
                    paymentMethod === 'card' ? 'border-accent border-2' : ''
                  }`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="card" id="card" />
                    <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
                      <CreditCard className="h-5 w-5 text-accent" />
                      <div>
                        <p className="font-medium">Credit/Debit Card</p>
                        <p className="text-xs text-muted-foreground">Pay with card</p>
                      </div>
                    </Label>
                  </div>
                </Card>

                <Card
                  className={`p-4 cursor-pointer transition-all ${
                    paymentMethod === 'upi' ? 'border-accent border-2' : ''
                  }`}
                  onClick={() => setPaymentMethod('upi')}
                >
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="upi" id="upi" />
                    <Label htmlFor="upi" className="flex items-center gap-3 cursor-pointer flex-1">
                      <Smartphone className="h-5 w-5 text-accent" />
                      <div>
                        <p className="font-medium">UPI</p>
                        <p className="text-xs text-muted-foreground">Pay with UPI</p>
                      </div>
                    </Label>
                  </div>
                </Card>

                {order.room_id && (
                  <Card
                    className={`p-4 cursor-pointer transition-all ${
                      paymentMethod === 'room_charge' ? 'border-accent border-2' : ''
                    }`}
                    onClick={() => setPaymentMethod('room_charge')}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="room_charge" id="room_charge" />
                      <Label htmlFor="room_charge" className="flex items-center gap-3 cursor-pointer flex-1">
                        <Home className="h-5 w-5 text-accent" />
                        <div>
                          <p className="font-medium">Post to Room</p>
                          <p className="text-xs text-muted-foreground">Charge to room folio</p>
                        </div>
                      </Label>
                    </div>
                  </Card>
                )}
              </RadioGroup>

              {/* Split Bill */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Split Bill</h3>
                <div className="flex items-center gap-3">
                  <Label htmlFor="split-count" className="whitespace-nowrap">Split into:</Label>
                  <Input
                    id="split-count"
                    type="number"
                    min="1"
                    max="10"
                    value={splitCount}
                    onChange={(e) => setSplitCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20"
                  />
                  <span className="text-sm text-muted-foreground">parts</span>
                </div>
                {splitCount > 1 && (
                  <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-900">
                      Amount per person: <span className="font-semibold">₹{splitAmount.toFixed(2)}</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Payment Summary */}
              <div className="bg-accent/10 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Payment Amount</span>
                  <span className="text-2xl font-bold text-accent">₹{splitAmount.toFixed(2)}</span>
                </div>
                {splitCount > 1 && (
                  <p className="text-xs text-muted-foreground">
                    1 of {splitCount} payments • Remaining: ₹{(order.total - splitAmount).toFixed(2)}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <Button
                  onClick={handlePayment}
                  className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                  size="lg"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-accent-foreground mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 mr-2" />
                      Complete Payment
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => alert('Receipt will be printed')}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  <Printer className="h-5 w-5 mr-2" />
                  Print Receipt
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
