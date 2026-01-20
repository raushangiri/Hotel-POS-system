import React from 'react';
import { Users } from 'lucide-react';
import { Card } from './ui/card';
import { motion } from 'motion/react';

interface TableMapProps {
  tables: any[];
  onTableSelect: (table: any) => void;
  activeOrders: any[];
}

export function TableMap({ tables, onTableSelect, activeOrders }: TableMapProps) {
  const getTablesByLocation = (location: string) => {
    return tables.filter(t => t.location === location);
  };

  const TableCard = ({ table }: { table: any }) => {
    const hasOrder = activeOrders.some(o => o.table_id === table.id);
    const status = table.status;

    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Card
          className={`p-6 cursor-pointer transition-all ${
            hasOrder
              ? 'border-accent border-2 shadow-lg'
              : status === 'occupied'
              ? 'border-amber-500'
              : 'hover:shadow-lg'
          }`}
          onClick={() => onTableSelect(table)}
        >
          <div className="text-center">
            <div
              className={`mx-auto h-16 w-16 rounded-full flex items-center justify-center mb-3 ${
                status === 'vacant'
                  ? 'bg-green-100'
                  : status === 'occupied'
                  ? 'bg-amber-100'
                  : 'bg-gray-100'
              }`}
            >
              <Users
                className={`h-8 w-8 ${
                  status === 'vacant'
                    ? 'text-green-600'
                    : status === 'occupied'
                    ? 'text-amber-600'
                    : 'text-gray-600'
                }`}
              />
            </div>
            <h3 className="text-xl font-semibold mb-2">Table {table.number}</h3>
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-sm text-muted-foreground">Seats: {table.capacity}</span>
            </div>
            <span
              className={`inline-block text-xs px-3 py-1 rounded-full ${
                status === 'vacant'
                  ? 'bg-green-100 text-green-700'
                  : status === 'occupied'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {status}
            </span>
            {hasOrder && (
              <div className="mt-2">
                <span className="text-xs bg-accent text-accent-foreground px-3 py-1 rounded-full">
                  Active Order
                </span>
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="p-4 md:p-6 space-y-8">
      {/* Main Hall */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-accent"></div>
          Main Hall
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {getTablesByLocation('main_hall').map((table) => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      </div>

      {/* Terrace */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-accent"></div>
          Terrace
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {getTablesByLocation('terrace').map((table) => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      </div>

      {/* Private Dining */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-accent"></div>
          Private Dining
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {getTablesByLocation('private').map((table) => (
            <TableCard key={table.id} table={table} />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-card border border-border rounded-lg p-4">
        <h3 className="font-semibold mb-3">Legend</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full bg-green-100 border-2 border-green-600"></div>
            <span className="text-sm">Vacant</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full bg-amber-100 border-2 border-amber-600"></div>
            <span className="text-sm">Occupied</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded-full bg-white border-2 border-accent"></div>
            <span className="text-sm">Active Order</span>
          </div>
        </div>
      </div>
    </div>
  );
}
