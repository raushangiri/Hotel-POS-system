import React, { useState, useEffect } from 'react';
import { Utensils, ChefHat, BarChart3, Settings, User } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { WaiterInterface } from './components/waiter-interface';
import { KitchenDisplay } from './components/kitchen-display';
import { ManagerDashboard } from './components/manager-dashboard';
import { projectId, publicAnonKey } from './utils/supabase/info';

type UserRole = 'waiter' | 'kitchen' | 'manager' | null;

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeSystem();
  }, []);

  const initializeSystem = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/init`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      if (response.ok) {
        setIsInitialized(true);
      }
    } catch (error) {
      console.error('Error initializing system:', error);
    }
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-muted-foreground">Initializing Hotel POS System...</p>
        </div>
      </div>
    );
  }

  if (!userRole) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-semibold text-foreground">Grand Hotel POS</h1>
                <p className="text-muted-foreground mt-1">Food & Beverage Operations</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-accent flex items-center justify-center">
                <Utensils className="h-6 w-6 text-accent-foreground" />
              </div>
            </div>
          </div>
        </header>

        {/* Role Selection */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Select Your Role</h2>
            <p className="text-muted-foreground">Choose your station to continue</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Waiter/Server */}
            <Card
              className="p-8 cursor-pointer hover:shadow-lg transition-all hover:border-accent group"
              onClick={() => setUserRole('waiter')}
            >
              <div className="text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent transition-colors">
                  <Utensils className="h-8 w-8 text-accent group-hover:text-accent-foreground transition-colors" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Waiter / Server</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Take orders, manage tables, process payments
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Touch Order</span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Voice Order</span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Billing</span>
                </div>
              </div>
            </Card>

            {/* Kitchen */}
            <Card
              className="p-8 cursor-pointer hover:shadow-lg transition-all hover:border-accent group"
              onClick={() => setUserRole('kitchen')}
            >
              <div className="text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent transition-colors">
                  <ChefHat className="h-8 w-8 text-accent group-hover:text-accent-foreground transition-colors" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Kitchen Display</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  View orders, update status, manage preparation
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">KDS</span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Course Flow</span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Timers</span>
                </div>
              </div>
            </Card>

            {/* Manager */}
            <Card
              className="p-8 cursor-pointer hover:shadow-lg transition-all hover:border-accent group"
              onClick={() => setUserRole('manager')}
            >
              <div className="text-center">
                <div className="mx-auto h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent transition-colors">
                  <BarChart3 className="h-8 w-8 text-accent group-hover:text-accent-foreground transition-colors" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Manager Dashboard</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Analytics, reports, system management
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Analytics</span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Reports</span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full">Settings</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Features */}
          <div className="mt-16 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h3 className="text-xl font-semibold mb-2">Key Features</h3>
              <p className="text-muted-foreground">Enterprise-grade hotel F&B operations</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                'Voice Ordering',
                'Course Sequencing',
                'Real-time KDS',
                'Table Management',
                'Room Service',
                'Split Billing',
                'Analytics',
                'Multi-device',
              ].map((feature) => (
                <div key={feature} className="bg-card border border-border rounded-lg p-4 text-center">
                  <p className="text-sm font-medium">{feature}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <div className="bg-card border-b border-border">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
              {userRole === 'waiter' && <Utensils className="h-4 w-4 text-accent-foreground" />}
              {userRole === 'kitchen' && <ChefHat className="h-4 w-4 text-accent-foreground" />}
              {userRole === 'manager' && <BarChart3 className="h-4 w-4 text-accent-foreground" />}
            </div>
            <div>
              <h2 className="text-lg font-semibold">
                {userRole === 'waiter' && 'Waiter Station'}
                {userRole === 'kitchen' && 'Kitchen Display'}
                {userRole === 'manager' && 'Manager Dashboard'}
              </h2>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setUserRole(null)}>
            <User className="h-4 w-4 mr-2" />
            Switch Role
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="h-[calc(100vh-57px)] overflow-auto">
        {userRole === 'waiter' && <WaiterInterface />}
        {userRole === 'kitchen' && <KitchenDisplay />}
        {userRole === 'manager' && <ManagerDashboard />}
      </div>
    </div>
  );
}
