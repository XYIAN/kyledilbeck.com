<DataTable value={books} paginator rows={10}
  sortField="year" sortOrder={-1}
  emptyMessage="No books yet">
  <Column field="title" header="Title" filter />
  <Column field="year" header="Year" sortable />
</DataTable>
