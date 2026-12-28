<Snackbar open={saved} autoHideDuration={6000}
  onClose={() => setSaved(false)}>
  <Alert severity="success" onClose={() => setSaved(false)}>
    The book is saved.
  </Alert>
</Snackbar>
