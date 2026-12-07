"use client";

import { Download, FileJson, FileSpreadsheet } from "lucide-react";
import { downloadFile, toCSV, type CsvRow } from "@/lib/csv";

interface Props {
  filenameBase: string;
  csvRows: CsvRow[];
  jsonData: unknown;
  disabled?: boolean;
}

export default function ExportButtons({ filenameBase, csvRows, jsonData, disabled }: Props) {
  const exportCSV = () => {
    const csv = toCSV(csvRows);
    downloadFile(`${filenameBase}.csv`, csv, "text/csv;charset=utf-8");
  };

  const exportJSON = () => {
    downloadFile(
      `${filenameBase}.json`,
      JSON.stringify(jsonData, null, 2),
      "application/json;charset=utf-8",
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Download className="h-3.5 w-3.5" /> Exportar vista:
      </span>
      <button
        type="button"
        disabled={disabled || csvRows.length === 0}
        onClick={exportCSV}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 disabled:opacity-40"
      >
        <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> CSV
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={exportJSON}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 disabled:opacity-40"
      >
        <FileJson className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" /> JSON
      </button>
    </div>
  );
}
