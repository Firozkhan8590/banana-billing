import Select from "react-select";

interface ProductOption {
  value: number;
  label: string;
  rate: number;
}

interface InvoiceItem {
  product: ProductOption | null;
  productId: number | null;
  itemName: string;
  totalQty: number;
  units: number;
  stemFactor: number;
  rate: number;
}

interface ProductRowProps {
  index: number;
  item: InvoiceItem;
  productOptions: ProductOption[];
  updateItem: (index: number, field: keyof InvoiceItem, value: any) => void;
  handleProductChange: (index: number, product: ProductOption | null) => void;
  handleEnter: (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    field: 'totalQty' | 'units' | 'stemFactor' | 'rate',
  ) => void;
  removeRow: (index: number) => void;
}

export type { InvoiceItem, ProductOption };

// export default function ProductRow({
//   index,
//   item,
//   updateItem,
//   handleEnter,
//   removeRow,
// }: ProductRowProps)
export default function ProductRow({
  index,
  item,
  productOptions,
  updateItem,
  handleProductChange,
  handleEnter,
  removeRow,
}: ProductRowProps) {
  const deduction = item.units * item.stemFactor;
  const netQty = Math.max(item.totalQty - deduction, 0);
  const amount = netQty * item.rate;

  return (
    <tr className="border-b hover:bg-gray-50">
      <td className="px-4 py-2">
       <Select
          key={item.productId ?? `empty-${index}`}
          className="product-select"
          options={productOptions}
          value={item.product}
          onChange={(selected) =>
            handleProductChange(index, selected as ProductOption | null)
          }
          placeholder="Search Product..."
          isClearable
          menuPortalTarget={document.body}
          menuPosition="fixed"
          styles={{
            menuPortal: (base) => ({
              ...base,
              zIndex: 9999,
            }),
          }}
        />
      </td>
      <td className="px-4 py-2 text-right">
        <input
          type="number"
          value={item.totalQty || ''}
          onChange={(e) => updateItem(index, 'totalQty', Number(e.target.value))}
          onKeyDown={(e) => handleEnter(e, index, 'totalQty')}
          className="w-24 rounded border border-gray-300 px-2 py-1.5 text-right"
        />
      </td>
      <td className="px-4 py-2 text-right">
        <input
          type="number"
          value={item.units || ''}
          onChange={(e) => updateItem(index, 'units', Number(e.target.value))}
          onKeyDown={(e) => handleEnter(e, index, 'units')}
          className="w-20 rounded border border-gray-300 px-2 py-1.5 text-right"
        />
      </td>
      <td className="px-4 py-2 text-center">
        <select
          value={item.stemFactor}
          onChange={(e) => updateItem(index, 'stemFactor', Number(e.target.value))}
          className="rounded border border-gray-300 px-2 py-1.5"
        >
          {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </td>
      <td className="px-4 py-2 text-right font-medium">{netQty.toFixed(2)}</td>
      <td className="px-4 py-2 text-right">
        <input
          type="number"
          value={item.rate || ''}
          onChange={(e) => updateItem(index, 'rate', Number(e.target.value))}
          onKeyDown={(e) => handleEnter(e, index, 'rate')}
          className="w-24 rounded border border-gray-300 px-2 py-1.5 text-right"
        />
      </td>
      <td className="px-4 py-2 text-right font-semibold text-green-700">₹ {amount.toFixed(2)}</td>
      <td className="px-4 py-2 text-center">
        <button
          type="button"
          onClick={() => removeRow(index)}
          className="rounded bg-red-100 px-3 py-1 text-red-600 hover:bg-red-200"
        >
          ×
        </button>
      </td>
    </tr>
  );
}