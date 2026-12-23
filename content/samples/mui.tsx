<Stack spacing={2} direction={{ xs: "column", sm: "row" }}>
  <TextField label="Title" value={title}
    error={!title} helperText={title ? "" : "Required"}
    onChange={(e) => setTitle(e.target.value)} />
  <Button variant="contained" disabled={!title}>
    Save
  </Button>
</Stack>
