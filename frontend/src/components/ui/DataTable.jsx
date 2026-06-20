function DataTable({ columns, emptyText = 'No records available.', rowKey, rows }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b border-line bg-soft/70">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-muted ${column.headerClassName ?? ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, rowIndex) => {
                const resolvedRowKey =
                  typeof rowKey === 'function'
                    ? rowKey(row, rowIndex)
                    : row[rowKey] ?? rowIndex

                return (
                  <tr
                    key={resolvedRowKey}
                    className="border-b border-line/80 last:border-b-0"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-5 py-4 align-top text-sm text-muted-strong ${column.cellClassName ?? ''}`}
                      >
                        {column.render ? column.render(row, rowIndex) : row[column.key]}
                      </td>
                    ))}
                  </tr>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-12 text-center text-sm text-muted"
                >
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
