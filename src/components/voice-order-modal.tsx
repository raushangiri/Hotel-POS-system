import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { motion, AnimatePresence } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface VoiceOrderModalProps {
  onClose: () => void;
  onOrderProcessed: (parsedOrder: any) => void;
}

export function VoiceOrderModal({ onClose, onOrderProcessed }: VoiceOrderModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedOrder, setProcessedOrder] = useState<any>(null);

  const handleStartListening = () => {
    setIsListening(true);
    setTranscript('');
    // Simulate voice recognition
    // In production, this would use Web Speech API or external service
    setTimeout(() => {
      const sampleTranscripts = [
        'Table 12, two tomato soups starter, one grilled chicken main course, one chocolate cake dessert',
        'Room 101, one butter chicken main, two naan bread, one fresh lime soda',
        'Table 5, three spring rolls starter, two paneer tikka main, one gulab jamun dessert',
        'Table 8, one caesar salad starter, one fish and chips main',
      ];
      const randomTranscript = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];
      setTranscript(randomTranscript);
      setIsListening(false);
    }, 3000);
  };

  const handleStopListening = () => {
    setIsListening(false);
  };

  const handleProcessOrder = async () => {
    if (!transcript) return;

    setIsProcessing(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/voice-process`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ transcript }),
        }
      );

      if (response.ok) {
        const result = await response.json();
        setProcessedOrder(result.processed);
      }
    } catch (error) {
      console.error('Error processing voice order:', error);
      alert('Failed to process voice order');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (processedOrder) {
      onOrderProcessed(processedOrder);
    }
  };

  useEffect(() => {
    if (transcript && !isListening) {
      handleProcessOrder();
    }
  }, [transcript, isListening]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-2xl"
      >
        <Card className="p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold mb-2">Voice Order Capture</h2>
            <p className="text-muted-foreground">Speak your order clearly</p>
          </div>

          {/* Microphone Visualization */}
          <div className="flex justify-center mb-8">
            <motion.div
              animate={isListening ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={{ repeat: isListening ? Infinity : 0, duration: 1.5 }}
              className={`h-32 w-32 rounded-full flex items-center justify-center ${
                isListening ? 'bg-accent' : 'bg-accent/20'
              }`}
            >
              {isListening ? (
                <Mic className="h-16 w-16 text-accent-foreground" />
              ) : (
                <MicOff className="h-16 w-16 text-accent" />
              )}
            </motion.div>
          </div>

          {/* Status */}
          <div className="text-center mb-6">
            {isListening && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-accent font-medium text-lg"
              >
                Listening...
              </motion.p>
            )}
            {isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-2 text-accent"
              >
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="font-medium">Processing order...</span>
              </motion.div>
            )}
            {processedOrder && !isProcessing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-2 text-green-600"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">Order processed successfully!</span>
              </motion.div>
            )}
          </div>

          {/* Transcript */}
          {transcript && (
            <div className="bg-muted rounded-lg p-4 mb-6">
              <h3 className="font-semibold mb-2 text-sm text-muted-foreground">Transcript:</h3>
              <p className="text-foreground">{transcript}</p>
            </div>
          )}

          {/* Processed Order */}
          {processedOrder && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-lg p-4 mb-6 space-y-3"
            >
              <h3 className="font-semibold">Recognized Order:</h3>
              
              {processedOrder.table_number && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Table:</span>
                  <span className="font-medium">{processedOrder.table_number}</span>
                </div>
              )}
              
              {processedOrder.room_number && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Room:</span>
                  <span className="font-medium">{processedOrder.room_number}</span>
                </div>
              )}

              {processedOrder.items && processedOrder.items.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Items:</p>
                  <div className="space-y-2">
                    {processedOrder.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-3 bg-muted/50 rounded p-2">
                        <span className="font-medium text-accent">{item.quantity}x</span>
                        <span>{item.name}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-background">
                          {item.course_type}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {processedOrder.items && processedOrder.items.length === 0 && (
                <p className="text-sm text-muted-foreground">No items recognized. Please try again.</p>
              )}
            </motion.div>
          )}

          {/* Instructions */}
          {!transcript && !isListening && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-sm mb-2 text-blue-900">Example commands:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• "Table 12, two tomato soups starter, one grilled chicken main course"</li>
                <li>• "Room 101, one butter chicken main, one fresh lime soda"</li>
                <li>• "Table 5, three spring rolls starter, one chocolate cake dessert"</li>
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {!processedOrder && (
              <>
                <Button
                  onClick={isListening ? handleStopListening : handleStartListening}
                  className={`flex-1 ${
                    isListening
                      ? 'bg-destructive hover:bg-destructive/90'
                      : 'bg-accent hover:bg-accent/90 text-accent-foreground'
                  }`}
                  size="lg"
                  disabled={isProcessing}
                >
                  {isListening ? (
                    <>
                      <MicOff className="h-5 w-5 mr-2" />
                      Stop Listening
                    </>
                  ) : (
                    <>
                      <Mic className="h-5 w-5 mr-2" />
                      Start Voice Order
                    </>
                  )}
                </Button>
                <Button onClick={onClose} variant="outline" size="lg" disabled={isListening || isProcessing}>
                  Cancel
                </Button>
              </>
            )}

            {processedOrder && (
              <>
                <Button
                  onClick={handleConfirm}
                  className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
                  size="lg"
                  disabled={!processedOrder.items || processedOrder.items.length === 0}
                >
                  <CheckCircle2 className="h-5 w-5 mr-2" />
                  Confirm Order
                </Button>
                <Button onClick={() => { setTranscript(''); setProcessedOrder(null); }} variant="outline" size="lg">
                  Try Again
                </Button>
                <Button onClick={onClose} variant="outline" size="lg">
                  Cancel
                </Button>
              </>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
