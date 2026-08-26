import ProductHeader from './productheader';
import type { InvoiceItem, ProductOption } from './productrow';
import ProductRow from './productrow';

interface ProductTableProps {
  items: InvoiceItem[];
  productOptions: ProductOption[];
  addNewRow: () => void;
  removeRow: (index: number) => void;
  updateItem: (index: number, field: keyof InvoiceItem, value: any) => void;
  handleProductChange: (index: number, product: ProductOption | null) => void;
  handleEnter: (e: React.KeyboardEvent<HTMLInputElement>, index: number, field: string) => void;
}

export default function ProductTable({
  items,
  productOptions,
  addNewRow,
  removeRow,
  updateItem,
  handleProductChange,
  handleEnter,
}: ProductTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow">
      <ProductHeader onAddRow={addNewRow} />

      <div className="max-h-[520px] overflow-y-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-gray-100">
            <tr className="text-sm font-semibold text-gray-700">
              <th className="border-b px-4 py-3 text-left w-[320px]">Product</th>
              <th className="border-b px-4 py-3 text-right">Gross Qty</th>
              <th className="border-b px-4 py-3 text-right">Units</th>
              <th className="border-b px-4 py-3 text-center">Stem</th>
              <th className="border-b px-4 py-3 text-right">Net Qty</th>
              <th className="border-b px-4 py-3 text-right">Rate</th>
              <th className="border-b px-4 py-3 text-right">Amount</th>
              <th className="border-b px-4 py-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <ProductRow
                key={index}
                index={index}
                item={item}
                productOptions={productOptions}
                updateItem={updateItem}
                handleProductChange={handleProductChange}
                handleEnter={handleEnter}
                removeRow={removeRow}
              />
            ))}
          </tbody>
        </table>
      </div>

      {items.length === 0 && (
        <div className="py-12 text-center text-gray-500">No products added.</div>
      )}
    </div>
  );
}