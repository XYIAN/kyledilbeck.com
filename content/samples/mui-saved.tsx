<Snackbar open={saved} autoHideDuration={6000}
  onClose={(_, reason) => {
    // A click somewhere else does not close it.
    if (reason !== "clickaway") setSaved(false);
  }}>
  <Alert severity="success" onClose={() => setSaved(false)}>
    The book is saved.
  </Alert>
</Snackbar>
