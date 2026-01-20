import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-6eed5a64/health", (c) => {
  return c.json({ status: "ok" });
});

// Initialize default data
app.post("/make-server-6eed5a64/init", async (c) => {
  try {
    // Sample menu items
    const menuItems = [
      // Starters
      { id: "m1", name: "Tomato Soup", category: "Soup", course_type: "starter", price: 450, prep_time: 15, image: "soup", recipe: { ingredients: [{ item: "tomato", qty: 200 }] } },
      { id: "m2", name: "Caesar Salad", category: "Salad", course_type: "starter", price: 650, prep_time: 10, image: "salad", recipe: { ingredients: [{ item: "lettuce", qty: 100 }] } },
      { id: "m3", name: "Spring Rolls", category: "Appetizer", course_type: "starter", price: 550, prep_time: 12, image: "rolls", recipe: { ingredients: [{ item: "wrappers", qty: 5 }] } },
      
      // Main Course
      { id: "m4", name: "Grilled Chicken", category: "Main", course_type: "main", price: 1200, prep_time: 25, image: "chicken", recipe: { ingredients: [{ item: "chicken_breast", qty: 250 }] } },
      { id: "m5", name: "Butter Chicken", category: "Main", course_type: "main", price: 1100, prep_time: 30, image: "curry", recipe: { ingredients: [{ item: "chicken", qty: 250 }] } },
      { id: "m6", name: "Paneer Tikka Masala", category: "Main", course_type: "main", price: 950, prep_time: 25, image: "paneer", recipe: { ingredients: [{ item: "paneer", qty: 200 }] } },
      { id: "m7", name: "Fish & Chips", category: "Main", course_type: "main", price: 1400, prep_time: 20, image: "fish", recipe: { ingredients: [{ item: "fish_fillet", qty: 200 }] } },
      
      // Desserts
      { id: "m8", name: "Chocolate Cake", category: "Dessert", course_type: "dessert", price: 550, prep_time: 5, image: "cake", recipe: { ingredients: [{ item: "cake_slice", qty: 1 }] } },
      { id: "m9", name: "Ice Cream", category: "Dessert", course_type: "dessert", price: 350, prep_time: 3, image: "icecream", recipe: { ingredients: [{ item: "ice_cream", qty: 100 }] } },
      { id: "m10", name: "Gulab Jamun", category: "Dessert", course_type: "dessert", price: 400, prep_time: 5, image: "sweet", recipe: { ingredients: [{ item: "gulab_jamun", qty: 3 }] } },
      
      // Beverages
      { id: "m11", name: "Espresso", category: "Beverage", course_type: "beverage", price: 250, prep_time: 5, image: "coffee", recipe: { ingredients: [{ item: "coffee_beans", qty: 20 }] } },
      { id: "m12", name: "Fresh Lime Soda", category: "Beverage", course_type: "beverage", price: 200, prep_time: 5, image: "lime", recipe: { ingredients: [{ item: "lime", qty: 1 }] } },
      { id: "m13", name: "Red Wine", category: "Beverage", course_type: "beverage", price: 800, prep_time: 2, image: "wine", recipe: { ingredients: [{ item: "wine_bottle", qty: 150 }] } },
    ];

    for (const item of menuItems) {
      await kv.set(`menu:${item.id}`, item);
    }

    // Sample tables
    const tables = [
      { id: "t1", number: "1", status: "vacant", capacity: 4, location: "main_hall", current_order_id: null },
      { id: "t2", number: "2", status: "vacant", capacity: 2, location: "main_hall", current_order_id: null },
      { id: "t3", number: "3", status: "vacant", capacity: 6, location: "main_hall", current_order_id: null },
      { id: "t4", number: "4", status: "vacant", capacity: 4, location: "main_hall", current_order_id: null },
      { id: "t5", number: "5", status: "vacant", capacity: 8, location: "terrace", current_order_id: null },
      { id: "t6", number: "6", status: "vacant", capacity: 2, location: "terrace", current_order_id: null },
      { id: "t7", number: "7", status: "vacant", capacity: 4, location: "private", current_order_id: null },
      { id: "t8", number: "8", status: "vacant", capacity: 6, location: "private", current_order_id: null },
      { id: "t9", number: "9", status: "vacant", capacity: 4, location: "main_hall", current_order_id: null },
      { id: "t10", number: "10", status: "vacant", capacity: 2, location: "main_hall", current_order_id: null },
      { id: "t11", number: "11", status: "vacant", capacity: 6, location: "terrace", current_order_id: null },
      { id: "t12", number: "12", status: "vacant", capacity: 4, location: "main_hall", current_order_id: null },
    ];

    for (const table of tables) {
      await kv.set(`table:${table.id}`, table);
    }

    // Sample rooms
    const rooms = [
      { id: "r101", number: "101", guest_name: "John Smith", status: "occupied" },
      { id: "r102", number: "102", guest_name: "Sarah Johnson", status: "occupied" },
      { id: "r201", number: "201", guest_name: "Michael Brown", status: "occupied" },
      { id: "r202", number: "202", guest_name: "", status: "vacant" },
      { id: "r301", number: "301", guest_name: "Emily Davis", status: "occupied" },
    ];

    for (const room of rooms) {
      await kv.set(`room:${room.id}`, room);
    }

    // Initialize counters
    await kv.set("counter:order", 1);
    await kv.set("counter:transaction", 1);

    return c.json({ success: true, message: "System initialized" });
  } catch (error) {
    console.log("Error initializing system:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Menu endpoints
app.get("/make-server-6eed5a64/menu", async (c) => {
  try {
    const menuItems = await kv.getByPrefix("menu:");
    return c.json({ items: menuItems || [] });
  } catch (error) {
    console.log("Error fetching menu:", error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-6eed5a64/menu/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const item = await kv.get(`menu:${id}`);
    if (!item) {
      return c.json({ error: "Menu item not found" }, 404);
    }
    return c.json({ item });
  } catch (error) {
    console.log("Error fetching menu item:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Voice order processing
app.post("/make-server-6eed5a64/voice-process", async (c) => {
  try {
    const { transcript } = await c.req.json();
    
    // Simulated AI processing of voice command
    // In production, this would call an AI service
    const processed = parseVoiceOrder(transcript);
    
    return c.json({ processed });
  } catch (error) {
    console.log("Error processing voice order:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Helper function to parse voice orders
function parseVoiceOrder(transcript: string) {
  const lower = transcript.toLowerCase();
  
  // Extract table number
  const tableMatch = lower.match(/table\s+(\d+)/);
  const table_number = tableMatch ? tableMatch[1] : null;
  
  // Extract room number
  const roomMatch = lower.match(/room\s+(\d+)/);
  const room_number = roomMatch ? roomMatch[1] : null;
  
  // Parse items
  const items = [];
  
  // Common patterns
  const patterns = [
    { regex: /(\d+)\s+tomato\s+soup/gi, menu_id: "m1", name: "Tomato Soup", course_type: "starter" },
    { regex: /(\d+)\s+caesar\s+salad/gi, menu_id: "m2", name: "Caesar Salad", course_type: "starter" },
    { regex: /(\d+)\s+spring\s+roll/gi, menu_id: "m3", name: "Spring Rolls", course_type: "starter" },
    { regex: /(\d+)\s+grilled\s+chicken/gi, menu_id: "m4", name: "Grilled Chicken", course_type: "main" },
    { regex: /(\d+)\s+butter\s+chicken/gi, menu_id: "m5", name: "Butter Chicken", course_type: "main" },
    { regex: /(\d+)\s+paneer\s+tikka/gi, menu_id: "m6", name: "Paneer Tikka Masala", course_type: "main" },
    { regex: /(\d+)\s+fish\s+(and\s+)?chips?/gi, menu_id: "m7", name: "Fish & Chips", course_type: "main" },
    { regex: /(\d+)\s+chocolate\s+cake/gi, menu_id: "m8", name: "Chocolate Cake", course_type: "dessert" },
    { regex: /(\d+)\s+ice\s+cream/gi, menu_id: "m9", name: "Ice Cream", course_type: "dessert" },
    { regex: /(\d+)\s+gulab\s+jamun/gi, menu_id: "m10", name: "Gulab Jamun", course_type: "dessert" },
    { regex: /(\d+)\s+espresso/gi, menu_id: "m11", name: "Espresso", course_type: "beverage" },
    { regex: /(\d+)\s+lime\s+soda/gi, menu_id: "m12", name: "Fresh Lime Soda", course_type: "beverage" },
    { regex: /(\d+)\s+red\s+wine/gi, menu_id: "m13", name: "Red Wine", course_type: "beverage" },
  ];
  
  for (const pattern of patterns) {
    const matches = [...transcript.matchAll(pattern.regex)];
    for (const match of matches) {
      const quantity = parseInt(match[1]) || 1;
      items.push({
        menu_id: pattern.menu_id,
        name: pattern.name,
        quantity,
        course_type: pattern.course_type,
        modifiers: []
      });
    }
  }
  
  // If no quantity specified, look for item names with "one" or just the name
  if (items.length === 0) {
    for (const pattern of patterns) {
      if (lower.includes(pattern.name.toLowerCase())) {
        items.push({
          menu_id: pattern.menu_id,
          name: pattern.name,
          quantity: 1,
          course_type: pattern.course_type,
          modifiers: []
        });
      }
    }
  }
  
  return {
    table_number,
    room_number,
    items,
    original_transcript: transcript
  };
}

// Table endpoints
app.get("/make-server-6eed5a64/tables", async (c) => {
  try {
    const tables = await kv.getByPrefix("table:");
    return c.json({ tables: tables || [] });
  } catch (error) {
    console.log("Error fetching tables:", error);
    return c.json({ error: String(error) }, 500);
  }
});

app.put("/make-server-6eed5a64/tables/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    
    const table = await kv.get(`table:${id}`);
    if (!table) {
      return c.json({ error: "Table not found" }, 404);
    }
    
    const updated = { ...table, ...updates };
    await kv.set(`table:${id}`, updated);
    
    return c.json({ table: updated });
  } catch (error) {
    console.log("Error updating table:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Room endpoints
app.get("/make-server-6eed5a64/rooms", async (c) => {
  try {
    const rooms = await kv.getByPrefix("room:");
    return c.json({ rooms: rooms || [] });
  } catch (error) {
    console.log("Error fetching rooms:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Order endpoints
app.post("/make-server-6eed5a64/orders", async (c) => {
  try {
    const orderData = await c.req.json();
    
    // Get next order ID
    const orderCounter = await kv.get("counter:order") || 1;
    const orderId = `ord${String(orderCounter).padStart(6, '0')}`;
    await kv.set("counter:order", orderCounter + 1);
    
    // Create order with course sequencing
    const order = {
      id: orderId,
      table_id: orderData.table_id,
      room_id: orderData.room_id,
      type: orderData.type || "dine_in", // dine_in, room_service, takeaway
      items: orderData.items.map((item: any, idx: number) => ({
        id: `${orderId}-${idx}`,
        menu_id: item.menu_id,
        name: item.name,
        quantity: item.quantity,
        course_type: item.course_type,
        price: item.price,
        modifiers: item.modifiers || [],
        status: item.course_type === "starter" || item.course_type === "beverage" ? "new" : "hold", // Auto-fire starters and beverages
        priority: getCourseePriority(item.course_type),
        created_at: new Date().toISOString(),
      })),
      staff_id: orderData.staff_id,
      status: "active",
      created_at: new Date().toISOString(),
      subtotal: orderData.subtotal,
      tax: orderData.tax,
      service_charge: orderData.service_charge,
      total: orderData.total,
    };
    
    await kv.set(`order:${orderId}`, order);
    
    // Update table status if dine-in
    if (orderData.table_id) {
      const table = await kv.get(`table:${orderData.table_id}`);
      if (table) {
        await kv.set(`table:${orderData.table_id}`, {
          ...table,
          status: "occupied",
          current_order_id: orderId
        });
      }
    }
    
    return c.json({ order });
  } catch (error) {
    console.log("Error creating order:", error);
    return c.json({ error: String(error) }, 500);
  }
});

function getCourseePriority(course_type: string): number {
  const priorities: Record<string, number> = {
    beverage: 1,
    starter: 2,
    main: 3,
    dessert: 4
  };
  return priorities[course_type] || 5;
}

app.get("/make-server-6eed5a64/orders", async (c) => {
  try {
    const status = c.req.query("status");
    const orders = await kv.getByPrefix("order:");
    
    let filtered = orders || [];
    if (status) {
      filtered = filtered.filter((o: any) => o.status === status);
    }
    
    return c.json({ orders: filtered });
  } catch (error) {
    console.log("Error fetching orders:", error);
    return c.json({ error: String(error) }, 500);
  }
});

app.get("/make-server-6eed5a64/orders/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const order = await kv.get(`order:${id}`);
    if (!order) {
      return c.json({ error: "Order not found" }, 404);
    }
    return c.json({ order });
  } catch (error) {
    console.log("Error fetching order:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Update order item status (for KDS)
app.put("/make-server-6eed5a64/orders/:orderId/items/:itemId", async (c) => {
  try {
    const orderId = c.req.param("orderId");
    const itemId = c.req.param("itemId");
    const { status } = await c.req.json();
    
    const order = await kv.get(`order:${orderId}`);
    if (!order) {
      return c.json({ error: "Order not found" }, 404);
    }
    
    // Update item status
    const updatedItems = order.items.map((item: any) => {
      if (item.id === itemId) {
        return { ...item, status, updated_at: new Date().toISOString() };
      }
      return item;
    });
    
    const updatedOrder = { ...order, items: updatedItems };
    await kv.set(`order:${orderId}`, updatedOrder);
    
    // Auto-fire logic: if starter is served, fire mains
    if (status === "served") {
      const servedItem = updatedItems.find((i: any) => i.id === itemId);
      if (servedItem && servedItem.course_type === "starter") {
        // Check if all starters are served
        const allStartersServed = updatedItems
          .filter((i: any) => i.course_type === "starter")
          .every((i: any) => i.status === "served");
        
        if (allStartersServed) {
          // Fire all mains
          const withMainsFired = updatedItems.map((item: any) => {
            if (item.course_type === "main" && item.status === "hold") {
              return { ...item, status: "new", updated_at: new Date().toISOString() };
            }
            return item;
          });
          
          const finalOrder = { ...order, items: withMainsFired };
          await kv.set(`order:${orderId}`, finalOrder);
          return c.json({ order: finalOrder, auto_fired_mains: true });
        }
      }
    }
    
    return c.json({ order: updatedOrder });
  } catch (error) {
    console.log("Error updating order item:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Fire course manually
app.post("/make-server-6eed5a64/orders/:orderId/fire-course", async (c) => {
  try {
    const orderId = c.req.param("orderId");
    const { course_type } = await c.req.json();
    
    const order = await kv.get(`order:${orderId}`);
    if (!order) {
      return c.json({ error: "Order not found" }, 404);
    }
    
    const updatedItems = order.items.map((item: any) => {
      if (item.course_type === course_type && item.status === "hold") {
        return { ...item, status: "new", updated_at: new Date().toISOString() };
      }
      return item;
    });
    
    const updatedOrder = { ...order, items: updatedItems };
    await kv.set(`order:${orderId}`, updatedOrder);
    
    return c.json({ order: updatedOrder });
  } catch (error) {
    console.log("Error firing course:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Get KDS items
app.get("/make-server-6eed5a64/kds/:station", async (c) => {
  try {
    const station = c.req.param("station"); // starter, main, dessert, bar
    const orders = await kv.getByPrefix("order:");
    
    // Filter items for this station
    const items = [];
    for (const order of orders || []) {
      if (order.status !== "active") continue;
      
      for (const item of order.items) {
        if (station === "bar" && item.course_type === "beverage") {
          items.push({ ...item, order_id: order.id, table_id: order.table_id, room_id: order.room_id });
        } else if (item.course_type === station) {
          items.push({ ...item, order_id: order.id, table_id: order.table_id, room_id: order.room_id });
        }
      }
    }
    
    // Sort by priority and status
    items.sort((a: any, b: any) => {
      if (a.status !== b.status) {
        const statusOrder: Record<string, number> = { new: 1, preparing: 2, ready: 3, served: 4, hold: 5 };
        return (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
      }
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });
    
    return c.json({ items });
  } catch (error) {
    console.log("Error fetching KDS items:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Billing endpoints
app.post("/make-server-6eed5a64/transactions", async (c) => {
  try {
    const transactionData = await c.req.json();
    
    const txnCounter = await kv.get("counter:transaction") || 1;
    const txnId = `txn${String(txnCounter).padStart(6, '0')}`;
    await kv.set("counter:transaction", txnCounter + 1);
    
    const transaction = {
      id: txnId,
      order_id: transactionData.order_id,
      amount: transactionData.amount,
      payment_method: transactionData.payment_method, // cash, card, upi, room_charge
      status: "completed",
      room_posted: transactionData.room_posted || false,
      created_at: new Date().toISOString(),
    };
    
    await kv.set(`transaction:${txnId}`, transaction);
    
    // Update order status
    const order = await kv.get(`order:${transactionData.order_id}`);
    if (order) {
      await kv.set(`order:${transactionData.order_id}`, {
        ...order,
        status: "paid",
        paid_at: new Date().toISOString()
      });
      
      // Clear table if dine-in
      if (order.table_id) {
        const table = await kv.get(`table:${order.table_id}`);
        if (table) {
          await kv.set(`table:${order.table_id}`, {
            ...table,
            status: "vacant",
            current_order_id: null
          });
        }
      }
    }
    
    return c.json({ transaction });
  } catch (error) {
    console.log("Error creating transaction:", error);
    return c.json({ error: String(error) }, 500);
  }
});

// Analytics endpoint
app.get("/make-server-6eed5a64/analytics", async (c) => {
  try {
    const orders = await kv.getByPrefix("order:");
    const transactions = await kv.getByPrefix("transaction:");
    
    // Calculate metrics
    const totalRevenue = transactions?.reduce((sum: number, t: any) => sum + t.amount, 0) || 0;
    const totalOrders = orders?.length || 0;
    const activeOrders = orders?.filter((o: any) => o.status === "active").length || 0;
    
    // Course-wise sales
    const courseSales: Record<string, number> = {};
    for (const order of orders || []) {
      for (const item of order.items) {
        const course = item.course_type;
        courseSales[course] = (courseSales[course] || 0) + (item.price * item.quantity);
      }
    }
    
    // Top selling items
    const itemSales: Record<string, any> = {};
    for (const order of orders || []) {
      for (const item of order.items) {
        if (!itemSales[item.menu_id]) {
          itemSales[item.menu_id] = { name: item.name, quantity: 0, revenue: 0 };
        }
        itemSales[item.menu_id].quantity += item.quantity;
        itemSales[item.menu_id].revenue += item.price * item.quantity;
      }
    }
    
    const topItems = Object.entries(itemSales)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 10);
    
    return c.json({
      totalRevenue,
      totalOrders,
      activeOrders,
      courseSales,
      topItems,
      avgOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0
    });
  } catch (error) {
    console.log("Error fetching analytics:", error);
    return c.json({ error: String(error) }, 500);
  }
});

Deno.serve(app.fetch);
