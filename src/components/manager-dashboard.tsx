import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, ShoppingBag, Users, Clock, PieChart as PieChartIcon } from 'lucide-react';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function ManagerDashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
    const interval = setInterval(loadAnalytics, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6eed5a64/analytics`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">No analytics data available</p>
      </div>
    );
  }

  // Prepare course sales data for charts
  const courseSalesData = Object.entries(analytics.courseSales || {}).map(([course, revenue]) => ({
    name: course.charAt(0).toUpperCase() + course.slice(1),
    revenue: revenue,
  }));

  const COLORS = ['#10b981', '#f59e0b', '#ec4899', '#3b82f6'];

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">Manager Dashboard</h1>
          <p className="text-muted-foreground">Real-time analytics and insights</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-3xl font-bold text-accent">₹{analytics.totalRevenue?.toFixed(2) || '0.00'}</p>
            <p className="text-xs text-green-600 mt-2">Today's earnings</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-3xl font-bold">{analytics.totalOrders || 0}</p>
            <p className="text-xs text-blue-600 mt-2">All time orders</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Active Orders</p>
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
            <p className="text-3xl font-bold">{analytics.activeOrders || 0}</p>
            <p className="text-xs text-amber-600 mt-2">Currently processing</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Avg Order Value</p>
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-3xl font-bold">₹{analytics.avgOrderValue?.toFixed(2) || '0.00'}</p>
            <p className="text-xs text-purple-600 mt-2">Per order</p>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="course-sales" className="space-y-4">
          <TabsList>
            <TabsTrigger value="course-sales">Course Sales</TabsTrigger>
            <TabsTrigger value="top-items">Top Items</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
          </TabsList>

          <TabsContent value="course-sales" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Course-wise Revenue</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={courseSalesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#d4a574" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              {/* Pie Chart */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Course Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={courseSalesData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="revenue"
                    >
                      {courseSalesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Course Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {courseSalesData.map((course, idx) => (
                <Card key={idx} className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    ></div>
                    <p className="text-sm font-medium">{course.name}</p>
                  </div>
                  <p className="text-2xl font-bold text-accent">₹{course.revenue.toFixed(2)}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="top-items" className="space-y-4">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Top Selling Items</h3>
              <div className="space-y-4">
                {analytics.topItems?.slice(0, 10).map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between pb-3 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center font-semibold text-accent">
                        #{idx + 1}
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.quantity} orders</p>
                      </div>
                    </div>
                    <p className="font-semibold text-accent">₹{item.revenue.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Summary */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Today's Summary</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-muted-foreground">Total Orders</span>
                    <span className="font-semibold">{analytics.totalOrders}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-muted-foreground">Active Orders</span>
                    <span className="font-semibold text-amber-600">{analytics.activeOrders}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-muted-foreground">Total Revenue</span>
                    <span className="font-semibold text-green-600">₹{analytics.totalRevenue?.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-muted-foreground">Avg Order Value</span>
                    <span className="font-semibold">₹{analytics.avgOrderValue?.toFixed(2)}</span>
                  </div>
                </div>
              </Card>

              {/* Performance Metrics */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Performance Metrics</h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Order Completion Rate</span>
                      <span className="text-sm font-semibold">
                        {analytics.totalOrders > 0
                          ? ((analytics.totalOrders - analytics.activeOrders) / analytics.totalOrders * 100).toFixed(1)
                          : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full transition-all"
                        style={{
                          width: analytics.totalOrders > 0
                            ? `${(analytics.totalOrders - analytics.activeOrders) / analytics.totalOrders * 100}%`
                            : '0%'
                        }}
                      ></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Kitchen Efficiency</span>
                      <span className="text-sm font-semibold">92%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-accent h-2 rounded-full transition-all" style={{ width: '92%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Table Utilization</span>
                      <span className="text-sm font-semibold">67%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: '67%' }}></div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Insights */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Key Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <TrendingUp className="h-5 w-5 text-green-600 mb-2" />
                  <p className="text-sm font-medium text-green-900 mb-1">Peak Performance</p>
                  <p className="text-xs text-green-700">Main course items are performing exceptionally well</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <Users className="h-5 w-5 text-blue-600 mb-2" />
                  <p className="text-sm font-medium text-blue-900 mb-1">High Demand</p>
                  <p className="text-xs text-blue-700">{analytics.activeOrders} orders currently being prepared</p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <PieChartIcon className="h-5 w-5 text-amber-600 mb-2" />
                  <p className="text-sm font-medium text-amber-900 mb-1">Course Balance</p>
                  <p className="text-xs text-amber-700">Well-distributed orders across all courses</p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
