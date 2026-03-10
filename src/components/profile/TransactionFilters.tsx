import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface TransactionFiltersProps {
  statusFilter: string;
  onStatusChange: (value: string) => void;
  periodFilter: string;
  onPeriodChange: (value: string) => void;
}

export default function TransactionFilters({
  statusFilter,
  onStatusChange,
  periodFilter,
  onPeriodChange,
}: TransactionFiltersProps) {
  return (
    <div className="flex gap-2 mb-4 flex-wrap">
      <Select value={statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger className="w-[140px] h-8 text-xs">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="paid">✅ Pagos</SelectItem>
          <SelectItem value="pending">⏳ Pendentes</SelectItem>
          <SelectItem value="expired">❌ Expirados</SelectItem>
        </SelectContent>
      </Select>

      <Select value={periodFilter} onValueChange={onPeriodChange}>
        <SelectTrigger className="w-[140px] h-8 text-xs">
          <SelectValue placeholder="Período" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todo período</SelectItem>
          <SelectItem value="7d">Últimos 7 dias</SelectItem>
          <SelectItem value="30d">Últimos 30 dias</SelectItem>
          <SelectItem value="90d">Últimos 90 dias</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
